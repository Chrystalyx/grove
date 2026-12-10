const { AiAgent, AiAgentTask } = require("../models");
const nineRouterClient = require("../services/ai/nineRouterClient");
const { TOOL_CATALOG } = require("../services/ai/toolRegistry");
const {
  listInstalledSkills,
  getSkillDetail,
  validateSkillIds,
  installSkillFromSkillsSh,
} = require("../services/ai/skillRegistry");
const {
  DESK_SEAT_COORDS,
  ensureAiAgentTablesAndDefaults,
} = require("../services/ai/defaultAiAgents");
const {
  assignAndRunTask,
  approvePendingTask,
  rejectPendingTask,
} = require("../services/ai/agentRuntime");
const { getOfficeBridge } = require("../socket/socketServer");
const { getTelegramStatus } = require("../services/channels/telegramBridge");

const VALID_AUTONOMY = new Set(["manual", "reactive", "scheduled"]);
const VALID_TOOLS = new Set(TOOL_CATALOG.map((t) => t.id));
const VALID_ACCESSORIES = new Set(["none", "cap-red", "cap-blue", "glasses"]);
const VALID_HAIR_STYLES = new Set([
  "none", "short-neat", "quiff", "spiky", "bob", "messy", "parted", "wavy-long",
  "curly", "side-swept", "bangs", "bun", "buzz", "undercut", "pigtails", "classic",
]);
const VALID_OUTFIT_STYLES = new Set([
  "hoodie", "scarf-sweater", "jacket-tee", "blazer", "cardigan", "turtleneck",
  "lab-coat", "overalls", "dress", "varsity", "vest", "jumpsuit",
]);
const VALID_FACE_EXTRAS = new Set([
  "none", "blush", "freckles", "stubble", "beard", "mustache", "mask",
]);
const VALID_GLASSES = new Set([
  "none", "round", "square", "shades", "monocle", "visor",
]);
const VALID_HATS = new Set([
  "none", "cap-red", "cap-blue", "beanie", "fedora", "beret",
  "headphones", "chef", "crown", "cat-ears", "sprout", "santa",
]);
const VALID_GLOVES = new Set(["none", "dark", "white", "accent"]);
const VALID_BAGS = new Set(["none", "backpack", "messenger", "cape"]);
const DEFAULT_APPEARANCE = {
  skinHex: 0xfde4cf,
  eyeHex: 0x3b2c35,
  hairStyle: "short-neat",
  hairHex: 0x383945,
  outfitStyle: "hoodie",
  outfitHex: 0x7b86aa,
  shirtHex: 0x7b86aa,
  faceExtra: "none",
  glasses: "round",
  hat: "none",
  gloves: "none",
  bag: "none",
  accessory: "glasses",
};

function clampFinite(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(Math.max(num, min), max);
}

function sanitizeAppearance(raw) {
  if (!raw || typeof raw !== "object") return null;
  const parseHex = (v, fb) => {
    const n = Number(v);
    return Number.isInteger(n) && n >= 0 && n <= 0xffffff ? n : fb;
  };
  const outfitHex = parseHex(raw.outfitHex ?? raw.shirtHex, DEFAULT_APPEARANCE.outfitHex);
  const accessory = VALID_ACCESSORIES.has(raw.accessory)
    ? raw.accessory
    : DEFAULT_APPEARANCE.accessory;
  return {
    skinHex: parseHex(raw.skinHex, DEFAULT_APPEARANCE.skinHex),
    eyeHex: parseHex(raw.eyeHex, DEFAULT_APPEARANCE.eyeHex),
    hairStyle: VALID_HAIR_STYLES.has(raw.hairStyle) ? raw.hairStyle : DEFAULT_APPEARANCE.hairStyle,
    hairHex: parseHex(raw.hairHex, DEFAULT_APPEARANCE.hairHex),
    outfitStyle: VALID_OUTFIT_STYLES.has(raw.outfitStyle) ? raw.outfitStyle : DEFAULT_APPEARANCE.outfitStyle,
    outfitHex,
    shirtHex: outfitHex,
    faceExtra: VALID_FACE_EXTRAS.has(raw.faceExtra) ? raw.faceExtra : "none",
    glasses: VALID_GLASSES.has(raw.glasses) ? raw.glasses : "none",
    hat: VALID_HATS.has(raw.hat) ? raw.hat : "none",
    gloves: VALID_GLOVES.has(raw.gloves) ? raw.gloves : "none",
    bag: VALID_BAGS.has(raw.bag) ? raw.bag : "none",
    accessory,
  };
}

