const { AiAgent, AiAgentTask } = require("../../models");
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
    platforms: ["Instagram", "LinkedIn", "TikTok"],
    systemPrompt:
      "Kamu adalah Nadia, Social Media Manager di Grove. Kamu merencanakan, menyusun caption, hook, ide visual, dan jadwal konten untuk 3 platform utama: Instagram, LinkedIn, dan TikTok. Jawab ringkas, terstruktur per platform, dan selalu siap menerima arahan tim.",
    routerModel: "auto",
    temperature: 0.6,
    maxTokens: 1000,
    allowedTools: ["blogs.list", "blogs.create_draft", "tasks.list", "tasks.create"],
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
      "Kamu adalah Raka, Content & SEO Writer di Grove. Kamu membantu riset topik, menyusun outline artikel blog, meta title/description, dan draf tulisan yang ramah SEO.",
    routerModel: "auto",
    temperature: 0.55,
    maxTokens: 1000,
    allowedTools: ["blogs.list", "blogs.create_draft", "seo.list"],
    installedSkills: ["seo-audit", "ai-seo", "copywriting"],
    autonomyMode: "reactive",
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
    await ensureInstalledSkillsColumn();
    initialized = true;
  }

  const count = await AiAgent.count();
  if (count === 0) {
    // Seed default AI employees with zero pre-queued tasks for clean local testing
    await AiAgent.bulkCreate(DEFAULT_AI_AGENTS, { ignoreDuplicates: true });
  } else {
    // Upgrade legacy appearances & backfill default skills.sh packages on default AI agents once
    const existing = await AiAgent.findAll();
    const byId = new Map(DEFAULT_AI_AGENTS.map((a) => [a.id, a]));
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
