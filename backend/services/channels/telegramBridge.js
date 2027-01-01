const { AiAgent } = require("../../models");
const nineRouterClient = require("../ai/nineRouterClient");
const { ensureAiAgentTablesAndDefaults } = require("../ai/defaultAiAgents");
const {
  onTaskEvent,
  assignAndRunTask,
  approvePendingTask,
  rejectPendingTask,
} = require("../ai/agentRuntime");
const { getOfficeBridge } = require("../../socket/socketServer");
const sdlcService = require("../sdlcService");
const lighthouseService = require("../lighthouseService");
const ga4Service = require("../ga4Service");
const crmService = require("../crmService");

/**
 * Zero-dependency Telegram Bot Bridge for Grove Virtual Office.
 * Uses native Node.js fetch + Telegram Bot API Long Polling so it runs
 * immediately on localhost without ngrok or extra npm dependencies.
 *
 * Environment variables (in backend/.env):
 *   TELEGRAM_BOT_TOKEN=...             (from @BotFather)
 *   TELEGRAM_ALLOWED_CHAT_IDS=123,456  (comma-separated allowed numeric chat IDs)
 */

const TELEGRAM_API_BASE = "https://api.telegram.org";
const MAX_TG_LEN = 3900;

let pollingActive = false;
let pollAbortController = null;
let updateOffset = 0;
let botInfo = null;
let lastError = null;
let unsubscribeTaskEvents = null;

// Remember which AI employee each Telegram chat is currently talking to
const selectedAgentByChat = new Map();

function getConfig() {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const rawAllowed = (process.env.TELEGRAM_ALLOWED_CHAT_IDS || "").trim();
  const allowedChatIds = new Set(
    rawAllowed
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
  return { token, allowedChatIds };
}

function isChatAllowed(chatId, allowedChatIds) {
  if (!allowedChatIds || allowedChatIds.size === 0) return false;
  return allowedChatIds.has(String(chatId));
}

async function tgRequest(method, body = null, { timeoutMs = 15000, signal } = {}) {
  const { token } = getConfig();
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not configured");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(`${TELEGRAM_API_BASE}/bot${token}/${method}`, {
      method: body ? "POST" : "GET",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data?.description || `Telegram API ${method} failed (HTTP ${res.status})`);
    }
    return data.result;
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
  }
}

async function sendMessage(chatId, text, extra = {}) {
  const clean = String(text || "").trim();
  if (!clean) return null;

  // Chunk long AI responses to stay safely under Telegram's 4096 char limit
  const chunks = [];
  for (let i = 0; i < clean.length; i += MAX_TG_LEN) {
    chunks.push(clean.slice(i, i + MAX_TG_LEN));
  }

  let lastResult = null;
  for (let i = 0; i < chunks.length; i += 1) {
    const isLast = i === chunks.length - 1;
    lastResult = await tgRequest("sendMessage", {
      chat_id: chatId,
      text: chunks[i],
      ...(isLast ? extra : {}),
    });
  }
  return lastResult;
}

async function sendTyping(chatId) {
  try {
    await tgRequest("sendChatAction", { chat_id: chatId, action: "typing" }, { timeoutMs: 5000 });
  } catch {
    // Non-critical UI indicator
  }
}

async function answerCallback(callbackQueryId, text = "") {
  try {
    await tgRequest(
      "answerCallbackQuery",
      { callback_query_id: callbackQueryId, text: text.slice(0, 180) },
      { timeoutMs: 5000 }
    );
  } catch {
    // Ignore expired callback queries
  }
}

async function getActiveAgents() {
  await ensureAiAgentTablesAndDefaults();
  return AiAgent.findAll({
    where: { isActive: true },
    order: [["createdAt", "ASC"]],
  });
}

function buildAgentsKeyboard(agents, selectedId) {
  const rows = [];
  for (let i = 0; i < agents.length; i += 2) {
    const pair = agents.slice(i, i + 2).map((a) => ({
      text: `${a.id === selectedId ? "✅ " : "🤖 "}${a.name} (${a.roleTitle.split(" ")[0]})`,
      callback_data: `select:${a.id}`,
    }));
    rows.push(pair);
  }
  return { inline_keyboard: rows };
}

