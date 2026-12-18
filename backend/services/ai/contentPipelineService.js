const { Op } = require("sequelize");
const { ContentItem, CalendarEvent } = require("../../models");
const { getOfficeBridge } = require("../../socket/socketServer");

const VALID_PLATFORMS = new Set(["instagram", "threads", "tiktok"]);
const VALID_FORMATS = new Set(["image", "video", "text"]);
const VALID_RATIOS = new Set(["1:1", "4:5", "9:16", "16:9"]);

const PLATFORM_LABELS = {
  instagram: "Instagram",
  threads: "Threads",
  tiktok: "TikTok",
};

let tableReady = false;
const senaQueue = [];
let senaWorkerRunning = false;
let taskListenerBound = false;

async function ensureContentTable() {
  if (!tableReady) {
    await ContentItem.sync();
    tableReady = true;
  }
}

function normalizePlatform(raw) {
  const v = String(raw || "").trim().toLowerCase();
  if (VALID_PLATFORMS.has(v)) return v;
  if (v.includes("insta") || v === "ig") return "instagram";
  if (v.includes("thread")) return "threads";
  if (v.includes("tiktok") || v === "tt") return "tiktok";
  return "instagram";
}

function normalizeFormat(raw, platform) {
  const v = String(raw || "").trim().toLowerCase();
  if (VALID_FORMATS.has(v)) return v;
  if (v.includes("vid") || v.includes("reel") || platform === "tiktok") return "video";
  if (v.includes("text") && platform === "threads") return "text";
  return "image";
}

function defaultRatioFor(platform, mediaFormat) {
  if (mediaFormat === "video" || platform === "tiktok") return "9:16";
  if (platform === "instagram") return "4:5";
  return "1:1";
}

function normalizeDate(raw) {
  const s = String(raw || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function normalizeTime(raw) {
  const s = String(raw || "").trim();
  if (/^\d{2}:\d{2}$/.test(s)) return s;
  return "10:00";
}

function addOneHour(timeStr) {
  const [hStr, mStr] = String(timeStr || "10:00").split(":");
  const h = (Number(hStr) + 1) % 24;
  return `${String(h).padStart(2, "0")}:${String(Number(mStr) || 0).padStart(2, "0")}`;
}

function normalizeHashtags(raw) {
  if (Array.isArray(raw)) {
    return raw
      .map((t) => String(t || "").trim())
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : `#${t.replace(/\s+/g, "")}`));
  }
  if (typeof raw === "string") {
    return raw
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : `#${t}`));
  }
  return [];
}

function emitContentUpdate(action, itemOrItems) {
  const bridge = getOfficeBridge();
  if (!bridge?.emitContentUpdate) return;
  const serialize = (x) => (typeof x?.toJSON === "function" ? x.toJSON() : x);
  bridge.emitContentUpdate({
    action,
    items: Array.isArray(itemOrItems)
      ? itemOrItems.map(serialize)
      : itemOrItems
        ? [serialize(itemOrItems)]
        : [],
    at: new Date().toISOString(),
  });
}

async function listContentItems({ status, platform, limit = 50 } = {}) {
  await ensureContentTable();
  const where = {};
  if (status && status !== "all") where.status = status;
  if (platform && platform !== "all" && VALID_PLATFORMS.has(platform)) {
    where.platform = platform;
  }
  const rows = await ContentItem.findAll({
    where,
    order: [
      ["scheduledDate", "ASC"],
      ["scheduledTime", "ASC"],
      ["createdAt", "DESC"],
    ],
    limit: Math.min(Math.max(Number(limit) || 50, 1), 100),
  });
  return rows.map((r) => r.toJSON());
}

/**
 * Called by Nadia's `content.create_plan` tool.
 * Saves 1 or more planned posts as `pending_approval` and notifies the Virtual Office.
 */
async function createContentPlan(rawItems = [], context = {}) {
  await ensureContentTable();
  const list = Array.isArray(rawItems) ? rawItems : [rawItems];
  const created = [];

  for (const raw of list) {
    if (!raw || !raw.title) continue;
    const platform = normalizePlatform(raw.platform);
    const mediaFormat = normalizeFormat(raw.mediaFormat || raw.format, platform);
    const aspectRatio = VALID_RATIOS.has(raw.aspectRatio)
      ? raw.aspectRatio
      : defaultRatioFor(platform, mediaFormat);

    const row = await ContentItem.create({
      title: String(raw.title).trim().slice(0, 240),
      platform,
      mediaFormat,
      aspectRatio,
      scheduledDate: normalizeDate(raw.scheduledDate || raw.date),
      scheduledTime: normalizeTime(raw.scheduledTime || raw.time),
      hook: raw.hook ? String(raw.hook).trim() : null,
      brief: String(raw.brief || raw.description || raw.title).trim(),
      visualPrompt: raw.visualPrompt ? String(raw.visualPrompt).trim() : null,
      status: "pending_approval",
      plannedByAgentId: context.agent?.id || "ai-social-media-manager",
      producedByAgentId: "ai-visual-video-producer",
    });
    created.push(row);
  }

  if (created.length > 0) {
    emitContentUpdate("plan_created", created);
    const bridge = getOfficeBridge();
    bridge?.emitAiChatMessage(
      context.agent?.id || "ai-social-media-manager",
      `Saya sudah membuat ${created.length} rencana konten baru (Instagram/Threads/TikTok). Silakan buka menu Content di sidebar kiri untuk Approve atau Reject sebelum Sena mulai produksi.`,
      "global"
    );
  }

  return {
    ok: true,
    createdCount: created.length,
    items: created.map((c) => ({
      id: c.id,
      title: c.title,
      platform: c.platform,
      mediaFormat: c.mediaFormat,
      scheduledDate: c.scheduledDate,
      scheduledTime: c.scheduledTime,
      status: c.status,
    })),
  };
}

