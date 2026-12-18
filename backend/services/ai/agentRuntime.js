const { AiAgent, AiAgentTask } = require("../../models");
const nineRouterClient = require("./nineRouterClient");
const {
  getToolMeta,
  getOpenAiToolsForAgent,
  resolveToolIdFromOpenAiName,
  executeTool,
} = require("./toolRegistry");
const { buildSkillsPromptSection } = require("./skillRegistry");
const {
  getOfficeBridge,
  setChatMentionHandler,
  setSummonAiHandler,
} = require("../../socket/socketServer");
const { summonAgentToSeat, releaseAgentFromBusy } = require("./officeLifeSim");

const MAX_TOOL_STEPS = 8;
const runningAgentIds = new Set();
const taskEventListeners = new Set();
const taskSourceMeta = new Map();

function onTaskEvent(listener) {
  if (typeof listener !== "function") return () => {};
  taskEventListeners.add(listener);
  return () => taskEventListeners.delete(listener);
}

function notifyTaskEvent(eventType, { agent, task }) {
  const source = taskSourceMeta.get(task.id) || null;
  if (["completed", "failed", "rejected"].includes(eventType)) {
    taskSourceMeta.delete(task.id);
    if (task.agentId) {
      releaseAgentFromBusy(task.agentId);
    }
  }
  for (const listener of taskEventListeners) {
    Promise.resolve(listener({ eventType, agent, task, source })).catch((err) => {
      console.error("[AgentRuntime] Task event listener error:", err.message);
    });
  }
}

function buildSystemMessage(agent) {
  const platformLine =
    Array.isArray(agent.platforms) && agent.platforms.length > 0
      ? `\nPlatform fokus kamu: ${agent.platforms.join(", ")}.`
      : "";
  const skillsBlock = buildSkillsPromptSection(agent.installedSkills);
  const parts = [
    agent.systemPrompt,
    `Nama: ${agent.name} | Peran: ${agent.roleTitle} | Departemen: ${agent.department}.${platformLine}`,
  ];
  if (skillsBlock) {
    parts.push(skillsBlock);
  }
  parts.push(
    "Gunakan tool hanya jika memang perlu membaca/menulis data Grove. Jawab dalam Bahasa Indonesia yang ringkas, rapi, dan siap pakai."
  );
  return parts.join("\n\n");
}

function safeParseArgs(rawArgs) {
  if (!rawArgs) return {};
  if (typeof rawArgs === "object") return rawArgs;
  try {
    return JSON.parse(rawArgs);
  } catch {
    return {};
  }
}