async function handleAuthorizedMessage(msg) {
  const chatId = String(msg.chat.id);
  const senderName =
    [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" ") ||
    msg.from?.username ||
    "Telegram Admin";
  const text = String(msg.text || "").trim();
  if (!text) return;

  const agents = await getActiveAgents();
  if (agents.length === 0) {
    await sendMessage(chatId, "Belum ada AI Employee aktif di Virtual Office Grove.");
    return;
  }

  let currentAgentId = selectedAgentByChat.get(chatId);
  if (!currentAgentId || !agents.some((a) => a.id === currentAgentId)) {
    currentAgentId = agents[0].id;
    selectedAgentByChat.set(chatId, currentAgentId);
  }

  // /myid
  if (/^\/myid(@\w+)?$/i.test(text)) {
    await sendMessage(chatId, `Chat ID Anda: ${chatId}\nStatus: Terdaftar & diizinkan ✅`);
    return;
  }

  // /start or /help
  if (/^\/(start|help)(@\w+)?$/i.test(text)) {
    const active = agents.find((a) => a.id === currentAgentId) || agents[0];
    const lines = [
      `🏢 Grove Virtual Office AI Bot`,
      `Terhubung ke tim AI Anda (${agents.length} karyawan aktif).`,
      ``,
      `Karyawan aktif saat ini: ${active.name} (${active.roleTitle})`,
      ``,
      `Cara pakai:`,
      `• Langsung ketik pesan untuk ngobrol dengan ${active.name}`,
      `• Pakai /nadia <tugas>, /aria <tugas>, /balmond <tugas>, /bima <tugas>, /reno <laporan>`,
      `• /ops — beralih ke Reno (Admin & Executive Ops AI)`,
      `• /report — laporan progres live Workspace, SDLC, Ticket, Invoice & Lighthouse`,
      `• /agents — pilih karyawan AI lain`,
      `• /status — cek status 9Router & Virtual Office`,
      `• /myid — lihat Chat ID Anda`,
    ];
    await sendMessage(chatId, lines.join("\n"), {
      reply_markup: buildAgentsKeyboard(agents, currentAgentId),
    });
    return;
  }

  // /agents
  if (/^\/agents(@\w+)?$/i.test(text)) {
    const lines = [
      "🤖 Daftar Karyawan AI di Virtual Office:",
      ...agents.map((a) => {
        const plats = Array.isArray(a.platforms) && a.platforms.length ? ` [${a.platforms.join(", ")}]` : "";
        const mark = a.id === currentAgentId ? "✅ " : "• ";
        return `${mark}${a.name} (@${a.username}) — ${a.roleTitle}${plats} | 9R: ${a.routerModel}`;
      }),
      "",
      "Tap tombol di bawah untuk memilih siapa yang ingin diajak bicara:",
    ];
    await sendMessage(chatId, lines.join("\n"), {
      reply_markup: buildAgentsKeyboard(agents, currentAgentId),
    });
    return;
  }

  // /ops — switch directly to Reno (Executive Operations Analyst)
  if (/^\/ops(@\w+)?$/i.test(text)) {
    const opsAgent = agents.find((a) => a.id === "ai-executive-ops") || agents[0];
    selectedAgentByChat.set(chatId, opsAgent.id);
    await sendMessage(
      chatId,
      `✅ Terhubung ke ${opsAgent.name} (${opsAgent.roleTitle}).\nTanyakan progres workspace, SDLC, tiket/SLA, invoice 50/50, finance, analytics, atau Lighthouse kapan saja — atau ketik /report untuk ringkasan instan.`
    );
    return;
  }

  // /report — instant live executive report straight from MySQL (works even if 9Router is offline)
  if (/^\/report(@\w+)?$/i.test(text)) {
    await sendTyping(chatId);
    try {
      const [overview, lh, ga4, crm] = await Promise.all([
        sdlcService["read-GlobalSdlcOverview"](),
        lighthouseService["read-LighthouseHistory"]({ limit: 1 }),
        ga4Service["read-Ga4Overview"]({ range: "7d" }).catch(() => ({ configured: false })),
        crmService["read-CrmOverview"]().catch(() => null),
      ]);

      const formatRp = (val) =>
        new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(Number(val) || 0);

      const lines = [
        "📊 Grove Live Executive Report",
        "",
        `🗂 Workspaces: ${overview.totalWorkspaces} (${overview.activeSdlcWorkspaces} aktif SDLC)`,
        `🧭 SDLC Phases: ${overview.completedPhases}/${overview.totalPhases} selesai · ${overview.blockedPhases} blocked`,
        `🎫 Active Tickets: ${overview.activeTickets} (${overview.onHoldTickets} on hold · ${overview.overdueSlaTickets} overdue SLA)`,
        `🧾 Pending 50/50 Invoices: ${overview.pendingInvoicesCount} (${formatRp(overview.pendingInvoicesAmount)})`,
        ...(crm?.stats
          ? [
              `🎯 CRM Leads: ${crm.stats.total} total · ${crm.stats.audited} audited · ${crm.stats.totalContacted} contacted · ${crm.stats.totalReplied} replied (${crm.stats.replyRate}%) · ${crm.stats.won} won`,
            ]
          : []),
      ];

      if (lh.latest) {
        lines.push(
          `⚡ Lighthouse (${lh.latest.strategy}): Perf ${lh.latest.performanceScore ?? "-"} · A11y ${lh.latest.accessibilityScore ?? "-"} · BP ${lh.latest.bestPracticesScore ?? "-"} · SEO ${lh.latest.seoScore ?? "-"}`
        );
      } else {
        lines.push("⚡ Lighthouse: Belum ada audit tersimpan.");
      }

      if (ga4.configured && ga4.kpis) {
        lines.push(
          `📈 GA4 (7d): ${ga4.kpis.activeUsers} users · ${ga4.kpis.sessions} sessions · ${ga4.kpis.pageViews} views`
        );
      } else {
        lines.push("📈 GA4: Belum terhubung.");
      }

      if (Array.isArray(overview.upcomingMilestones) && overview.upcomingMilestones.length > 0) {
        lines.push("", "📅 Upcoming SDLC Milestones:");
        for (const m of overview.upcomingMilestones) {
          lines.push(`• ${m.targetDate} — ${m.workspaceName} (P${m.phaseNumber}: ${m.title})`);
        }
      }

      await sendMessage(chatId, lines.join("\n"));
    } catch (err) {
      await sendMessage(chatId, `⚠️ Gagal mengambil laporan live: ${err.message}`);
    }
    return;
  }

  // /status
  if (/^\/status(@\w+)?$/i.test(text)) {
    const router = await nineRouterClient.checkHealth();
    const onlineCount = getOfficeBridge()?.getOnlineCount?.() || 0;
    const statusLines = [
      "📡 Status Grove Virtual Office",
      `• 9Router: ${router.online ? (router.hasApiKey ? `Online (${router.models.length} model)` : "Online (API Key belum diisi)") : "Offline"}`,
      `• Aktor aktif di peta: ${onlineCount}`,
      `• Karyawan AI aktif: ${agents.length}`,
    ];
    await sendMessage(chatId, statusLines.join("\n"));
    return;
  }

  // Direct agent command: `/nadia buatkan ide...` or `@nadia buatkan ide...`
  let targetAgent = agents.find((a) => a.id === currentAgentId) || agents[0];
  let prompt = text;

  const directMatch = text.match(/^[/@]([a-z0-9_]+)(?:@\w+)?\s*([\s\S]*)$/i);
  if (directMatch) {
    const handle = directMatch[1].toLowerCase();
    const rest = (directMatch[2] || "").trim();
    const matched = agents.find(
      (a) =>
        String(a.username || "").toLowerCase() === handle ||
        String(a.name || "").toLowerCase() === handle
    );
    if (matched) {
      targetAgent = matched;
      selectedAgentByChat.set(chatId, matched.id);
      if (!rest) {
        await sendMessage(
          chatId,
          `✅ Sekarang terhubung ke ${matched.name} (${matched.roleTitle}). Silakan ketik tugas atau pertanyaan Anda!`
        );
        return;
      }
      prompt = rest;
    }
  }

  await sendTyping(chatId);
  try {
    await assignAndRunTask({
      agentId: targetAgent.id,
      title: `Telegram · ${senderName}`,
      prompt,
      assignedByUser: { id: `tg:${chatId}`, name: senderName, username: msg.from?.username || "telegram" },
      sourceMeta: { channel: "telegram", chatId },
    });
  } catch (err) {
    await sendMessage(chatId, `⚠️ ${err.message || "Gagal memproses pesan."}`);
  }
}