/**
 * Sync an approved ContentItem into `calendar_events` (category = "content").
 */
async function syncItemToCalendar(item, user) {
  const platformLabel = PLATFORM_LABELS[item.platform] || item.platform;
  const calTitle = `[${platformLabel}] ${item.title}`.slice(0, 250);
  const startTime = normalizeTime(item.scheduledTime);
  const endTime = addOneHour(startTime);
  const description = [
    `Content Planner (${platformLabel} · ${item.mediaFormat.toUpperCase()})`,
    item.hook ? `Hook: ${item.hook}` : null,
    item.brief ? `Brief: ${item.brief}` : null,
    `Content ID: ${item.id}`,
  ]
    .filter(Boolean)
    .join("\n");

  if (item.calendarEventId) {
    const existing = await CalendarEvent.findByPk(item.calendarEventId);
    if (existing) {
      await existing.update({
        title: calTitle,
        date: item.scheduledDate,
        time: startTime,
        endTime,
        category: "content",
        dotColor: "bg-violet-400",
        description,
      });
      return existing;
    }
  }

  const created = await CalendarEvent.create({
    title: calTitle,
    date: item.scheduledDate,
    time: startTime,
    endTime,
    category: "content",
    dotColor: "bg-violet-400",
    description,
    createdById: user?.id || null,
  });

  await item.update({ calendarEventId: created.id });
  return created;
}