async function runAgentLoop({ agent, task, messages, toolLogs, totalTokens = 0, step = 0 }) {
  const bridge = getOfficeBridge();
  const allowedSet = new Set(Array.isArray(agent.allowedTools) ? agent.allowedTools : []);
  const openAiTools = getOpenAiToolsForAgent(agent.allowedTools);

  let currentMessages = [...messages];
  let currentLogs = [...toolLogs];
  let tokensAcc = totalTokens;
  let lastModel = agent.routerModel || "auto";

  for (let i = step; i < MAX_TOOL_STEPS; i += 1) {
    bridge?.setAiAgentState(agent.id, {
      status: "thinking",
      statusNote: i === 0 ? "Berpikir via 9Router..." : "Menyusun hasil...",
    });

    const completion = await nineRouterClient.chatCompletion({
      model: agent.routerModel || "auto",
      messages: currentMessages,
      tools: openAiTools,
      temperature: agent.temperature ?? 0.4,
      maxTokens: agent.maxTokens ?? 900,
    });

    tokensAcc += completion.tokensUsed || 0;
    lastModel = completion.modelUsed || lastModel;

    // No tool calls -> task complete!
    if (!completion.toolCalls || completion.toolCalls.length === 0) {
      const finalText = (completion.content || "").trim() || "Tugas selesai tanpa output teks.";
      await task.update({
        status: "completed",
        result: finalText,
        pendingAction: null,
        toolLogs: currentLogs,
        modelUsed: lastModel,
        tokensUsed: tokensAcc,
        completedAt: new Date(),
      });

      bridge?.setAiAgentState(agent.id, { status: "available", statusNote: "" });
      bridge?.emitAiEmote(agent.id, "✅");
      bridge?.emitAiTaskUpdate(task);
      bridge?.emitAiChatMessage(
        agent.id,
        `[${task.title}] ${finalText.slice(0, 750)}`,
        "global"
      );
      notifyTaskEvent("completed", { agent, task });
      return task;
    }

    // Append assistant tool-call turn
    currentMessages.push({
      role: "assistant",
      content: completion.content || null,
      tool_calls: completion.toolCalls,
    });

    for (const call of completion.toolCalls) {
      const fnName = call?.function?.name || "";
      const toolId = resolveToolIdFromOpenAiName(fnName);
      const args = safeParseArgs(call?.function?.arguments);
      const meta = getToolMeta(toolId);

      if (!meta || !allowedSet.has(toolId)) {
        const denied = { error: `Tool "${toolId}" is not allowed for ${agent.name}.` };
        currentLogs.push({
          step: i + 1,
          toolId,
          args,
          status: "denied",
          output: denied,
          at: new Date().toISOString(),
        });
        currentMessages.push({
          role: "tool",
          tool_call_id: call.id,
          content: JSON.stringify(denied),
        });
        continue;
      }

      // Human-in-the-loop pause for write tools
      if (meta.access === "write") {
        const pendingAction = {
          toolId,
          toolName: meta.name,
          args,
          callId: call.id,
          messagesSnapshot: currentMessages,
          nextStep: i + 1,
        };
        await task.update({
          status: "waiting_approval",
          pendingAction,
          toolLogs: currentLogs,
          modelUsed: lastModel,
          tokensUsed: tokensAcc,
        });
        bridge?.setAiAgentState(agent.id, {
          status: "waiting_approval",
          statusNote: `Butuh izin: ${meta.name}`,
        });
        bridge?.emitAiEmote(agent.id, "✋");
        bridge?.emitAiTaskUpdate(task);
        bridge?.emitAiChatMessage(
          agent.id,
          `Menunggu persetujuan untuk menjalankan "${meta.name}" pada tugas "${task.title}". Klik karakter saya di peta untuk Approve / Reject.`,
          "global"
        );
        notifyTaskEvent("waiting_approval", { agent, task });
        return task;
      }

      // Execute read tool immediately
      bridge?.setAiAgentState(agent.id, {
        status: "working",
        statusNote: `Membaca ${meta.name}...`,
      });
      await task.update({ status: "working", toolLogs: currentLogs });
      bridge?.emitAiTaskUpdate(task);

      const output = await executeTool(toolId, args, { agent, task });
      currentLogs.push({
        step: i + 1,
        toolId,
        args,
        status: "ok",
        output,
        at: new Date().toISOString(),
      });
      currentMessages.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify(output),
      });
    }
  }

  // Max steps reached
  const fallbackSummary = "Batas langkah tool tercapai. Silakan cek log tool untuk detailnya.";
  await task.update({
    status: "completed",
    result: fallbackSummary,
    pendingAction: null,
    toolLogs: currentLogs,
    modelUsed: lastModel,
    tokensUsed: tokensAcc,
    completedAt: new Date(),
  });
  bridge?.setAiAgentState(agent.id, { status: "available", statusNote: "" });
  bridge?.emitAiTaskUpdate(task);
  notifyTaskEvent("completed", { agent, task });
  return task;
}

async function assignAndRunTask({ agentId, title, prompt, assignedByUser, sourceMeta = null }) {
  const agent = await AiAgent.findByPk(agentId);
  if (!agent) {
    const err = new Error("AI Agent not found");
    err.status = 404;
    throw err;
  }

  if (runningAgentIds.has(agent.id)) {
    const err = new Error(`${agent.name} sedang mengerjakan tugas lain. Tunggu sebentar ya.`);
    err.status = 409;
    throw err;
  }

  const cleanPrompt = String(prompt || "").trim();
  if (!cleanPrompt) {
    const err = new Error("Prompt tugas tidak boleh kosong.");
    err.status = 400;
    throw err;
  }

  const cleanTitle =
    String(title || "").trim().slice(0, 175) || cleanPrompt.slice(0, 80);

  const task = await AiAgentTask.create({
    agentId: agent.id,
    assignedByUserId: assignedByUser?.id || null,
    assignedByName: assignedByUser?.name || assignedByUser?.username || "Admin",
    title: cleanTitle,
    prompt: cleanPrompt,
    status: "thinking",
    toolLogs: [],
    startedAt: new Date(),
  });

  if (sourceMeta) {
    taskSourceMeta.set(task.id, sourceMeta);
  }

  const bridge = getOfficeBridge();
  summonAgentToSeat(agent.id, { lockBusy: true });
  bridge?.emitAiEmote(agent.id, "💡");
  bridge?.emitAiTaskUpdate(task);

  runningAgentIds.add(agent.id);

  // Run asynchronously so HTTP caller immediately gets the queued/thinking task
  (async () => {
    try {
      const messages = [
        { role: "system", content: buildSystemMessage(agent) },
        { role: "user", content: cleanPrompt },
      ];
      await runAgentLoop({ agent, task, messages, toolLogs: [] });
    } catch (err) {
      const friendlyMsg = err.isRouterOffline
        ? "9Router belum berjalan di http://localhost:20128/v1. Jalankan perintah `9router` di terminal lalu kirim ulang tugas."
        : err.message || "Gagal memproses tugas via 9Router";

      await task.update({
        status: "failed",
        result: friendlyMsg,
        completedAt: new Date(),
      });
      bridge?.setAiAgentState(agent.id, { status: "available", statusNote: "" });
      bridge?.emitAiEmote(agent.id, "⚠️");
      bridge?.emitAiTaskUpdate(task);
      bridge?.emitAiChatMessage(agent.id, `[Error] ${friendlyMsg}`, "global");
      notifyTaskEvent("failed", { agent, task });
    } finally {
      runningAgentIds.delete(agent.id);
    }
  })();

  return task;
}