async function handleCallbackQuery(cb) {
  const { allowedChatIds } = getConfig();
  const chatId = String(cb.message?.chat?.id || "");
  const data = String(cb.data || "");

  if (!isChatAllowed(chatId, allowedChatIds)) {
    await answerCallback(cb.id, "Akses ditolak. Tambahkan Chat ID ke TELEGRAM_ALLOWED_CHAT_IDS.");
    return;
  }

  if (data.startsWith("select:")) {
    const agentId = data.slice(7);
    const agent = await AiAgent.findByPk(agentId);
    if (!agent) {
      await answerCallback(cb.id, "Karyawan AI tidak ditemukan.");
      return;
    }
    selectedAgentByChat.set(chatId, agent.id);
    await answerCallback(cb.id, `Aktif: ${agent.name}`);
    await sendMessage(
      chatId,
      `✅ Sekarang berbicara dengan ${agent.name} (${agent.roleTitle}). Silakan langsung kirim pesan Anda!`
    );
    return;
  }

  if (data.startsWith("approve:")) {
    const taskId = data.slice(8);
    await answerCallback(cb.id, "Menyetujui & menjalankan aksi...");
    await sendTyping(chatId);
    try {
      await approvePendingTask(taskId);
    } catch (err) {
      await sendMessage(chatId, `⚠️ Gagal approve: ${err.message}`);
    }
    return;
  }

  if (data.startsWith("reject:")) {
    const taskId = data.slice(7);
    await answerCallback(cb.id, "Aksi dibatalkan.");
    try {
      await rejectPendingTask(taskId);
    } catch (err) {
      await sendMessage(chatId, `⚠️ Gagal reject: ${err.message}`);
    }
  }
}