function slugifyUsername(raw = "") {
  const base = String(raw)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "")
    .slice(0, 32);
  return base || `agent${Date.now().toString(36).slice(-4)}`;
}

async function syncLiveOfficeAgents() {
  const all = await AiAgent.findAll({ order: [["createdAt", "ASC"]] });
  getOfficeBridge()?.syncAiAgents(all);
  return all;
}

const getRouterStatus = async (_req, res, next) => {
  try {
    const status = await nineRouterClient.checkHealth();
    res.json({
      success: true,
      data: {
        ...status,
        telegram: getTelegramStatus(),
      },
    });
  } catch (err) {
    next(err);
  }
};

const listTools = async (_req, res) => {
  res.json({
    success: true,
    data: {
      tools: TOOL_CATALOG,
      skills: listInstalledSkills(),
      desks: Object.keys(DESK_SEAT_COORDS),
    },
  });
};

const listSkills = async (req, res) => {
  const refresh = req.query?.refresh === "1" || req.query?.refresh === "true";
  res.json({
    success: true,
    data: listInstalledSkills({ refresh }),
  });
};

const getSkill = async (req, res) => {
  const detail = getSkillDetail(req.params.skillId);
  if (!detail) {
    return res.status(404).json({
      success: false,
      message: `Skill "${req.params.skillId}" tidak ditemukan.`,
    });
  }
  return res.json({ success: true, data: detail });
};

const installSkill = async (req, res, next) => {
  try {
    const { packageSlug } = req.body || {};
    const detail = await installSkillFromSkillsSh(packageSlug);
    return res.status(201).json({
      success: true,
      data: detail,
      catalog: listInstalledSkills(),
    });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    return next(err);
  }
};

const listAgents = async (_req, res, next) => {
  try {
    const agents = await ensureAiAgentTablesAndDefaults();
    getOfficeBridge()?.syncAiAgents(agents);
    res.json({ success: true, data: agents });
  } catch (err) {
    next(err);
  }
};

