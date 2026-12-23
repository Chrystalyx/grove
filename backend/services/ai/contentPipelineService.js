const { Op } = require("sequelize");
const { ContentItem, CalendarEvent } = require("../../models");
const db = require("../../config/db");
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
const mikeQueue = [];
let mikeWorkerRunning = false;
const senaQueue = [];
let senaWorkerRunning = false;
const ixiaQueue = [];
let ixiaWorkerRunning = false;
let taskListenerBound = false;

async function ensureContentSchemaUpgrades() {
  try {
    const [cols] = await db.query("SHOW COLUMNS FROM content_items");
    if (!Array.isArray(cols)) return;
    const byField = new Map(cols.map((c) => [c.Field, c]));

    if (!byField.has("slide_count")) {
      await db.query(
        "ALTER TABLE content_items ADD COLUMN slide_count INT NOT NULL DEFAULT 1 AFTER visual_prompt"
      );
    }
    if (!byField.has("slide_copy")) {
      await db.query(
        "ALTER TABLE content_items ADD COLUMN slide_copy JSON NULL AFTER slide_count"
      );
    }
    if (!byField.has("copy_by_agent_id")) {
      await db.query(
        "ALTER TABLE content_items ADD COLUMN copy_by_agent_id VARCHAR(64) NULL DEFAULT 'ai-copywriter' AFTER planned_by_agent_id"
      );
    }
    if (!byField.has("mike_task_id")) {
      await db.query(
        "ALTER TABLE content_items ADD COLUMN mike_task_id VARCHAR(64) NULL AFTER copy_by_agent_id"
      );
    }
    if (!byField.has("canva_edit_url")) {
      await db.query(
        "ALTER TABLE content_items ADD COLUMN canva_edit_url TEXT NULL AFTER sena_task_id"
      );
    }

    const statusCol = byField.get("status");
    const statusType = String(statusCol?.Type || "");
    if (statusCol && (!statusType.includes("copy_queued") || !statusType.includes("copywriting"))) {
      await db.query(
        "ALTER TABLE content_items MODIFY COLUMN status ENUM('pending_approval','copy_queued','copywriting','queued','in_production','ready','rejected','published') NOT NULL DEFAULT 'pending_approval'"
      );
    }
  } catch (err) {
    console.warn("[ContentPipeline] content_items schema check skipped:", err.message);
  }
}