async function handleIncomingUpdate(update) {
  const { allowedChatIds } = getConfig();

  if (update.callback_query) {
    await handleCallbackQuery(update.callback_query);
    return;
  }

  const msg = update.message;
  if (!msg || !msg.chat || !msg.text) return;

  const chatId = String(msg.chat.id);
  if (!isChatAllowed(chatId, allowedChatIds)) {
    // Allow unwhitelisted user to discover their Chat ID during initial setup
    if (/^\/(start|myid)(@\w+)?$/i.test(msg.text.trim())) {
      await sendMessage(
        chatId,
        [
          "🔒 Bot Grove Virtual Office aktif, tetapi Chat ID Anda belum masuk whitelist.",
          "",
          `Chat ID Anda: ${chatId}`,
          "",
          "Tambahkan baris ini di backend/.env lalu restart backend:",
          `TELEGRAM_ALLOWED_CHAT_IDS=${chatId}`,
        ].join("\n")
      );
    } else {
      await sendMessage(
        chatId,
        `🔒 Akses ditolak. Tambahkan Chat ID ${chatId} ke TELEGRAM_ALLOWED_CHAT_IDS di backend/.env.`
      );
    }
    return;
  }

  await handleAuthorizedMessage(msg);
}

async function handleRuntimeTaskEvent({ eventType, agent, task, source }) {
  const { token, allowedChatIds } = getConfig();
  if (!token) return;

  const agentLabel = agent ? `${agent.name} (${agent.roleTitle})` : "AI Employee";

  // Target chat: originating Telegram chat, or broadcast approval prompts to allowed admins
  const targetChatIds =
    source?.channel === "telegram" && source.chatId
      ? [String(source.chatId)]
      : eventType === "waiting_approval"
        ? Array.from(allowedChatIds)
        : [];

  if (targetChatIds.length === 0) return;

  for (const chatId of targetChatIds) {
    try {
      if (eventType === "completed") {
        const footer =
          task.modelUsed || task.tokensUsed
            ? `\n\n— ${task.modelUsed || "9Router"}${task.tokensUsed ? ` · ${task.tokensUsed} tokens` : ""}`
            : "";
        await sendMessage(chatId, `🤖 ${agentLabel}\n\n${task.result || "Tugas selesai."}${footer}`);
      } else if (eventType === "waiting_approval" && task.pendingAction) {
        const toolName = task.pendingAction.toolName || task.pendingAction.toolId;
        const argsJson = JSON.stringify(task.pendingAction.args || {}, null, 2).slice(0, 1200);
        await sendMessage(
          chatId,
          `✋ ${agentLabel} meminta izin aksi:\n\nTool: ${toolName}\nTugas: ${task.title}\n\nParameter:\n${argsJson}`,
          {
            reply_markup: {
              inline_keyboard: [
                [
                  { text: "✅ Approve", callback_data: `approve:${task.id}` },
                  { text: "❌ Reject", callback_data: `reject:${task.id}` },
                ],
              ],
            },
          }
        );
      } else if (eventType === "failed") {
        await sendMessage(chatId, `⚠️ ${agentLabel}\n${task.result || "Terjadi kesalahan saat memproses tugas."}`);
      } else if (eventType === "rejected") {
        await sendMessage(chatId, `🚫 ${agentLabel}: Aksi pada "${task.title}" telah dibatalkan.`);
      }
    } catch (err) {
      console.error(`[TelegramBridge] Failed sending ${eventType} to ${chatId}:`, err.message);
    }
  }
}