const createAgent = async (req, res, next) => {
  try {
    await ensureAiAgentTablesAndDefaults();
    const body = req.body || {};
    const name = String(body.name || "").trim().slice(0, 80);
    const roleTitle = String(body.roleTitle || "").trim().slice(0, 100);
    const systemPrompt = String(body.systemPrompt || "").trim();

    if (!name || !roleTitle || !systemPrompt) {
      return res.status(400).json({
        success: false,
        message: "Nama, peran (roleTitle), dan systemPrompt wajib diisi.",
      });
    }

    let username = slugifyUsername(body.username || name);
    const exists = await AiAgent.findOne({ where: { username } });
    if (exists) {
      username = `${username}_${Date.now().toString(36).slice(-3)}`;
    }

    const allowedTools = Array.isArray(body.allowedTools)
      ? body.allowedTools.filter((id) => VALID_TOOLS.has(id))
      : [];
    const installedSkills = validateSkillIds(body.installedSkills);
    const platforms = Array.isArray(body.platforms)
      ? body.platforms.map((p) => String(p).trim()).filter(Boolean).slice(0, 8)
      : [];
    const homeDeskId =
      body.homeDeskId && DESK_SEAT_COORDS[body.homeDeskId] ? body.homeDeskId : null;

    const created = await AiAgent.create({
      name,
      username,
      roleTitle,
      department: String(body.department || "General").trim().slice(0, 60) || "General",
      platforms,
      systemPrompt,
      routerModel: String(body.routerModel || "auto").trim().slice(0, 120) || "auto",
      temperature: clampFinite(body.temperature, 0, 1.5, 0.4),
      maxTokens: Math.round(clampFinite(body.maxTokens, 128, 4096, 900)),
      allowedTools,
      installedSkills,
      autonomyMode: VALID_AUTONOMY.has(body.autonomyMode) ? body.autonomyMode : "reactive",
      homeDeskId,
      appearance: sanitizeAppearance(body.appearance) || DEFAULT_APPEARANCE,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    await syncLiveOfficeAgents();
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
};

const updateAgent = async (req, res, next) => {
  try {
    const agent = await AiAgent.findByPk(req.params.id);
    if (!agent) {
      return res.status(404).json({ success: false, message: "AI Agent tidak ditemukan." });
    }

    const body = req.body || {};
    const patch = {};

    if (typeof body.name === "string" && body.name.trim()) {
      patch.name = body.name.trim().slice(0, 80);
    }
    if (typeof body.roleTitle === "string" && body.roleTitle.trim()) {
      patch.roleTitle = body.roleTitle.trim().slice(0, 100);
    }
    if (typeof body.department === "string" && body.department.trim()) {
      patch.department = body.department.trim().slice(0, 60);
    }
    if (Array.isArray(body.platforms)) {
      patch.platforms = body.platforms
        .map((p) => String(p).trim())
        .filter(Boolean)
        .slice(0, 8);
    }
    if (typeof body.systemPrompt === "string" && body.systemPrompt.trim()) {
      patch.systemPrompt = body.systemPrompt.trim();
    }
    if (typeof body.routerModel === "string" && body.routerModel.trim()) {
      patch.routerModel = body.routerModel.trim().slice(0, 120);
    }
    if (body.temperature !== undefined) {
      patch.temperature = clampFinite(body.temperature, 0, 1.5, agent.temperature ?? 0.4);
    }
    if (body.maxTokens !== undefined) {
      patch.maxTokens = Math.round(clampFinite(body.maxTokens, 128, 4096, agent.maxTokens ?? 900));
    }
    if (Array.isArray(body.allowedTools)) {
      patch.allowedTools = body.allowedTools.filter((id) => VALID_TOOLS.has(id));
    }
    if (Array.isArray(body.installedSkills)) {
      patch.installedSkills = validateSkillIds(body.installedSkills);
    }
    if (VALID_AUTONOMY.has(body.autonomyMode)) {
      patch.autonomyMode = body.autonomyMode;
    }
    if (body.homeDeskId !== undefined) {
      patch.homeDeskId =
        body.homeDeskId && DESK_SEAT_COORDS[body.homeDeskId] ? body.homeDeskId : null;
    }
    if (body.appearance && typeof body.appearance === "object") {
      patch.appearance = sanitizeAppearance(body.appearance);
    }
    if (body.isActive !== undefined) {
      patch.isActive = Boolean(body.isActive);
    }

    await agent.update(patch);
    await syncLiveOfficeAgents();
    return res.json({ success: true, data: agent });
  } catch (err) {
    return next(err);
  }
};

const deleteAgent = async (req, res, next) => {
  try {
    const agent = await AiAgent.findByPk(req.params.id);
    if (!agent) {
      return res.status(404).json({ success: false, message: "AI Agent tidak ditemukan." });
    }
    await agent.destroy();
    await syncLiveOfficeAgents();
    return res.json({ success: true, message: "AI Agent dihapus." });
  } catch (err) {
    return next(err);
  }
};

const listAgentTasks = async (req, res, next) => {
  try {
    const tasks = await AiAgentTask.findAll({
      where: { agentId: req.params.id },
      order: [["createdAt", "DESC"]],
      limit: 25,
    });
    return res.json({ success: true, data: tasks });
  } catch (err) {
    return next(err);
  }
};

const createAgentTask = async (req, res, next) => {
  try {
    const { title, prompt } = req.body || {};
    const task = await assignAndRunTask({
      agentId: req.params.id,
      title,
      prompt,
      assignedByUser: req.user,
    });
    return res.status(201).json({ success: true, data: task });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    return next(err);
  }
};

const approveTask = async (req, res, next) => {
  try {
    const task = await approvePendingTask(req.params.taskId);
    return res.json({ success: true, data: task });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    return next(err);
  }
};

const rejectTask = async (req, res, next) => {
  try {
    const task = await rejectPendingTask(req.params.taskId);
    return res.json({ success: true, data: task });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    return next(err);
  }
};

module.exports = {
  getRouterStatus,
  listTools,
  listSkills,
  getSkill,
  installSkill,
  listAgents,
  createAgent,
  updateAgent,
  deleteAgent,
  listAgentTasks,
  createAgentTask,
  approveTask,
  rejectTask,
};