async function ensureContentTable() {
  if (!tableReady) {
    await ContentItem.sync();
    await ensureContentSchemaUpgrades();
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

    const parsedSlides = Number(raw.slideCount || raw.slidesCount || 1);
    const slideCount =
      mediaFormat === "text"
        ? 1
        : Number.isFinite(parsedSlides)
          ? Math.min(Math.max(Math.round(parsedSlides), 1), 12)
          : 1;

    const row = await ContentItem.create({
      title: String(raw.title).trim().slice(0, 240),
      platform,
      mediaFormat,
      aspectRatio,
      slideCount,
      scheduledDate: normalizeDate(raw.scheduledDate || raw.date),
      scheduledTime: normalizeTime(raw.scheduledTime || raw.time),
      hook: raw.hook ? String(raw.hook).trim() : null,
      brief: String(raw.brief || raw.description || raw.title).trim(),
      visualPrompt: raw.visualPrompt ? String(raw.visualPrompt).trim() : null,
      status: "pending_approval",
      plannedByAgentId: context.agent?.id || "ai-social-media-manager",
      copyByAgentId: "ai-copywriter",
      producedByAgentId: mediaFormat === "video" ? "ai-video-producer" : "ai-visual-video-producer",
    });
    created.push(row);
  }

  if (created.length > 0) {
    emitContentUpdate("plan_created", created);
    const bridge = getOfficeBridge();
    bridge?.emitAiChatMessage(
      context.agent?.id || "ai-social-media-manager",
      `Saya sudah membuat ${created.length} rencana konten baru (Instagram/Threads/TikTok). Silakan buka menu Content di sidebar kiri untuk Approve agar Mike (Copywriter), Sena (Visual), & Ixia (Video) mulai produksi.`,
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
      slideCount: c.slideCount,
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

function normalizeSlideCopy(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((s, idx) => {
      if (!s || typeof s !== "object") return null;
      const headline = String(s.headline || s.title || "").trim();
      const body = String(s.body || s.subtitle || s.text || "").trim();
      if (!headline && !body) return null;
      return {
        slideNumber: Number(s.slideNumber) || idx + 1,
        role: String(s.role || (idx === 0 ? "hook_cover" : "content")).trim(),
        headline: headline || `Slide ${idx + 1}`,
        highlightText: String(s.highlightText || "").trim(),
        body,
        visualCue: String(s.visualCue || "").trim(),
      };
    })
    .filter(Boolean)
    .slice(0, 12);
}

function bindPipelineTaskListeners(agentRuntime) {
  if (taskListenerBound) return;
  taskListenerBound = true;
  agentRuntime.onTaskEvent(async ({ eventType, task }) => {
    if (!["completed", "failed", "rejected"].includes(eventType)) return;
    if (task?.agentId === "ai-copywriter") {
      mikeWorkerRunning = false;
      setTimeout(() => processMikeQueue(), 800);
    } else if (task?.agentId === "ai-visual-video-producer") {
      senaWorkerRunning = false;
      setTimeout(() => processSenaQueue(), 800);
    } else if (task?.agentId === "ai-video-producer") {
      ixiaWorkerRunning = false;
      setTimeout(() => processIxiaQueue(), 800);
    }
  });
}

function buildMikePromptForItem(item) {
  const platformLabel = PLATFORM_LABELS[item.platform] || item.platform;
  const totalSlides = Math.max(1, Number(item.slideCount) || 1);
  const isThreadsText = item.platform === "threads" && item.mediaFormat === "text";

  const copyInstructions = isThreadsText
    ? [
        `1. Ini adalah postingan teks untuk **Threads** (tanpa desain visual).`,
        `2. Kembangkan hook dari Nadia menjadi tulisan Threads dalam **Bahasa Inggris (English)** yang natural, tajam, conversational, bebas gaya AI-slop, dan enak dibaca di mobile (bisa 1 post padat atau mini-thread bernomor 1/..2/..).`,
        `3. WAJIB panggil tool \`content.save_copy\` dengan:`,
        `   - contentId: "${item.id}"`,
        `   - caption: isi lengkap postingan Threads siap copy-paste`,
        `   - hashtags: 0-3 tag opsional relevan (Threads lebih natural dengan sedikit/tanpa hashtag)`,
        `   Setelah dipanggil, konten Threads ini langsung berstatus Siap Posting.`,
      ].join("\n")
    : [
        `1. Rancang teks untuk **${totalSlides} slide** konten ${platformLabel} (${totalSlides > 1 ? "Carousel multi-slide" : "Single post"}) berdasarkan hook & brief dari Nadia:`,
        `   - Slide 1: Hook Cover yang kuat & scroll-stopping (kembangkan dari hook Nadia).`,
        totalSlides > 2
          ? `   - Slide 2 sampai Slide ${totalSlides - 1}: Isi terstruktur, 1 ide tajam per slide, SANGAT RINGKAS (headline 2–5 kata, body maks 12–18 kata per slide agar desain lega dan tidak penuh teks). Sertakan \`visualCue\` kata kunci foto Unsplash Bahasa Inggris di setiap slide yang cocok diberi gambar.`
          : null,
        totalSlides > 1
          ? `   - Slide ${totalSlides}: CTA jelas & natural mengarah ke grovelabs.id / DM.`
          : null,
        `   - Untuk SETIAP slide isi objek: \`{ slideNumber, role, headline, highlightText, body, visualCue }\`.`,
        `   - ATURAN KERAS BAHASA & ANTI-REDUNDANSI: SELURUH teks slide, caption, dan hashtag WAJIB dalam **Bahasa Inggris (English)** yang natural & modern. \`highlightText\` adalah KELANJUTAN kalimat dari \`headline\` (JANGAN ulangi kata yang sudah ada di \`headline\`, mis. SALAH: headline "Built to Trust" + highlightText "Trust"; BENAR: headline "Built to" + highlightText "Earn Trust."). JANGAN tulis nomor slide ("01/08", "Slide 1"), JANGAN tulis "Swipe untuk lanjut"/"Swipe to continue", dan JANGAN sebut "grovelabs.id" lebih dari 1x per slide.`,
        `2. Tulis \`caption\` **Bahasa Inggris (English)** yang scannable (hook kuat di 125 karakter pertama + insight ringkas + CTA) beserta 5-10 \`hashtags\` relevan.`,
        `3. WAJIB panggil tool \`content.save_copy\` dengan contentId "${item.id}", slideCopy (array tepat ${totalSlides} objek), caption, dan hashtags. Sistem akan otomatis meneruskan hasilmu ke Sena untuk didesain di Canva.`,
      ]
        .filter(Boolean)
        .join("\n");

  return [
    `Tugas Copywriting Ter-Approve dari Nadia (Content ID: ${item.id})`,
    `Platform: ${platformLabel} | Format: ${item.mediaFormat} | Jumlah Slide: ${totalSlides}`,
    `Jadwal Tayang: ${item.scheduledDate} ${item.scheduledTime}`,
    `Judul: ${item.title}`,
    item.hook ? `Hook dari Nadia: ${item.hook}` : null,
    `Brief dari Nadia: ${item.brief}`,
    item.visualPrompt ? `Catatan Visual dari Nadia: ${item.visualPrompt}` : null,
    "",
    "Langkah WAJIB untuk Mike:",
    copyInstructions,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

async function processMikeQueue() {
  if (mikeWorkerRunning) return;
  if (mikeQueue.length === 0) return;

  const agentRuntime = require("./agentRuntime");
  bindPipelineTaskListeners(agentRuntime);

  const next = mikeQueue.shift();
  if (!next) return;

  const item = await ContentItem.findByPk(next.contentId);
  if (!item || !["copy_queued", "copywriting"].includes(item.status)) {
    setTimeout(() => processMikeQueue(), 200);
    return;
  }

  mikeWorkerRunning = true;
  try {
    const prompt = buildMikePromptForItem(item);
    const task = await agentRuntime.assignAndRunTask({
      agentId: "ai-copywriter",
      title: `Copy [${PLATFORM_LABELS[item.platform]}]: ${item.title}`.slice(0, 170),
      prompt,
      assignedByUser: next.user,
      sourceMeta: { contentId: item.id },
    });

    await item.update({
      status: "copywriting",
      mikeTaskId: task.id,
    });
    emitContentUpdate("copywriting", item);
  } catch (err) {
    mikeWorkerRunning = false;
    if (err?.status === 409) {
      mikeQueue.unshift(next);
      setTimeout(() => processMikeQueue(), 4000);
    } else {
      console.error("[ContentPipeline] Failed to dispatch Mike:", err.message);
      setTimeout(() => processMikeQueue(), 1000);
    }
  }
}

function buildSenaPromptForItem(item) {
  const platformLabel = PLATFORM_LABELS[item.platform] || item.platform;
  const canvaPlatform =
    item.platform === "tiktok" || item.aspectRatio === "9:16"
      ? "tiktok_story"
      : item.aspectRatio === "1:1"
        ? "instagram_square"
        : "instagram_feed";
  const unsplashOrientation =
    canvaPlatform === "instagram_square"
      ? "squarish"
      : canvaPlatform === "blog_cover"
        ? "landscape"
        : "portrait";

  const slides = Array.isArray(item.slideCopy) ? item.slideCopy : [];
  const isCarousel = slides.length > 1 || Number(item.slideCount) > 1;

  const slideCopyBlock =
    slides.length > 0
      ? [
          "Teks per Slide dari Mike (WAJIB pakai teks persis ini di desain Canva):",
          ...slides.map(
            (s, i) =>
              `- Slide ${s.slideNumber || i + 1} (${s.role || "content"}): Headline="${s.headline}" | Highlight="${s.highlightText || ""}" | Body="${s.body || ""}"${s.visualCue ? ` | Cue: ${s.visualCue}` : ""}`
          ),
        ].join("\n")
      : null;

  const mediaInstruction =
    item.mediaFormat === "text"
      ? `1. Format ini adalah teks untuk Threads, jadi TIDAK perlu membuat desain Canva (gunakan mediaType: "none" dan mediaUrl: null).`
      : isCarousel
        ? [
            `1. Ini adalah Instagram Carousel **${slides.length || item.slideCount} slide** yang teksnya sudah disusun Mike:`,
            `   - Sangat disarankan menambahkan foto Unsplash full-color (\`unsplash.search_photos\`, orientation: "${unsplashOrientation}", \`photoStyle: "original"\`) pada setiap slide yang relevan (bukan hanya cover) agar desain kaya visual, lalu pasangkan di \`photo_split\` / \`photo_hero\`.`,
            `   - WAJIB panggil \`canva.create_design\` dengan \`platform: "${canvaPlatform}"\` dan parameter \`slides\` berisi seluruh ${slides.length || item.slideCount} slide dari Mike (variasikan \`theme\`: "dark"/"light"/"lime" dan \`layout\`: "photo_split"/"photo_hero"/"editorial"/"stat"/"spotlight" secara harmonis) agar terbuat 1 desain Canva multi-halaman yang 100% editable (skala font otomatis mengikuti Golden Ratio 1.618).`,
            `   - ATURAN DESAIN WAJIB: Seluruh teks pada desain WAJIB dalam **Bahasa Inggris (English)**, DILARANG pakai angka urutan slide (01/08, 02/08), DILARANG tulis "Swipe untuk lanjut"/"Swipe to continue", pastikan \`grovelabs.id\` hanya muncul 1x per slide (cukup di footer, kosongkan \`eyebrow\` atau isi kategori singkat saja), dan pastikan tidak ada kata yang terulang antara \`headline\` & \`highlightText\`.`,
          ].join("\n")
        : [
            `1. Ikuti Arahan Visual Nadia + teks dari Mike + skill \`brand-guidelines\`:`,
            `   - Jika layout menggunakan foto (\`photo_split\` / \`photo_hero\`) atau Nadia menyertakan kata kunci foto Unsplash, panggil \`unsplash.search_photos\` dulu (orientation: "${unsplashOrientation}") untuk mengambil foto warna asli (\`photoStyle: "original"\`).`,
            `   - Lalu panggil \`canva.create_design\` (platform: "${canvaPlatform}", photoUrl dari Unsplash jika ada, theme, layout, headline, highlightText, subtitle/points) agar desain 100% editable masuk ke Canva + ter-export ke PNG lokal. (Jika Nadia secara khusus meminta Canva MCP, kamu boleh memakai \`canva.mcp_generate_design\`, lalu fallback ke \`canva.create_design\` jika perlu).`,
          ].join("\n");

  return [
    `Tugas Produksi Visual Ter-Approve (Content ID: ${item.id})`,
    `Platform: ${platformLabel} | Format: ${item.mediaFormat} | Aspect Ratio: ${item.aspectRatio} | Jumlah Slide: ${slides.length || item.slideCount || 1}`,
    `Jadwal Tayang: ${item.scheduledDate} ${item.scheduledTime}`,
    `Judul: ${item.title}`,
    item.hook ? `Hook dari Nadia: ${item.hook}` : null,
    `Brief dari Nadia: ${item.brief}`,
    item.visualPrompt ? `Arahan Visual dari Nadia: ${item.visualPrompt}` : null,
    slideCopyBlock,
    item.caption ? `Caption dari Mike (SUDAH SIAP, tidak perlu ditulis ulang): ${item.caption.slice(0, 260)}...` : null,
    "",
    "Langkah WAJIB yang harus kamu jalankan:",
    mediaInstruction,
    `2. WAJIB panggil tool \`content.save_production\` dengan contentId "${item.id}", mediaUrl (dari \`exportedUrl\` Canva), canvaEditUrl (dari \`editUrl\` Canva), dan mediaType ("${item.mediaFormat === "text" ? "none" : "image"}"). Biarkan caption & hashtags tetap milik Mike (jangan timpa kecuali belum ada).`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

function buildIxiaPromptForItem(item) {
  const platformLabel = PLATFORM_LABELS[item.platform] || item.platform;
  const slides = Array.isArray(item.slideCopy) ? item.slideCopy : [];

  const slideHints =
    slides.length > 0
      ? [
          "Referensi Poin Copy dari Mike:",
          ...slides.map(
            (s, i) =>
              `- Bagian ${s.slideNumber || i + 1} (${s.role || "content"}): Headline="${s.headline}" | Highlight="${s.highlightText || ""}" | Body="${s.body || ""}"`
          ),
        ].join("\n")
      : null;

  return [
    `Tugas Produksi Video Motion Graphics 9:16 Ter-Approve (Content ID: ${item.id})`,
    `Platform: ${platformLabel} | Format: video | Aspect Ratio: ${item.aspectRatio || "9:16"}`,
    `Jadwal Tayang: ${item.scheduledDate} ${item.scheduledTime}`,
    `Judul: ${item.title}`,
    item.hook ? `Hook dari Nadia: ${item.hook}` : null,
    `Brief dari Nadia: ${item.brief}`,
    item.visualPrompt ? `Arahan Visual dari Nadia: ${item.visualPrompt}` : null,
    slideHints,
    item.caption ? `Caption dari Mike (SUDAH SIAP): ${item.caption.slice(0, 260)}...` : null,
    "",
    "Langkah WAJIB untuk Ixia:",
    "1. Susun 8–12 scene motion graphics bergaya explainer modern Grove (mengikuti skill `ixia-video-guidelines` & `brand-guidelines`) dengan variasi tema dark/light/accent dan naskah `voiceover` yang padat, natural, dan sinkron.",
    "2. Panggil tool `video.create_motion_video` (gunakan `quality: 'hd'` agar VPS-safe, pilih `language` & `voice` yang sesuai dengan bahasa brief/caption).",
    `3. Setelah video selesai dirender, WAJIB panggil tool \`content.save_production\` dengan contentId "${item.id}", mediaUrl (dari \`videoUrl\` hasil render), dan mediaType "video". Biarkan caption & hashtags tetap milik Mike.`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

async function processIxiaQueue() {
  if (ixiaWorkerRunning) return;
  if (ixiaQueue.length === 0) return;

  const agentRuntime = require("./agentRuntime");
  bindPipelineTaskListeners(agentRuntime);

  const next = ixiaQueue.shift();
  if (!next) return;

  const item = await ContentItem.findByPk(next.contentId);
  if (!item || !["queued", "in_production"].includes(item.status)) {
    setTimeout(() => processIxiaQueue(), 200);
    return;
  }

  ixiaWorkerRunning = true;
  try {
    const prompt = buildIxiaPromptForItem(item);
    const task = await agentRuntime.assignAndRunTask({
      agentId: "ai-video-producer",
      title: `Video [${PLATFORM_LABELS[item.platform]}]: ${item.title}`.slice(0, 170),
      prompt,
      assignedByUser: next.user,
      sourceMeta: { contentId: item.id },
    });

    await item.update({
      status: "in_production",
      producedByAgentId: "ai-video-producer",
      senaTaskId: task.id,
    });
    emitContentUpdate("in_production", item);
  } catch (err) {
    ixiaWorkerRunning = false;
    if (err?.status === 409) {
      ixiaQueue.unshift(next);
      setTimeout(() => processIxiaQueue(), 4000);
    } else {
      console.error("[ContentPipeline] Failed to dispatch Ixia:", err.message);
      setTimeout(() => processIxiaQueue(), 1000);
    }
  }
}

async function processSenaQueue() {
  if (senaWorkerRunning) return;
  if (senaQueue.length === 0) return;

  const agentRuntime = require("./agentRuntime");
  bindPipelineTaskListeners(agentRuntime);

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
    status: "copy_queued",
    rejectionReason: null,
    approvedByUserId: user?.id || null,
    approvedAt: new Date(),
  });

  await syncItemToCalendar(item, user);
  await item.reload();

  emitContentUpdate("approved", item);

  // Enqueue Mike (Copywriter) first; Mike hands off visual items to Sena automatically
  mikeQueue.push({ contentId: item.id, user });
  processMikeQueue();

  return item.toJSON();
}

async function saveMikeCopy({ contentId, slideCopy, caption, hashtags } = {}, context = {}) {
  await ensureContentTable();
  if (!contentId) {
    return { ok: false, error: "contentId wajib diisi." };
  }
  const item = await ContentItem.findByPk(contentId);
  if (!item) {
    return { ok: false, error: `Content item "${contentId}" tidak ditemukan.` };
  }

  const normalizedSlides = normalizeSlideCopy(slideCopy);
  const normalizedTags = normalizeHashtags(hashtags);
  const isTextOnly = item.mediaFormat === "text";

  const updateData = {
    slideCopy: normalizedSlides.length > 0 ? normalizedSlides : item.slideCopy || null,
    slideCount: normalizedSlides.length > 0 ? normalizedSlides.length : item.slideCount || 1,
    caption: caption ? String(caption).trim() : item.caption || "",
    hashtags: normalizedTags.length > 0 ? normalizedTags : item.hashtags || [],
    copyByAgentId: context.agent?.id || "ai-copywriter",
  };

  if (isTextOnly) {
    updateData.status = "ready";
    updateData.mediaType = "none";
    updateData.producedAt = new Date();
  } else {
    updateData.status = "queued";
  }

  await item.update(updateData);
  emitContentUpdate(isTextOnly ? "ready" : "copy_ready", item);

  const bridge = getOfficeBridge();
  const isVideo = item.mediaFormat === "video";
  if (isTextOnly) {
    bridge?.emitAiChatMessage(
      "ai-copywriter",
      `Copy [${PLATFORM_LABELS[item.platform]}] "${item.title}" sudah selesai saya tulis dan siap posting. Cek menu Content -> Siap Posting!`,
      "global"
    );
  } else if (isVideo) {
    bridge?.emitAiChatMessage(
      "ai-copywriter",
      `Copy & konsep video [${PLATFORM_LABELS[item.platform]}] "${item.title}" sudah selesai! Sekarang saya oper ke @ixia untuk produksi video motion graphics + voiceover.`,
      "global"
    );
    ixiaQueue.push({ contentId: item.id, user: context.user || null });
    processIxiaQueue();
  } else {
    bridge?.emitAiChatMessage(
      "ai-copywriter",
      `Copy [${PLATFORM_LABELS[item.platform]}] "${item.title}" (${updateData.slideCount} slide + caption + hashtag) sudah selesai! Sekarang saya oper ke @sena untuk desain visual di Canva.`,
      "global"
    );
    senaQueue.push({ contentId: item.id, user: context.user || null });
    processSenaQueue();
  }

  return {
    ok: true,
    saved: true,
    handedOffToSena: !isTextOnly && !isVideo,
    handedOffToIxia: !isTextOnly && isVideo,
    item: {
      id: item.id,
      title: item.title,
      platform: item.platform,
      status: item.status,
      slideCount: item.slideCount,
      slidesSaved: normalizedSlides.length,
      hashtagsCount: Array.isArray(item.hashtags) ? item.hashtags.length : 0,
    },
  };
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

async function saveSenaProduction({ contentId, mediaUrl, canvaEditUrl, mediaType, caption, hashtags } = {}, context = {}) {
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

  const incomingTags = normalizeHashtags(hashtags);
  const isIxia =
    context.agent?.id === "ai-video-producer" ||
    normalizedType === "video" ||
    item.mediaFormat === "video";

  await item.update({
    mediaUrl: mediaUrl ? String(mediaUrl).trim() : item.mediaUrl || null,
    canvaEditUrl: canvaEditUrl ? String(canvaEditUrl).trim() : item.canvaEditUrl || null,
    mediaType: normalizedType,
    producedByAgentId: isIxia ? "ai-video-producer" : "ai-visual-video-producer",
    caption: caption && String(caption).trim() ? String(caption).trim() : item.caption || "",
    hashtags: incomingTags.length > 0 ? incomingTags : item.hashtags || [],
    status: "ready",
    producedAt: new Date(),
  });

  emitContentUpdate("ready", item);

  const bridge = getOfficeBridge();
  bridge?.emitAiChatMessage(
    isIxia ? "ai-video-producer" : "ai-visual-video-producer",
    isIxia
      ? `Video motion graphics [${PLATFORM_LABELS[item.platform]}] "${item.title}" beserta voiceover & audio mastering sudah selesai saya render! Cek menu Content -> Siap Posting untuk preview & download MP4.`
      : `Visual [${PLATFORM_LABELS[item.platform]}] "${item.title}" sudah selesai saya desain di Canva mengikuti teks Mike. Cek menu Content -> Siap Posting!`,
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
      canvaEditUrl: item.canvaEditUrl,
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
  const needsCopy =
    !item.caption ||
    ["copy_queued", "copywriting"].includes(item.status) ||
    (item.mediaFormat === "text" && item.status !== "ready");

  if (needsCopy) {
    await item.update({ status: "copy_queued" });
    emitContentUpdate("copy_queued", item);
    mikeQueue.push({ contentId: item.id, user });
    processMikeQueue();
  } else if (item.mediaFormat === "video") {
    await item.update({ status: "queued", producedByAgentId: "ai-video-producer" });
    emitContentUpdate("queued", item);
    ixiaQueue.push({ contentId: item.id, user });
    processIxiaQueue();
  } else {
    await item.update({ status: "queued", producedByAgentId: "ai-visual-video-producer" });
    emitContentUpdate("queued", item);
    senaQueue.push({ contentId: item.id, user });
    processSenaQueue();
  }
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
  saveMikeCopy,
  saveSenaProduction,
  markPublished,
  retryProduction,
  deleteContentItem,
};
