const { Server } = require("socket.io");
const { tokenHelper } = require("../helpers");
const { User } = require("../models");
const {
  DESK_SEAT_COORDS,
  ensureAiAgentTablesAndDefaults,
} = require("../services/ai/defaultAiAgents");

let activeOfficeBridge = null;
let chatMentionHandler = null;
let summonAiHandler = null;

function getOfficeBridge() {
  return activeOfficeBridge;
}

function setChatMentionHandler(handler) {
  chatMentionHandler = typeof handler === "function" ? handler : null;
}

function setSummonAiHandler(handler) {
  summonAiHandler = typeof handler === "function" ? handler : null;
}

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const ALLOWED_ORIGINS = [
  FRONTEND_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

const MAP_BOUNDS = {
  minX: 32,
  maxX: 2016,
  minY: 32,
  maxY: 1184,
};

const DEFAULT_SPAWN = {
  x: 1056,
  y: 592,
  zone: "Main Hall",
};

const VALID_STATUSES = new Set([
  "available",
  "focus",
  "meeting",
  "away",
  "thinking",
  "working",
  "waiting_approval",
]);
const VALID_DIRECTIONS = new Set(["down", "up", "left", "right"]);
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
const VALID_DESK_ITEMS = new Set(["none", "mug", "cactus", "notebooks"]);
const VALID_MONITORS = new Set(["default", "dual", "emerald"]);
const MAX_CHAT_HISTORY = 50;
const MAX_WHITEBOARD_STROKES = 250;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function sanitizeText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function sanitizeHexInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0 || num > 0xffffff) return null;
  return num;
}

function sanitizeAppearance(payload) {
  if (!payload || typeof payload !== "object") return null;
  const skinHex = sanitizeHexInt(payload.skinHex);
  const hairHex = sanitizeHexInt(payload.hairHex);
  const outfitHex = sanitizeHexInt(payload.outfitHex ?? payload.shirtHex);

  if (skinHex === null || hairHex === null || outfitHex === null) return null;

  const eyeHex = sanitizeHexInt(payload.eyeHex) ?? 0x3b2c35;
  const accessory = VALID_ACCESSORIES.has(payload.accessory)
    ? payload.accessory
    : "none";

  let hat = VALID_HATS.has(payload.hat) ? payload.hat : "none";
  let glasses = VALID_GLASSES.has(payload.glasses) ? payload.glasses : "none";
  if (!payload.hat && !payload.glasses) {
    if (accessory === "cap-red" || accessory === "cap-blue") hat = accessory;
    else if (accessory === "glasses") glasses = "square";
  }

  return {
    skinHex,
    eyeHex,
    hairStyle: VALID_HAIR_STYLES.has(payload.hairStyle) ? payload.hairStyle : "short-neat",
    hairHex,
    outfitStyle: VALID_OUTFIT_STYLES.has(payload.outfitStyle) ? payload.outfitStyle : "hoodie",
    outfitHex,
    shirtHex: outfitHex,
    faceExtra: VALID_FACE_EXTRAS.has(payload.faceExtra) ? payload.faceExtra : "none",
    glasses,
    hat,
    gloves: VALID_GLOVES.has(payload.gloves) ? payload.gloves : "none",
    bag: VALID_BAGS.has(payload.bag) ? payload.bag : "none",
    accessory,
  };
}

function sanitizeDeskDecor(payload) {
  if (!payload || typeof payload !== "object") return null;
  return {
    deskItem: VALID_DESK_ITEMS.has(payload.deskItem) ? payload.deskItem : "none",
    monitor: VALID_MONITORS.has(payload.monitor) ? payload.monitor : "default",
  };
}

function serializeUserState(state) {
  return {
    id: state.id,
    actorType: state.actorType || "human",
    aiAgentId: state.aiAgentId || null,
    username: state.username,
    name: state.name,
    role: state.role,
    department: state.department || null,
    platforms: Array.isArray(state.platforms) ? state.platforms : [],
    installedSkills: Array.isArray(state.installedSkills) ? state.installedSkills : [],
    routerModel: state.routerModel || null,
    homeDeskId: state.homeDeskId || null,
    autonomyMode: state.autonomyMode || null,
    avatar: state.avatar,
    x: state.x,
    y: state.y,
    direction: state.direction,
    isMoving: state.isMoving,
    isSitting: state.isSitting,
    zone: state.zone,
    status: state.status,
    statusNote: state.statusNote,
    appearance: state.appearance || null,
    updatedAt: state.updatedAt,
  };
}

