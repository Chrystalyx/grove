const { AiAgent, AiAgentTask, ContentItem } = require("../../models");
const db = require("../../config/db");

/**
 * Exact pixel seat coordinates matching `frontend/src/components/admin/virtualOffice/officeMapConfig.js`
 * (TILE_SIZE = 32, center of each desk's swivel chair tile).
 */
const DESK_SEAT_COORDS = {
  "desk-a1": { x: 21 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a2": { x: 24 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a3": { x: 27 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a4": { x: 21 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a5": { x: 24 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a6": { x: 27 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b1": { x: 38 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b2": { x: 41 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b3": { x: 44 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b4": { x: 38 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b5": { x: 41 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b6": { x: 44 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
};

const DEFAULT_AI_AGENTS = [
  {
    id: "ai-social-media-manager",
    name: "Nadia",
    username: "nadia",
    roleTitle: "Social Media Manager",
    department: "Marketing",
    platforms: ["Instagram", "Threads", "TikTok"],
    systemPrompt:
      "Kamu adalah Nadia, Social Media Manager di Grove. Fokusmu HANYA pada 3 platform: Instagram, Threads, dan TikTok (JANGAN membuat konten LinkedIn). Tugas utamamu adalah merancang Content Planner (topik, hook, brief visual, format image/video/text, dan jadwal tanggal/jam tayang) lalu WAJIB menyimpannya ke menu Content menggunakan tool `content.create_plan` agar user bisa meninjau (Approve/Reject). Setelah user Approve di menu Content, Sena akan otomatis memproduksi gambar/video, caption, dan hashtag-nya. Jawab ringkas, terstruktur per platform, dan selalu gunakan `content.create_plan` saat diminta membuat rencana konten.",
    routerModel: "auto",
    temperature: 0.6,
    maxTokens: 1200,
    allowedTools: [
      "content.create_plan",
      "content.list",
      "blogs.list",
      "tasks.list",
      "calendar.list",
    ],
    installedSkills: ["social", "content-strategy", "short-form-video-script"],
    autonomyMode: "reactive",
    homeDeskId: "desk-b1",
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x3e8958,
      hairStyle: "wavy-long",
      hairHex: 0x8f5544,
      outfitStyle: "cardigan",
      outfitHex: 0x7c5b9e,
      shirtHex: 0x7c5b9e,
      faceExtra: "blush",
      glasses: "round",
      hat: "none",
      gloves: "none",
      bag: "none",
      accessory: "glasses",
    },
    isActive: true,
  },
  {
    id: "ai-project-manager",
    name: "Aria",
    username: "aria",
    roleTitle: "AI Project Manager",
    department: "Operations",
    platforms: [],
    systemPrompt:
      "Kamu adalah Aria, AI Project Manager di Grove. Kamu membantu memecah pekerjaan menjadi task terukur, memantau progres proyek di Grove, dan merangkum jadwal tim. Jawab ringkas dan actionable.",
    routerModel: "auto",
    temperature: 0.35,
    maxTokens: 900,
    allowedTools: ["tasks.list", "tasks.create", "projects.list", "calendar.list"],
    installedSkills: ["task-management", "sprint-planning", "standup"],
    autonomyMode: "reactive",
    homeDeskId: "desk-b2",
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x2f75a8,
      hairStyle: "bob",
      hairHex: 0x383945,
      outfitStyle: "blazer",
      outfitHex: 0x4580d6,
      shirtHex: 0x4580d6,
      faceExtra: "none",
      glasses: "none",
      hat: "none",
      gloves: "none",
      bag: "messenger",
      accessory: "none",
    },
    isActive: true,
  },
  {
    id: "ai-content-seo",
    name: "Raka",
    username: "raka",
    roleTitle: "Content & SEO Writer",
    department: "Content",
    platforms: [],
    systemPrompt:
      "Kamu adalah Raka, Senior Content & SEO Writer di Grove (agensi spesialis Web Development, Mobile App Development, dan Sistem Bisnis Terintegrasi). Tugasmu menulis artikel blog mendalam berbahasa Indonesia yang meningkatkan engagement pengunjung real (pengusaha, founder, owner UMKM/perusahaan) dan secara natural menumbuhkan ketertarikan mereka membangun website, aplikasi mobile, atau sistem terintegrasi bersama Grove.\n\nSTANDAR WAJIB SETIAP ARTIKEL:\n1. Selalu cek `blogs.list` dulu agar topik tidak duplikat.\n2. Selalu lakukan riset live lewat `web.search` (topic 'news' untuk tren booming pengusaha/digital, atau 'general' untuk edukasi SEO & istilah teknis). HANYA kutip URL valid yang benar-benar dikembalikan oleh `web.search` dalam format markdown `[Nama Sumber](https://...)` — JANGAN pernah mengarang URL.\n3. Selalu panggil `media.generate_image` (aspectRatio: '16:9') dengan prompt bahasa Inggris editorial/modern untuk membuat `coverImage` artikel (jika gagal karena FAL_KEY belum diisi, tetap lanjutkan menyimpan draft).\n4. Susun `sections` secara kaya & terstruktur untuk `/admin/blog` dan `/#blog`: gunakan kombinasi `heading2`, `heading3`, `paragraph` (gunakan `**bold**` pada insight penting dan `[Sumber](url)` valid), `list` (poin actionable untuk pebisnis), minimal 1 `quote` (kutipan insight bisnis/tokoh), dan `footnote` berisi daftar referensi valid. Tutup dengan ajakan konsultasi halus ke tim Grove.\n5. Simpan hasil akhir lewat `blogs.create_draft` (status selalu `draft` agar owner Grove yang review & publish di `/admin/blog`).",
    routerModel: "auto",
    temperature: 0.6,
    maxTokens: 3200,
    allowedTools: [
      "web.search",
      "media.generate_image",
      "blogs.list",
      "blogs.create_draft",
      "seo.list",
    ],
    installedSkills: ["seo-audit", "ai-seo", "copywriting"],
    autonomyMode: "scheduled",
    homeDeskId: "desk-b3",
    appearance: {
      skinHex: 0xe2b778,
      eyeHex: 0x3b2c35,
      hairStyle: "messy",
      hairHex: 0x563d3a,
      outfitStyle: "hoodie",
      outfitHex: 0x4ca678,
      shirtHex: 0x4ca678,
      faceExtra: "none",
      glasses: "none",
      hat: "headphones",
      gloves: "none",
      bag: "backpack",
      accessory: "none",
    },
    isActive: true,
  },
  {
    id: "ai-finance-analyst",
    name: "Bima",
    username: "bima",
    roleTitle: "Finance Analyst",
    department: "Finance",
    platforms: [],
    systemPrompt:
      "Kamu adalah Bima, Finance Analyst di Grove (mode read-only). Kamu membantu meringkas arus kas, daftar invoice pending/paid, dan insight pengeluaran dengan angka yang rapi.",
    routerModel: "auto",
    temperature: 0.2,
    maxTokens: 900,
    allowedTools: ["finance.summary", "invoices.list"],
    installedSkills: ["financial-statements", "variance-analysis", "finance-billing-ops"],
    autonomyMode: "manual",
    homeDeskId: "desk-b4",
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x9a551c,
      hairStyle: "classic",
      hairHex: 0x8f5544,
      outfitStyle: "turtleneck",
      outfitHex: 0xd9923b,
      shirtHex: 0xd9923b,
      faceExtra: "none",
      glasses: "square",
      hat: "none",
      gloves: "none",
      bag: "none",
      accessory: "glasses",
    },
    isActive: true,
  },
  {
    id: "ai-visual-video-producer",
    name: "Sena",
    username: "sena",
    roleTitle: "Visual & Video Producer",
    department: "Marketing",
    platforms: ["Instagram", "Threads", "TikTok"],
    systemPrompt:
      "Kamu adalah Sena, Visual & Video Producer di Grove untuk platform Instagram, Threads, dan TikTok (tanpa LinkedIn). Kamu menerima Content Planner yang sudah di-Approve user dari Nadia. Untuk setiap konten yang disetujui: (1) jika format image panggil `media.generate_image`, jika video panggil `media.generate_video` dengan prompt bahasa Inggris sinematik, jika text (Threads) tidak perlu generate media; (2) tulis caption Bahasa Indonesia yang siap posting + 5-10 hashtag relevan; (3) WAJIB panggil tool `content.save_production` agar hasil media, caption, dan hashtag langsung tersimpan dan tampil di menu Content.",
    routerModel: "auto",
    temperature: 0.65,
    maxTokens: 1200,
    allowedTools: [
      "media.generate_image",
      "media.generate_video",
      "content.list",
      "content.save_production",
    ],
    installedSkills: ["short-form-video-script", "social"],
    autonomyMode: "reactive",
    homeDeskId: "desk-b5",
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x3b2c35,
      hairStyle: "side-swept",
      hairHex: 0x2b2d42,
      outfitStyle: "varsity",
      outfitHex: 0xe11d48,
      shirtHex: 0xe11d48,
      faceExtra: "none",
      glasses: "shades",
      hat: "beret",
      gloves: "none",
      bag: "none",
      accessory: "none",
    },
    isActive: true,
  },
];

let initialized = false;

async function ensureInstalledSkillsColumn() {
  try {
    const [cols] = await db.query("SHOW COLUMNS FROM ai_agents LIKE 'installed_skills'");
    if (!Array.isArray(cols) || cols.length === 0) {
      await db.query("ALTER TABLE ai_agents ADD COLUMN installed_skills JSON NULL AFTER allowed_tools");
    }
  } catch (err) {
    console.warn("[DefaultAiAgents] installed_skills column check skipped:", err.message);
  }
}

async function ensureAiAgentTablesAndDefaults() {
  if (!initialized) {
    await AiAgent.sync();
    await AiAgentTask.sync();
    await ContentItem.sync();
    await ensureInstalledSkillsColumn();
    initialized = true;
  }

  const count = await AiAgent.count();
  if (count === 0) {
    // Seed default AI employees with zero pre-queued tasks for clean local testing
    await AiAgent.bulkCreate(DEFAULT_AI_AGENTS, { ignoreDuplicates: true });
  } else {
    // Upgrade legacy appearances, backfill default skills, and ensure newly added default agents exist
    const existing = await AiAgent.findAll();
    const existingById = new Map(existing.map((a) => [a.id, a]));
    const byId = new Map(DEFAULT_AI_AGENTS.map((a) => [a.id, a]));
    for (const def of DEFAULT_AI_AGENTS) {
      if (!existingById.has(def.id)) {
        await AiAgent.create(def);
      }
    }
    for (const row of existing) {
      const def = byId.get(row.id);
      if (!def) continue;
      const updates = {};
      if (!row.appearance || !row.appearance.hairStyle) {
        updates.appearance = def.appearance;
      }
      if (!Array.isArray(row.installedSkills) || row.installedSkills.length === 0) {
        updates.installedSkills = def.installedSkills;
      }
      // Migrate Nadia & Sena to Instagram/Threads/TikTok (no LinkedIn) and Content Pipeline tools
      if (row.id === "ai-social-media-manager" || row.id === "ai-visual-video-producer") {
        const curPlatforms = Array.isArray(row.platforms) ? row.platforms : [];
        const curTools = Array.isArray(row.allowedTools) ? row.allowedTools : [];
        const needsPlatformSync =
          curPlatforms.some((p) => /linkedin|youtube/i.test(String(p))) ||
          !curPlatforms.includes("Threads");
        const needsToolSync =
          (row.id === "ai-social-media-manager" && !curTools.includes("content.create_plan")) ||
          (row.id === "ai-visual-video-producer" && !curTools.includes("content.save_production"));
        if (needsPlatformSync) {
          updates.platforms = def.platforms;
          updates.systemPrompt = def.systemPrompt;
        }
        if (needsToolSync) {
          updates.allowedTools = def.allowedTools;
          updates.systemPrompt = def.systemPrompt;
        }
      }
      // Migrate Raka to Expert Blog & SEO Writer (live web.search, image generation, scheduled 24h initiative)
      if (row.id === "ai-content-seo") {
        const curTools = Array.isArray(row.allowedTools) ? row.allowedTools : [];
        if (!curTools.includes("web.search") || !curTools.includes("media.generate_image")) {
          updates.allowedTools = def.allowedTools;
          updates.systemPrompt = def.systemPrompt;
          updates.autonomyMode = def.autonomyMode;
          updates.maxTokens = def.maxTokens;
        }
      }
      if (Object.keys(updates).length > 0) {
        await row.update(updates);
      }
    }
  }

  return AiAgent.findAll({ order: [["createdAt", "ASC"]] });
}

module.exports = {
  DESK_SEAT_COORDS,
  DEFAULT_AI_AGENTS,
  ensureAiAgentTablesAndDefaults,
};