async function approvePendingTask(taskId) {
  const task = await AiAgentTask.findByPk(taskId);
  if (!task || task.status !== "waiting_approval" || !task.pendingAction) {
    const err = new Error("Task tidak dalam status menunggu persetujuan.");
    err.status = 400;
    throw err;
  }

  const agent = await AiAgent.findByPk(task.agentId);
  if (!agent) {
    const err = new Error("AI Agent not found");
    err.status = 404;
    throw err;
  }

  const { toolId, toolName, args, callId, messagesSnapshot, nextStep } = task.pendingAction;
  const bridge = getOfficeBridge();
  summonAgentToSeat(agent.id, { lockBusy: true });

  runningAgentIds.add(agent.id);
  try {
    bridge?.setAiAgentState(agent.id, {
      status: "working",
      statusNote: `Menjalankan ${toolName}...`,
    });
    const output = await executeTool(toolId, args, { agent, task });
    const nextLogs = [
      ...(Array.isArray(task.toolLogs) ? task.toolLogs : []),
      {
        step: nextStep,
        toolId,
        args,
        status: "approved_and_executed",
        output,
        at: new Date().toISOString(),
      },
    ];
    const nextMessages = [
      ...(Array.isArray(messagesSnapshot) ? messagesSnapshot : []),
      {
        role: "tool",
        tool_call_id: callId,
        content: JSON.stringify(output),
      },
    ];
    await task.update({ status: "working", pendingAction: null, toolLogs: nextLogs });
    bridge?.emitAiTaskUpdate(task);

    return await runAgentLoop({
      agent,
      task,
      messages: nextMessages,
      toolLogs: nextLogs,
      totalTokens: task.tokensUsed || 0,
      step: nextStep,
    });
  } catch (err) {
    await task.update({
      status: "failed",
      result: err.message || "Gagal mengeksekusi aksi setelah approval.",
      pendingAction: null,
      completedAt: new Date(),
    });
    bridge?.setAiAgentState(agent.id, { status: "available", statusNote: "" });
    bridge?.emitAiTaskUpdate(task);
    notifyTaskEvent("failed", { agent, task });
    throw err;
  } finally {
    runningAgentIds.delete(agent.id);
  }
}

async function rejectPendingTask(taskId) {
  const task = await AiAgentTask.findByPk(taskId);
  if (!task || task.status !== "waiting_approval") {
    const err = new Error("Task tidak dalam status menunggu persetujuan.");
    err.status = 400;
    throw err;
  }

  await task.update({
    status: "rejected",
    result: "Aksi dibatalkan oleh admin.",
    pendingAction: null,
    completedAt: new Date(),
  });

  const bridge = getOfficeBridge();
  bridge?.setAiAgentState(task.agentId, { status: "available", statusNote: "" });
  bridge?.emitAiTaskUpdate(task);
  const agent = await AiAgent.findByPk(task.agentId);
  bridge?.emitAiChatMessage(
    task.agentId,
    `Baik, aksi pada tugas "${task.title}" sudah dibatalkan.`,
    "global"
  );
  notifyTaskEvent("rejected", { agent, task });
  return task;
}

function registerOfficeMentionListener() {
  setChatMentionHandler(async (aiActor, message) => {
    if (!aiActor?.aiAgentId) return;
    await assignAndRunTask({
      agentId: aiActor.aiAgentId,
      title: `Chat dari ${message.sender?.name || "Admin"}`,
      prompt: message.content,
      assignedByUser: message.sender,
    });
  });

  setSummonAiHandler((agentId) => {
    summonAgentToSeat(agentId, { lockBusy: false });
  });
}

module.exports = {
  onTaskEvent,
  assignAndRunTask,
  approvePendingTask,
  rejectPendingTask,
  registerOfficeMentionListener,
};