function createSpawnPoint() {
  const jitterX = Math.round((Math.random() - 0.5) * 64);
  const jitterY = Math.round((Math.random() - 0.5) * 64);
  return {
    x: clamp(DEFAULT_SPAWN.x + jitterX, MAP_BOUNDS.minX, MAP_BOUNDS.maxX),
    y: clamp(DEFAULT_SPAWN.y + jitterY, MAP_BOUNDS.minY, MAP_BOUNDS.maxY),
    zone: DEFAULT_SPAWN.zone,
  };
}

/**
 * Initializes the Socket.io server and attaches the authenticated `/virtual-office` namespace.
 * Keeps real-time presence, desk claims, recent chat, and shared whiteboard strokes in-memory.
 */
function initSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          ALLOWED_ORIGINS.includes(origin) ||
          process.env.NODE_ENV === "development" ||
          !process.env.NODE_ENV
        ) {
          return callback(null, true);
        }
        return callback(new Error("CORS policy violation: Origin not allowed"), false);
      },
      credentials: true,
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  const officeNsp = io.of("/virtual-office");
  const activeUsers = new Map();
  const deskClaims = new Map(); // deskId -> { deskId, userId, name, username }
  const recentMessages = [];
  const whiteboardStrokes = [];

  const serializeDesks = () => Object.fromEntries(deskClaims.entries());

  const syncAiAgents = (agentRecords = []) => {
    const incomingIds = new Set();

    for (const raw of agentRecords) {
      const agent = typeof raw?.toJSON === "function" ? raw.toJSON() : raw;
      if (!agent || !agent.id || !agent.isActive) continue;

      const actorId = `ai:${agent.id}`;
      incomingIds.add(actorId);

      const deskPos =
        (agent.homeDeskId && DESK_SEAT_COORDS[agent.homeDeskId]) ||
        { ...DEFAULT_SPAWN, faceDir: "down" };

      const existing = activeUsers.get(actorId);
      const nextAppearance = sanitizeAppearance(agent.appearance) || {
        skinHex: 0xfde6d2,
        hairHex: 0x27272a,
        shirtHex: 0x6366f1,
        accessory: "glasses",
      };

      if (!existing) {
        const aiActor = {
          id: actorId,
          actorType: "ai",
          aiAgentId: agent.id,
          username: agent.username,
          name: agent.name,
          role: agent.roleTitle || "AI Employee",
          department: agent.department || "General",
          platforms: Array.isArray(agent.platforms) ? agent.platforms : [],
          installedSkills: Array.isArray(agent.installedSkills) ? agent.installedSkills : [],
          routerModel: agent.routerModel || "auto",
          homeDeskId: agent.homeDeskId || null,
          autonomyMode: agent.autonomyMode || "reactive",
          avatar: null,
          x: deskPos.x,
          y: deskPos.y,
          direction: deskPos.faceDir || "up",
          isMoving: false,
          isSitting: Boolean(agent.homeDeskId && DESK_SEAT_COORDS[agent.homeDeskId]),
          zone: deskPos.zone || "Main Hall",
          status: "available",
          statusNote: "",
          appearance: nextAppearance,
          socketIds: new Set(),
          updatedAt: Date.now(),
        };
        activeUsers.set(actorId, aiActor);
        officeNsp.emit("office:user_joined", serializeUserState(aiActor));
      } else {
        const deskChanged = existing.homeDeskId !== (agent.homeDeskId || null);
        existing.username = agent.username;
        existing.name = agent.name;
        existing.role = agent.roleTitle || "AI Employee";
        existing.department = agent.department || "General";
        existing.platforms = Array.isArray(agent.platforms) ? agent.platforms : [];
        existing.installedSkills = Array.isArray(agent.installedSkills) ? agent.installedSkills : [];
        existing.routerModel = agent.routerModel || "auto";
        existing.homeDeskId = agent.homeDeskId || null;
        existing.autonomyMode = agent.autonomyMode || "reactive";
        existing.appearance = nextAppearance;
        existing.updatedAt = Date.now();

        if (deskChanged) {
          existing.x = deskPos.x;
          existing.y = deskPos.y;
          existing.direction = deskPos.faceDir || "up";
          existing.isSitting = Boolean(agent.homeDeskId && DESK_SEAT_COORDS[agent.homeDeskId]);
          existing.zone = deskPos.zone || "Main Hall";
          officeNsp.emit("office:user_moved", {
            id: existing.id,
            x: existing.x,
            y: existing.y,
            direction: existing.direction,
            isMoving: false,
            isSitting: existing.isSitting,
            zone: existing.zone,
            updatedAt: existing.updatedAt,
          });
        }
        officeNsp.emit("office:user_joined", serializeUserState(existing));
        officeNsp.emit("office:user_customized", {
          id: existing.id,
          appearance: existing.appearance,
          updatedAt: existing.updatedAt,
        });
      }

      // Sync AI home desk claim
      for (const [dId, claim] of deskClaims.entries()) {
        if (claim.userId === actorId && dId !== agent.homeDeskId) {
          deskClaims.delete(dId);
        }
      }
      if (agent.homeDeskId && DESK_SEAT_COORDS[agent.homeDeskId]) {
        const currentOwner = deskClaims.get(agent.homeDeskId);
        if (!currentOwner || currentOwner.userId === actorId) {
          deskClaims.set(agent.homeDeskId, {
            deskId: agent.homeDeskId,
            userId: actorId,
            name: `${agent.name} (AI)`,
            username: agent.username,
            isAi: true,
            decor: currentOwner?.decor || { deskItem: "mug", monitor: "dual" },
          });
        }
      }
    }

    // Remove inactive or deleted AI actors
    for (const [id, actor] of activeUsers.entries()) {
      if (actor.actorType === "ai" && !incomingIds.has(id)) {
        activeUsers.delete(id);
        for (const [dId, claim] of deskClaims.entries()) {
          if (claim.userId === id) {
            deskClaims.delete(dId);
          }
        }
        officeNsp.emit("office:user_left", { id });
      }
    }

    officeNsp.emit("office:desks_updated", serializeDesks());
  };

  const setAiAgentState = (aiAgentId, patch = {}) => {
    const actorId = aiAgentId.startsWith("ai:") ? aiAgentId : `ai:${aiAgentId}`;
    const actor = activeUsers.get(actorId);
    if (!actor) return null;

    let moved = false;
    if (Number.isFinite(Number(patch.x))) {
      actor.x = Math.round(clamp(Number(patch.x), MAP_BOUNDS.minX, MAP_BOUNDS.maxX));
      moved = true;
    }
    if (Number.isFinite(Number(patch.y))) {
      actor.y = Math.round(clamp(Number(patch.y), MAP_BOUNDS.minY, MAP_BOUNDS.maxY));
      moved = true;
    }
    if (VALID_DIRECTIONS.has(patch.direction)) {
      actor.direction = patch.direction;
      moved = true;
    }
    if (typeof patch.isMoving === "boolean") {
      actor.isMoving = patch.isMoving;
      moved = true;
    }
    if (typeof patch.isSitting === "boolean") {
      actor.isSitting = patch.isSitting;
      moved = true;
    }
    if (typeof patch.zone === "string" && patch.zone.trim()) {
      actor.zone = sanitizeText(patch.zone, 50);
      moved = true;
    }

    let statusChanged = false;
    if (VALID_STATUSES.has(patch.status)) {
      actor.status = patch.status;
      statusChanged = true;
    }
    if (typeof patch.statusNote === "string") {
      actor.statusNote = sanitizeText(patch.statusNote, 90);
      statusChanged = true;
    }

    actor.updatedAt = Date.now();

    if (moved) {
      const moveSpeed = Number(patch.moveSpeed);
      officeNsp.emit("office:user_moved", {
        id: actor.id,
        x: actor.x,
        y: actor.y,
        direction: actor.direction,
        isMoving: actor.isMoving,
        isSitting: actor.isSitting,
        zone: actor.zone,
        ...(Number.isFinite(moveSpeed) ? { moveSpeed: clamp(moveSpeed, 60, 320) } : {}),
        updatedAt: actor.updatedAt,
      });
    }

    if (statusChanged) {
      officeNsp.emit("office:user_status", {
        id: actor.id,
        status: actor.status,
        statusNote: actor.statusNote,
        updatedAt: actor.updatedAt,
      });
    }

    return actor;
  };

  const emitAiChatMessage = (aiAgentId, content, scope = "global", zone = null) => {
    const actorId = aiAgentId.startsWith("ai:") ? aiAgentId : `ai:${aiAgentId}`;
    const actor = activeUsers.get(actorId);
    const cleaned = sanitizeText(content, 1200);
    if (!actor || !cleaned) return null;

    const message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      scope: scope === "zone" ? "zone" : "global",
      zone: scope === "zone" ? zone || actor.zone : null,
      content: cleaned,
      sender: {
        id: actor.id,
        actorType: "ai",
        username: actor.username,
        name: actor.name,
        role: actor.role,
        avatar: null,
      },
      createdAt: new Date().toISOString(),
    };

    recentMessages.push(message);
    if (recentMessages.length > MAX_CHAT_HISTORY) {
      recentMessages.shift();
    }

    officeNsp.emit("office:chat_message", message);
    return message;
  };

  const emitAiEmote = (aiAgentId, emoji) => {
    const actorId = aiAgentId.startsWith("ai:") ? aiAgentId : `ai:${aiAgentId}`;
    if (!activeUsers.has(actorId)) return;
    officeNsp.emit("office:user_emote", {
      userId: actorId,
      emoji: sanitizeText(emoji, 8),
      timestamp: Date.now(),
    });
  };

  const emitAiTaskUpdate = (task) => {
    const serialized = typeof task?.toJSON === "function" ? task.toJSON() : task;
    officeNsp.emit("office:ai_task_updated", serialized);
  };

  const emitContentUpdate = (payload) => {
    officeNsp.emit("office:content_updated", payload);
  };

  const getAiActor = (aiAgentId) => {
    const actorId = aiAgentId.startsWith("ai:") ? aiAgentId : `ai:${aiAgentId}`;
    return activeUsers.get(actorId) || null;
  };

  officeNsp.use(async (socket, next) => {
    try {
      const rawToken =
        socket.handshake.auth?.token || socket.handshake.headers?.authorization;
      const token = tokenHelper["extract-BearerToken"](rawToken);

      if (!token) {
        return next(new Error("Authentication error: authorization token required"));
      }

      const decoded = tokenHelper["verify-AccessToken"](token);
      if (!decoded || !decoded.id) {
        return next(new Error("Authentication error: invalid or expired token"));
      }

      const user = await User.findByPk(decoded.id, {
        attributes: ["id", "username", "name", "email", "avatar", "role", "status"],
      });

      if (!user) {
        return next(new Error("Authentication error: user account not found"));
      }

      if (user.status !== "active") {
        return next(new Error(`Authentication error: account is ${user.status}`));
      }

      socket.data.user = {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      };
      next();
    } catch {
      next(new Error("Authentication error: failed to verify session"));
    }
  });

  officeNsp.on("connection", (socket) => {
    const authUser = socket.data.user;
    let presence = activeUsers.get(authUser.id);
    const isNewArrival = !presence;

    if (!presence) {
      const spawn = createSpawnPoint();
      presence = {
        ...authUser,
        x: spawn.x,
        y: spawn.y,
        direction: "down",
        isMoving: false,
        isSitting: false,
        zone: spawn.zone,
        status: "available",
        statusNote: "",
        appearance: null,
        socketIds: new Set([socket.id]),
        updatedAt: Date.now(),
      };
      activeUsers.set(authUser.id, presence);
    } else {
      presence.socketIds.add(socket.id);
      presence.name = authUser.name;
      presence.avatar = authUser.avatar;
      presence.role = authUser.role;
    }

    const visibleMessages = recentMessages.filter(
      (msg) => msg.scope === "global" || msg.zone === presence.zone
    );

    socket.emit("office:state", {
      selfId: authUser.id,
      users: Array.from(activeUsers.values()).map(serializeUserState),
      messages: visibleMessages,
      desks: serializeDesks(),
      whiteboardStrokes,
    });

    if (isNewArrival) {
      socket.broadcast.emit("office:user_joined", serializeUserState(presence));
    }

    socket.on("office:move", (payload = {}) => {
      const current = activeUsers.get(authUser.id);
      if (!current) return;

      const nextX = Number(payload.x);
      const nextY = Number(payload.y);
      if (!Number.isFinite(nextX) || !Number.isFinite(nextY)) return;

      current.x = Math.round(clamp(nextX, MAP_BOUNDS.minX, MAP_BOUNDS.maxX));
      current.y = Math.round(clamp(nextY, MAP_BOUNDS.minY, MAP_BOUNDS.maxY));

      if (VALID_DIRECTIONS.has(payload.direction)) {
        current.direction = payload.direction;
      }
      current.isMoving = Boolean(payload.isMoving);
      current.isSitting = Boolean(payload.isSitting);

      const nextZone = sanitizeText(payload.zone, 50);
      if (nextZone) {
        current.zone = nextZone;
      }
      current.updatedAt = Date.now();

      socket.broadcast.emit("office:user_moved", {
        id: current.id,
        x: current.x,
        y: current.y,
        direction: current.direction,
        isMoving: current.isMoving,
        isSitting: current.isSitting,
        zone: current.zone,
        updatedAt: current.updatedAt,
      });
    });

    socket.on("office:status", (payload = {}) => {
      const current = activeUsers.get(authUser.id);
      if (!current) return;

      if (VALID_STATUSES.has(payload.status)) {
        current.status = payload.status;
      }
      if (typeof payload.statusNote === "string") {
        current.statusNote = sanitizeText(payload.statusNote, 80);
      }
      current.updatedAt = Date.now();

      officeNsp.emit("office:user_status", {
        id: current.id,
        status: current.status,
        statusNote: current.statusNote,
        updatedAt: current.updatedAt,
      });
    });

    socket.on("office:customize", (payload = {}) => {
      const current = activeUsers.get(authUser.id);
      if (!current) return;

      const sanitized = sanitizeAppearance(payload);
      if (!sanitized) return;

      current.appearance = sanitized;
      current.updatedAt = Date.now();

      officeNsp.emit("office:user_customized", {
        id: current.id,
        appearance: sanitized,
        updatedAt: current.updatedAt,
      });
    });

    socket.on("office:claim_desk", (payload = {}) => {
      const current = activeUsers.get(authUser.id);
      if (!current) return;

      const deskId = payload.deskId ? sanitizeText(payload.deskId, 40) : null;

      // Release any existing desk owned by this user
      for (const [existingDeskId, claim] of deskClaims.entries()) {
        if (claim.userId === current.id) {
          deskClaims.delete(existingDeskId);
        }
      }

      if (deskId) {
        const existingOwner = deskClaims.get(deskId);
        if (!existingOwner || existingOwner.userId === current.id) {
          deskClaims.set(deskId, {
            deskId,
            userId: current.id,
            name: current.name,
            username: current.username,
            decor: existingOwner?.decor || { deskItem: "none", monitor: "default" },
          });
        }
      }

      officeNsp.emit("office:desks_updated", serializeDesks());
    });

    socket.on("office:decorate_desk", (payload = {}) => {
      const current = activeUsers.get(authUser.id);
      if (!current) return;

      const deskId = sanitizeText(payload.deskId, 40);
      if (!deskId) return;

      const claim = deskClaims.get(deskId);
      if (!claim || claim.userId !== current.id) return;

      const decor = sanitizeDeskDecor(payload.decor);
      if (!decor) return;

      claim.decor = decor;
      officeNsp.emit("office:desks_updated", serializeDesks());
    });

    socket.on("office:whiteboard_stroke", (payload = {}) => {
      const current = activeUsers.get(authUser.id);
      if (!current) return;

      const color = sanitizeText(payload.color, 20) || "#18181b";
      const width = clamp(Number(payload.width) || 3, 1, 24);
      const rawPoints = Array.isArray(payload.points) ? payload.points.slice(0, 400) : [];
      const points = rawPoints
        .map((pt) => {
          if (!Array.isArray(pt) || pt.length < 2) return null;
          const px = Number(pt[0]);
          const py = Number(pt[1]);
          if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
          return [Math.round(clamp(px, 0, 1200)), Math.round(clamp(py, 0, 800))];
        })
        .filter(Boolean);

      if (points.length < 2) return;

      const stroke = {
        id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: current.id,
        userName: current.name,
        color,
        width,
        points,
      };

      whiteboardStrokes.push(stroke);
      if (whiteboardStrokes.length > MAX_WHITEBOARD_STROKES) {
        whiteboardStrokes.shift();
      }

      officeNsp.emit("office:whiteboard_stroke", stroke);
    });

    socket.on("office:whiteboard_clear", () => {
      whiteboardStrokes.length = 0;
      officeNsp.emit("office:whiteboard_cleared", { clearedBy: authUser.name });
    });

    socket.on("office:chat", (payload = {}) => {
      const current = activeUsers.get(authUser.id);
      if (!current) return;

      const content = sanitizeText(payload.content, 500);
      if (!content) return;

      const scope = payload.scope === "zone" ? "zone" : "global";
      const zone = scope === "zone" ? current.zone : null;

      const message = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        scope,
        zone,
        content,
        sender: {
          id: current.id,
          username: current.username,
          name: current.name,
          role: current.role,
          avatar: current.avatar,
        },
        createdAt: new Date().toISOString(),
      };

      recentMessages.push(message);
      if (recentMessages.length > MAX_CHAT_HISTORY) {
        recentMessages.shift();
      }

      if (scope === "global") {
        officeNsp.emit("office:chat_message", message);
      } else {
        // Deliver zone-scoped messages only to peers currently inside the same zone
        for (const peer of activeUsers.values()) {
          if (peer.zone === zone || peer.id === current.id) {
            for (const sid of peer.socketIds) {
              officeNsp.to(sid).emit("office:chat_message", message);
            }
          }
        }
      }

      // Trigger reactive AI employee if explicitly mentioned via @username or @name
      if (chatMentionHandler && current.actorType !== "ai") {
        const lower = content.toLowerCase();
        for (const peer of activeUsers.values()) {
          if (peer.actorType !== "ai" || peer.autonomyMode === "manual") continue;
          const handleMatch =
            lower.includes(`@${String(peer.username || "").toLowerCase()}`) ||
            lower.includes(`@${String(peer.name || "").toLowerCase()}`);
          if (handleMatch) {
            Promise.resolve(chatMentionHandler(peer, message)).catch((err) => {
              console.error("[AI Chat Mention] Error:", err.message);
            });
            break;
          }
        }
      }
    });

    socket.on("office:emote", (payload = {}) => {
      const emoji = sanitizeText(payload.emoji, 8);
      if (!emoji) return;

      officeNsp.emit("office:user_emote", {
        userId: authUser.id,
        emoji,
        timestamp: Date.now(),
      });
    });

    socket.on("office:summon_ai", (payload = {}) => {
      const agentId = sanitizeText(payload.agentId, 80);
      if (!agentId || !summonAiHandler) return;
      Promise.resolve(summonAiHandler(agentId)).catch((err) => {
        console.error("[AI Summon] Error:", err.message);
      });
    });

    socket.on("office:ping", (payload = {}) => {
      const targetUserId = sanitizeText(payload.targetUserId, 64);
      if (!targetUserId || targetUserId === authUser.id) return;

      const target = activeUsers.get(targetUserId);
      const sender = activeUsers.get(authUser.id);
      if (!target || !sender) return;

      if (target.actorType === "ai" && target.aiAgentId && summonAiHandler) {
        Promise.resolve(summonAiHandler(target.aiAgentId)).catch((err) => {
          console.error("[AI Ping Summon] Error:", err.message);
        });
      }

      const note = sanitizeText(payload.message, 120) || "waved at you!";
      for (const sid of target.socketIds) {
        officeNsp.to(sid).emit("office:ping_received", {
          from: {
            id: sender.id,
            name: sender.name,
            username: sender.username,
            role: sender.role,
            avatar: sender.avatar,
          },
          message: note,
          timestamp: Date.now(),
        });
      }
    });

    socket.on("disconnect", () => {
      const current = activeUsers.get(authUser.id);
      if (!current) return;

      current.socketIds.delete(socket.id);
      if (current.socketIds.size === 0) {
        activeUsers.delete(authUser.id);
        socket.broadcast.emit("office:user_left", { id: authUser.id });
      }
    });
  });

  const bridge = {
    io,
    officeNsp,
    getOnlineCount: () => activeUsers.size,
    getAllActors: () => Array.from(activeUsers.values()),
    syncAiAgents,
    setAiAgentState,
    emitAiChatMessage,
    emitAiEmote,
    emitAiTaskUpdate,
    emitContentUpdate,
    getAiActor,
  };

  activeOfficeBridge = bridge;

  // Auto-seed and spawn active AI employees into the Virtual Office on boot
  ensureAiAgentTablesAndDefaults()
    .then((agents) => {
      syncAiAgents(agents);
      console.log(
        `[Virtual Office] Spawned ${agents.filter((a) => a.isActive).length} active AI employee(s).`
      );
    })
    .catch((err) => {
      console.warn("[Virtual Office] Skipping AI auto-spawn:", err.message);
    });

  return bridge;
}

module.exports = {
  initSocketServer,
  getOfficeBridge,
  setChatMentionHandler,
  setSummonAiHandler,
};