function buildSenaPromptForItem(item) {
  const platformLabel = PLATFORM_LABELS[item.platform] || item.platform;
  const mediaInstruction =
    item.mediaFormat === "video"
      ? `1. Panggil tool \`media.generate_video\` dengan prompt bahasa Inggris yang sinematik, aspectRatio "${item.aspectRatio || "9:16"}", dan duration "5".`
      : item.mediaFormat === "image"
        ? `1. Panggil tool \`media.generate_image\` dengan prompt bahasa Inggris yang detail & estetik, aspectRatio "${item.aspectRatio || "4:5"}".`
        : `1. Format ini adalah teks untuk Threads, jadi TIDAK perlu generate gambar/video (gunakan mediaType: "none" dan mediaUrl: null).`;

  return [
    `Tugas Produksi Konten Ter-Approve (Content ID: ${item.id})`,
    `Platform: ${platformLabel} | Format: ${item.mediaFormat} | Aspect Ratio: ${item.aspectRatio}`,
    `Jadwal Tayang: ${item.scheduledDate} ${item.scheduledTime}`,
    `Judul: ${item.title}`,
    item.hook ? `Hook dari Nadia: ${item.hook}` : null,
    `Brief dari Nadia: ${item.brief}`,
    item.visualPrompt ? `Arahan Visual: ${item.visualPrompt}` : null,
    "",
    "Langkah WAJIB yang harus kamu jalankan:",
    mediaInstruction,
    `2. Susun caption Bahasa Indonesia yang menarik, natural, dan sesuai gaya ${platformLabel}, plus 5-10 hashtag relevan.`,
    `3. WAJIB panggil tool \`content.save_production\` dengan contentId "${item.id}", mediaUrl (dari hasil generate media jika ada), mediaType ("${item.mediaFormat === "text" ? "none" : item.mediaFormat}"), caption, dan hashtags agar hasilmu langsung muncul di menu Content.`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

async function processSenaQueue() {
  if (senaWorkerRunning) return;
  if (senaQueue.length === 0) return;

  const agentRuntime = require("./agentRuntime");
  if (!taskListenerBound) {
    taskListenerBound = true;
    agentRuntime.onTaskEvent(async ({ eventType, task }) => {
      if (task?.agentId !== "ai-visual-video-producer") return;
      if (!["completed", "failed", "rejected"].includes(eventType)) return;
      // If Sena finished a content task without calling save_production, keep item visible
      senaWorkerRunning = false;
      setTimeout(() => processSenaQueue(), 800);
    });
  }

  const next = senaQueue.shift();
  if (!next) return;

  const item = await ContentItem.findByPk(next.contentId);
  if (!item || !["queued", "in_production"].includes(item.status)) {
    setTimeout(() => processSenaQueue(), 200);
    return;
  }

  senaWorkerRunning = true;
  try {
    const prompt = buildSenaPromptForItem(item);
    const task = await agentRuntime.assignAndRunTask({
      agentId: "ai-visual-video-producer",
      title: `Produksi [${PLATFORM_LABELS[item.platform]}]: ${item.title}`.slice(0, 170),
      prompt,
      assignedByUser: next.user,
      sourceMeta: { contentId: item.id },
    });

    await item.update({
      status: "in_production",
      senaTaskId: task.id,
    });
    emitContentUpdate("in_production", item);
  } catch (err) {
    senaWorkerRunning = false;
    if (err?.status === 409) {
      // Sena is busy on a manual chat task; retry shortly
      senaQueue.unshift(next);
      setTimeout(() => processSenaQueue(), 4000);
    } else {
      console.error("[ContentPipeline] Failed to dispatch Sena:", err.message);
      setTimeout(() => processSenaQueue(), 1000);
    }
  }
}

async function approveContentItem(id, user) {
  await ensureContentTable();
  const item = await ContentItem.findByPk(id);
  if (!item) {
    const err = new Error("Content item tidak ditemukan.");
    err.status = 404;
    throw err;
  }

  await item.update({
    status: "queued",
    rejectionReason: null,
    approvedByUserId: user?.id || null,
    approvedAt: new Date(),
  });

  await syncItemToCalendar(item, user);
  await item.reload();

  emitContentUpdate("approved", item);

  // Enqueue automatic Sena production
  senaQueue.push({ contentId: item.id, user });
  processSenaQueue();

  return item.toJSON();
}

async function rejectContentItem(id, reason = "") {
  await ensureContentTable();
  const item = await ContentItem.findByPk(id);
  if (!item) {
    const err = new Error("Content item tidak ditemukan.");
    err.status = 404;
    throw err;
  }

  if (item.calendarEventId) {
    await CalendarEvent.destroy({ where: { id: item.calendarEventId } }).catch(() => {});
  }

  await item.update({
    status: "rejected",
    rejectionReason: String(reason || "").trim() || null,
    calendarEventId: null,
  });

  emitContentUpdate("rejected", item);
  return item.toJSON();
}

async function saveSenaProduction({ contentId, mediaUrl, mediaType, caption, hashtags } = {}) {
  await ensureContentTable();
  if (!contentId) {
    return { ok: false, error: "contentId wajib diisi." };
  }
  const item = await ContentItem.findByPk(contentId);
  if (!item) {
    return { ok: false, error: `Content item "${contentId}" tidak ditemukan.` };
  }

  const normalizedType = ["image", "video", "none"].includes(mediaType)
    ? mediaType
    : mediaUrl
      ? item.mediaFormat === "video"
        ? "video"
        : "image"
      : "none";

  await item.update({
    mediaUrl: mediaUrl ? String(mediaUrl).trim() : item.mediaUrl || null,
    mediaType: normalizedType,
    caption: caption ? String(caption).trim() : item.caption || "",
    hashtags: normalizeHashtags(hashtags),
    status: "ready",
    producedAt: new Date(),
  });

  emitContentUpdate("ready", item);

  const bridge = getOfficeBridge();
  bridge?.emitAiChatMessage(
    "ai-visual-video-producer",
    `Konten [${PLATFORM_LABELS[item.platform]}] "${item.title}" sudah selesai diproduksi (media + caption + hashtag). Cek menu Content -> Siap Posting!`,
    "global"
  );

  return {
    ok: true,
    saved: true,
    item: {
      id: item.id,
      title: item.title,
      platform: item.platform,
      status: item.status,
      mediaUrl: item.mediaUrl,
      mediaType: item.mediaType,
      hashtagsCount: Array.isArray(item.hashtags) ? item.hashtags.length : 0,
    },
  };
}

async function markPublished(id) {
  await ensureContentTable();
  const item = await ContentItem.findByPk(id);
  if (!item) {
    const err = new Error("Content item tidak ditemukan.");
    err.status = 404;
    throw err;
  }
  await item.update({ status: "published" });
  emitContentUpdate("published", item);
  return item.toJSON();
}

async function retryProduction(id, user) {
  await ensureContentTable();
  const item = await ContentItem.findByPk(id);
  if (!item) {
    const err = new Error("Content item tidak ditemukan.");
    err.status = 404;
    throw err;
  }
  await item.update({ status: "queued" });
  emitContentUpdate("queued", item);
  senaQueue.push({ contentId: item.id, user });
  processSenaQueue();
  return item.toJSON();
}

async function deleteContentItem(id) {
  await ensureContentTable();
  const item = await ContentItem.findByPk(id);
  if (!item) {
    const err = new Error("Content item tidak ditemukan.");
    err.status = 404;
    throw err;
  }
  if (item.calendarEventId) {
    await CalendarEvent.destroy({ where: { id: item.calendarEventId } }).catch(() => {});
  }
  await item.destroy();
  emitContentUpdate("deleted", { id });
  return { deleted: true, id };
}

module.exports = {
  ensureContentTable,
  listContentItems,
  createContentPlan,
  approveContentItem,
  rejectContentItem,
  saveSenaProduction,
  markPublished,
  retryProduction,
  deleteContentItem,
};
