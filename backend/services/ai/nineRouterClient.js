/**
 * OpenAI-compatible HTTP client for 9Router (http://localhost:20128/v1).
 * Keeps all LLM keys and calls strictly server-side with graceful degradation
 * if 9Router is offline during local UI preview/testing.
 */

const DEFAULT_BASE_URL = "http://localhost:20128/v1";
let cachedModels = { at: 0, list: [] };
let lastWorkingAutoModel = null;

function getConfig() {
  const rawBase = (process.env.NINE_ROUTER_BASE_URL || DEFAULT_BASE_URL).trim();
  const baseUrl = rawBase.replace(/\/+$/, "");
  const rawKey = (process.env.NINE_ROUTER_API_KEY || "").trim();
  return {
    baseUrl,
    apiKey: rawKey || "9router-local",
    hasApiKey: Boolean(rawKey),
  };
}

async function getAutoModelCandidates() {
  const now = Date.now();
  let list = cachedModels.list;
  if (!list.length || now - cachedModels.at > 60000) {
    const health = await checkHealth(3000);
    if (health.online && health.models.length > 0) {
      list = health.models;
      cachedModels = { at: now, list };
    }
  }
  if (!list.length) return ["auto"];

  const picks = [];
  const add = (m) => {
    if (m && list.includes(m) && !picks.includes(m)) picks.push(m);
  };

  // Prefer the last verified working model first
  add(lastWorkingAutoModel);

  // Pick active, non-deprecated candidates across providers (Claude Sonnet 5.5, Gemini 3.8 Flash, GPT, etc.)
  const preferredPatterns = [
    /^ag\/claude-sonnet-5-5(-medium|-low)?$/i,
    /^ag\/gemini-3\.8-flash(-medium|-low)?$/i,
    /^cx\/gpt-.*(luna|sol|terra)$/i,
    /^mmf\//i,
    /^oc\/.*free/i,
  ];
  for (const rx of preferredPatterns) {
    add(list.find((m) => rx.test(m)));
  }

  // Ensure at least one model per distinct provider prefix as fallback (skip deprecated 4.6)
  const seenPrefixes = new Set(picks.map((m) => m.split("/")[0]));
  for (const m of list) {
    if (/claude-.*-4-6/i.test(m)) continue;
    const prefix = m.split("/")[0];
    if (!seenPrefixes.has(prefix)) {
      seenPrefixes.add(prefix);
      add(m);
    }
    if (picks.length >= 6) break;
  }

  return picks.length > 0 ? picks : [list[0]];
}

async function checkHealth(timeoutMs = 3000) {
  const { baseUrl, apiKey, hasApiKey } = getConfig();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${baseUrl}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        online: false,
        hasApiKey,
        baseUrl,
        models: [],
        error: `9Router returned HTTP ${res.status}`,
      };
    }

    const body = await res.json().catch(() => ({}));
    const rawList = Array.isArray(body?.data)
      ? body.data
      : Array.isArray(body?.models)
        ? body.models
        : [];
    const models = rawList
      .map((item) => (typeof item === "string" ? item : item?.id || item?.name))
      .filter(Boolean);

    cachedModels = { at: Date.now(), list: models };

    return {
      online: true,
      hasApiKey,
      baseUrl,
      models,
      error: null,
    };
  } catch (err) {
    return {
      online: false,
      hasApiKey,
      baseUrl,
      models: [],
      error:
        err?.name === "AbortError"
          ? "Connection to 9Router timed out (start with `9router` in terminal)"
          : err?.message || "Unable to reach 9Router",
    };
  } finally {
    clearTimeout(timer);
  }
}

function parseSseCompletion(rawText, fallbackModel) {
  let content = "";
  let modelUsed = fallbackModel;
  let finishReason = "stop";
  let tokensUsed = 0;
  const toolCallsMap = new Map();

  const lines = String(rawText || "").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) continue;
    const jsonStr = trimmed.slice(5).trim();
    if (!jsonStr || jsonStr === "[DONE]") continue;
    let chunk;
    try {
      chunk = JSON.parse(jsonStr);
    } catch {
      continue;
    }
    if (chunk?.model) modelUsed = chunk.model;
    if (chunk?.usage) {
      tokensUsed =
        Number(chunk.usage.total_tokens) ||
        Number(chunk.usage.prompt_tokens || 0) + Number(chunk.usage.completion_tokens || 0);
    }
    const choice = chunk?.choices?.[0];
    if (!choice) continue;
    if (choice.finish_reason) finishReason = choice.finish_reason;

    const delta = choice.delta || choice.message || {};
    if (typeof delta.content === "string") {
      content += delta.content;
    } else if (Array.isArray(delta.content)) {
      content += delta.content
        .map((part) => (typeof part === "string" ? part : part?.text || ""))
        .join("");
    }

    if (Array.isArray(delta.tool_calls)) {
      for (const tc of delta.tool_calls) {
        const idx = tc.index ?? 0;
        const cur = toolCallsMap.get(idx) || {
          id: tc.id || `call_${idx}`,
          type: "function",
          function: { name: "", arguments: "" },
        };
        if (tc.id) cur.id = tc.id;
        if (tc.function?.name) cur.function.name += tc.function.name;
        if (tc.function?.arguments) cur.function.arguments += tc.function.arguments;
        toolCallsMap.set(idx, cur);
      }
    }
  }

  return {
    content,
    toolCalls: Array.from(toolCallsMap.values()),
    finishReason,
    modelUsed,
    tokensUsed,
    raw: { sse: true },
  };
}