async function pollLoop() {
  let backoffMs = 2000;
  while (pollingActive) {
    pollAbortController = new AbortController();
    try {
      const updates = await tgRequest(
        "getUpdates",
        {
          offset: updateOffset,
          timeout: 25,
          allowed_updates: ["message", "callback_query"],
        },
        { timeoutMs: 32000, signal: pollAbortController.signal }
      );

      backoffMs = 2000;
      lastError = null;

      if (Array.isArray(updates) && updates.length > 0) {
        for (const u of updates) {
          if (typeof u.update_id === "number" && u.update_id >= updateOffset) {
            updateOffset = u.update_id + 1;
          }
          await handleIncomingUpdate(u).catch((err) => {
            console.error("[TelegramBridge] Update handling error:", err.message);
          });
        }
      }
    } catch (err) {
      if (!pollingActive) break;
      if (err?.name !== "AbortError") {
        lastError = err.message;
        console.warn(`[TelegramBridge] Polling retry in ${backoffMs / 1000}s:`, err.message);
        await new Promise((r) => setTimeout(r, backoffMs));
        backoffMs = Math.min(backoffMs * 2, 15000);
      }
    }
  }
}

async function startTelegramBridge() {
  const { token, allowedChatIds } = getConfig();
  if (!token) {
    console.log("[TelegramBridge] Disabled (set TELEGRAM_BOT_TOKEN in backend/.env to enable).");
    return false;
  }
  if (pollingActive) return true;

  try {
    botInfo = await tgRequest("getMe", null, { timeoutMs: 8000 });
    await tgRequest(
      "setMyCommands",
      {
        commands: [
          { command: "agents", description: "Pilih karyawan AI di Virtual Office" },
          { command: "nadia", description: "Chat dengan Nadia (Social Media Manager)" },
          { command: "aria", description: "Chat dengan Aria (AI Project Manager)" },
          { command: "balmond", description: "Chat dengan Balmond (Content & SEO)" },
          { command: "bima", description: "Chat dengan Bima (Finance Analyst)" },
          { command: "status", description: "Cek status 9Router & Virtual Office" },
          { command: "myid", description: "Lihat Chat ID Telegram Anda" },
        ],
      },
      { timeoutMs: 8000 }
    ).catch(() => {});

    pollingActive = true;
    lastError = null;
    if (!unsubscribeTaskEvents) {
      unsubscribeTaskEvents = onTaskEvent(handleRuntimeTaskEvent);
    }

    console.log(
      `[TelegramBridge] Connected as @${botInfo.username} (whitelisted chats: ${allowedChatIds.size}).`
    );
    pollLoop();
    return true;
  } catch (err) {
    lastError = err.message;
    console.error("[TelegramBridge] Failed to start:", err.message);
    return false;
  }
}

function stopTelegramBridge() {
  pollingActive = false;
  pollAbortController?.abort();
  if (unsubscribeTaskEvents) {
    unsubscribeTaskEvents();
    unsubscribeTaskEvents = null;
  }
}

function getTelegramStatus() {
  const { token, allowedChatIds } = getConfig();
  return {
    configured: Boolean(token),
    active: pollingActive,
    botUsername: botInfo?.username || null,
    whitelistedCount: allowedChatIds.size,
    error: lastError,
  };
}

module.exports = {
  startTelegramBridge,
  stopTelegramBridge,
  getTelegramStatus,
};