function extractTextContent(rawContent) {
  if (typeof rawContent === "string") return rawContent;
  if (Array.isArray(rawContent)) {
    return rawContent
      .map((part) => (typeof part === "string" ? part : part?.text || ""))
      .join("");
  }
  return "";
}

async function sendSingleCompletion({
  baseUrl,
  apiKey,
  model,
  messages,
  tools,
  temperature,
  maxTokens,
  timeoutMs,
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const payload = {
      model,
      stream: false,
      messages,
      temperature: Number.isFinite(Number(temperature)) ? Number(temperature) : 0.4,
      max_tokens: Number.isFinite(Number(maxTokens)) ? Number(maxTokens) : 900,
    };

    if (Array.isArray(tools) && tools.length > 0) {
      payload.tools = tools;
      payload.tool_choice = "auto";
    }

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    const rawText = await res.text();

    if (!res.ok) {
      let data = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        data = {};
      }
      const rawMsg =
        data?.error?.message ||
        data?.message ||
        rawText.slice(0, 300) ||
        `9Router request failed with HTTP ${res.status}`;
      const msg =
        res.status === 401
          ? `API Key 9Router tidak valid/belum diisi. Buka dashboard http://localhost:20128 → buat/salin API Key, lalu tambahkan NINE_ROUTER_API_KEY=<key_anda> di backend/.env dan restart backend.`
          : rawMsg;
      const error = new Error(msg);
      error.status = res.status;
      error.isRouterError = true;
      throw error;
    }

    // Some 9Router providers stream SSE even when stream:false is passed
    if (contentType.includes("text/event-stream") || rawText.trimStart().startsWith("data:")) {
      const parsed = parseSseCompletion(rawText, payload.model);
      if (!parsed.content && parsed.toolCalls.length === 0) {
        const emptyErr = new Error(`Model ${payload.model} mengembalikan respons kosong.`);
        emptyErr.status = 502;
        emptyErr.isRouterError = true;
        throw emptyErr;
      }
      return parsed;
    }

    let data = {};
    try {
      data = JSON.parse(rawText);
    } catch {
      const parseErr = new Error(`Respons tidak valid dari 9Router (${payload.model}).`);
      parseErr.status = 502;
      parseErr.isRouterError = true;
      throw parseErr;
    }

    const choice = data?.choices?.[0];
    const message = choice?.message || {};
    const toolCalls = Array.isArray(message.tool_calls) ? message.tool_calls : [];
    const tokensUsed =
      Number(data?.usage?.total_tokens) ||
      Number(data?.usage?.prompt_tokens || 0) +
        Number(data?.usage?.completion_tokens || 0);

    return {
      content: extractTextContent(message.content),
      toolCalls,
      finishReason: choice?.finish_reason || "stop",
      modelUsed: data?.model || payload.model,
      tokensUsed,
      raw: data,
    };
  } catch (err) {
    if (err?.name === "AbortError") {
      const timeoutErr = new Error("9Router request timed out");
      timeoutErr.isRouterOffline = true;
      throw timeoutErr;
    }
    if (!err.isRouterError) {
      err.isRouterOffline = true;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function chatCompletion({
  model = "auto",
  messages = [],
  tools = [],
  temperature = 0.4,
  maxTokens = 900,
  timeoutMs = 45000,
}) {
  const { baseUrl, apiKey } = getConfig();
  const isAuto = !model || model === "auto";
  const candidates = isAuto ? await getAutoModelCandidates() : [model];

  let lastError = null;
  for (const candidate of candidates) {
    try {
      const result = await sendSingleCompletion({
        baseUrl,
        apiKey,
        model: candidate,
        messages,
        tools,
        temperature,
        maxTokens,
        timeoutMs,
      });
      if (isAuto) {
        lastWorkingAutoModel = candidate;
      }
      return result;
    } catch (err) {
      lastError = err;
      // Stop immediately on auth failure or offline router
      if (err.status === 401 || err.isRouterOffline || !isAuto) {
        throw err;
      }
      // On 404/429/5xx in auto mode, transparently try the next candidate model
    }
  }

  throw lastError || new Error("Tidak ada model 9Router yang berhasil merespons.");
}

module.exports = {
  getConfig,
  checkHealth,
  chatCompletion,
};
