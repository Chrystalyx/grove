const { DESK_SEAT_COORDS } = require("./defaultAiAgents");
const { getOfficeBridge } = require("../../socket/socketServer");

/**
 * Server-side AI Life Simulator for Grove Virtual Office.
 * Mirrors the exact 64x38 map collision grid, doorways, zones, and seats
 * from `frontend/src/components/admin/virtualOffice/officeMapConfig.js`.
 *
 * Behavior:
 * - While idle, AI employees roam organically across rooms & patios and sit on
 *   any unoccupied chair/bench (Cafeteria, Meeting, Reading Pods, Team Room B,
 *   Garden Patio benches, or desks).
 * - Whenever summoned (clicked by a human, @mentioned in chat, or assigned a task
 *   via Web/Telegram), the AI immediately walks to its home desk (or nearest free
 *   seat) and sits down to work.
 */

const TILE_SIZE = 32;
const MAP_COLS = 64;
const MAP_ROWS = 40;
const TICK_MS = 60;
const ROAM_STEP_MS = 250; // 32px / 0.25s = 128 px/s relaxed natural stroll
const SUMMON_STEP_MS = 160; // 32px / 0.16s = 200 px/s brisk walk when summoned
const ROAM_SPEED_PX = Math.round((TILE_SIZE / ROAM_STEP_MS) * 1000);
const SUMMON_SPEED_PX = Math.round((TILE_SIZE / SUMMON_STEP_MS) * 1000);

const ZONES = [
  { name: "Main Hall", x1: 18, y1: 12, x2: 50, y2: 27 },
  { name: "Developer Room", x1: 17, y1: 1, x2: 30, y2: 12 },
  { name: "Cafeteria", x1: 31, y1: 2, x2: 43, y2: 12 },
  { name: "Focus Nook", x1: 44, y1: 5, x2: 50, y2: 12 },
  { name: "Social Lounge", x1: 51, y1: 7, x2: 57, y2: 25 },
  { name: "Reading Pods", x1: 10, y1: 11, x2: 17, y2: 20 },
  { name: "Executive Office", x1: 10, y1: 21, x2: 17, y2: 30 },
  { name: "Creative Department", x1: 31, y1: 26, x2: 46, y2: 37 },
];

const WALL_RECTS = [
  // Developer Room (h:2 horizontal walls, 1-tile side aisles at x=18 & x=29)
  [17, 1, 14, 2], [17, 3, 1, 8], [30, 3, 1, 8], [17, 11, 6, 2], [25, 11, 6, 2],
  // Cafeteria
  [31, 2, 13, 2], [43, 4, 1, 7], [31, 11, 2, 2], [36, 11, 8, 2],
  // Focus Nook
  [44, 5, 7, 2], [50, 7, 1, 4], [44, 11, 2, 2], [48, 11, 3, 2],
  // Social Lounge
  [51, 7, 7, 2], [57, 9, 1, 6], [57, 18, 1, 6], [51, 24, 7, 2], [50, 11, 1, 4], [50, 18, 1, 8],
  // Reading Pods
  [10, 11, 8, 2], [10, 13, 1, 4], [10, 20, 1, 9], [10, 29, 8, 2],
  [11, 20, 6, 2], [17, 13, 1, 2], [17, 18, 1, 6], [17, 26, 1, 3],
  // Main Hall Bottom & Creative Department (31..46, 26..37)
  [18, 26, 6, 2], [27, 26, 4, 2], [31, 26, 3, 2], [37, 26, 10, 2], [47, 26, 4, 2],
  [31, 28, 1, 8], [46, 28, 1, 8], [31, 36, 16, 2],
];

const SOLID_FURNITURE_RECTS = [
  // Developer Room (2 rows x 4 dual-monitor workstations + plant/lamp)
  [19, 4, 2, 1], [21, 4, 2, 1], [25, 4, 2, 1], [27, 4, 2, 1],
  [19, 7, 2, 1], [21, 7, 2, 1], [25, 7, 2, 1], [27, 7, 2, 1],
  [19, 10, 1, 1], [28, 10, 1, 1],
  // Cafeteria
  [31, 3, 2, 2], [33, 3, 2, 2], [35, 3, 3, 2], [39, 3, 2, 2], [41, 4, 1, 1],
  [31, 7, 5, 2], [37, 7, 5, 2], [42, 5, 1, 1],
  // Focus Nook (sofa backrest top row solid; seat row y=8 sittable)
  [46, 7, 2, 1], [44, 7, 1, 1], [49, 7, 1, 1],
  // Social Lounge (coffee table + lamps/plants solid; 4 armchairs sittable)
  [53, 14, 2, 1],
  [51, 9, 1, 1], [56, 9, 1, 1], [51, 13, 1, 1],
  // Reading Pods (upper) & Executive Office (lower, closed to AI)
  [13, 16, 2, 1],
  [11, 21, 2, 2], [16, 22, 1, 1], [12, 25, 4, 2], [11, 28, 1, 1],
  // Cubicle Islands
  [20, 14, 3, 2], [23, 14, 3, 2], [26, 14, 3, 2],
  [20, 19, 3, 2], [23, 19, 3, 2], [26, 19, 3, 2],
  [37, 14, 3, 2], [40, 14, 3, 2], [43, 14, 3, 2],
  [37, 19, 3, 2], [40, 19, 3, 2], [43, 19, 3, 2],
  // Main Hall decor (lower casual nook armchairs at 36,24 & 40,24 are sittable)
  [26, 12, 1, 1], [42, 11, 2, 2], [45, 12, 1, 1], [18, 13, 1, 1], [49, 22, 1, 1],
  [18, 16, 1, 1], [18, 22, 1, 1], [30, 24, 1, 1], [49, 12, 1, 1],
  [37, 24, 3, 1],
  // Creative Department (3x3 face-to-face cubicle pod + corner decor)
  [34, 30, 3, 2], [37, 30, 3, 2], [40, 30, 3, 2],
  [34, 32, 3, 2], [37, 32, 3, 2], [40, 32, 3, 2],
  [32, 28, 1, 1], [45, 28, 1, 1], [45, 31, 1, 1], [32, 35, 1, 1], [45, 35, 1, 1],
  // Outdoor trees & bushes
  [2, 3, 1, 1], [7, 6, 1, 1], [13, 4, 1, 1], [4, 11, 1, 1], [7, 18, 1, 1],
  [3, 26, 1, 1], [8, 32, 1, 1], [16, 33, 1, 1], [47, 2, 1, 1], [55, 4, 1, 1],
  [60, 8, 1, 1], [60, 16, 1, 1], [59, 26, 1, 1], [53, 31, 1, 1], [49, 34, 1, 1],
  [1, 7, 1, 1], [11, 8, 1, 1], [15, 2, 1, 1], [2, 15, 1, 1], [2, 23, 1, 1],
  [6, 28, 1, 1], [14, 31, 1, 1], [19, 34, 1, 1], [49, 29, 1, 1], [51, 27, 1, 1],
  [58, 23, 1, 1], [53, 6, 1, 1], [45, 4, 1, 1],
];

// Rooms strictly off-limits for AI agents (Developer Room & Executive Office)
const RESTRICTED_AI_ZONE_RECTS = [
  [17, 1, 14, 12], // Developer Room (cols 17..30, rows 1..12)
  [10, 20, 8, 11], // Executive Office (cols 10..17, rows 20..30)
];

// All sittable seats available to AI agents (excludes Meeting Room & Team Room B;
// cubicle desks are strictly restricted per-agent to each AI's own homeDeskId)
const ALL_SEATS = [
  // Cafeteria
  { col: 32, row: 6, faceDir: "down", kind: "cafeteria" },
  { col: 34, row: 6, faceDir: "down", kind: "cafeteria" },
  { col: 32, row: 9, faceDir: "up", kind: "cafeteria" },
  { col: 34, row: 9, faceDir: "up", kind: "cafeteria" },
  { col: 38, row: 6, faceDir: "down", kind: "cafeteria" },
  { col: 40, row: 6, faceDir: "down", kind: "cafeteria" },
  { col: 38, row: 9, faceDir: "up", kind: "cafeteria" },
  { col: 40, row: 9, faceDir: "up", kind: "cafeteria" },
  // Reading Pods (upper)
  { col: 12, row: 16, faceDir: "right", kind: "reading" },
  { col: 15, row: 16, faceDir: "left", kind: "reading" },
  // Focus Nook Sofa
  { col: 46, row: 8, faceDir: "down", kind: "lounge" },
  { col: 47, row: 8, faceDir: "down", kind: "lounge" },
  // Social Lounge Armchairs
  { col: 52, row: 12, faceDir: "down", kind: "lounge" },
  { col: 55, row: 12, faceDir: "down", kind: "lounge" },
  { col: 52, row: 16, faceDir: "up", kind: "lounge" },
  { col: 55, row: 16, faceDir: "up", kind: "lounge" },
  // Main Hall Casual Nook Armchairs
  { col: 36, row: 24, faceDir: "right", kind: "lounge" },
  { col: 40, row: 24, faceDir: "left", kind: "lounge" },
  // Main Hall Desks (only sittable by the owning AI agent via homeDeskId)
  { col: 21, row: 16, faceDir: "up", kind: "desk", deskId: "desk-a1" },
  { col: 24, row: 16, faceDir: "up", kind: "desk", deskId: "desk-a2" },
  { col: 27, row: 16, faceDir: "up", kind: "desk", deskId: "desk-a3" },
  { col: 21, row: 21, faceDir: "up", kind: "desk", deskId: "desk-a4" },
  { col: 24, row: 21, faceDir: "up", kind: "desk", deskId: "desk-a5" },
  { col: 27, row: 21, faceDir: "up", kind: "desk", deskId: "desk-a6" },
  { col: 38, row: 16, faceDir: "up", kind: "desk", deskId: "desk-b1" },
  { col: 41, row: 16, faceDir: "up", kind: "desk", deskId: "desk-b2" },
  { col: 44, row: 16, faceDir: "up", kind: "desk", deskId: "desk-b3" },
  { col: 38, row: 21, faceDir: "up", kind: "desk", deskId: "desk-b4" },
  { col: 41, row: 21, faceDir: "up", kind: "desk", deskId: "desk-b5" },
  { col: 44, row: 21, faceDir: "up", kind: "desk", deskId: "desk-b6" },
  // Creative Department Desks (3x3 face-to-face cubicle pod seats)
  { col: 35, row: 29, faceDir: "down", kind: "desk", deskId: "desk-c1" },
  { col: 38, row: 29, faceDir: "down", kind: "desk", deskId: "desk-c2" },
  { col: 41, row: 29, faceDir: "down", kind: "desk", deskId: "desk-c3" },
  { col: 35, row: 34, faceDir: "up", kind: "desk", deskId: "desk-c4" },
  { col: 38, row: 34, faceDir: "up", kind: "desk", deskId: "desk-c5" },
  { col: 41, row: 34, faceDir: "up", kind: "desk", deskId: "desk-c6" },
  // Outdoor Patio Benches
  { col: 5, row: 15, faceDir: "down", kind: "patio" },
  { col: 8, row: 15, faceDir: "down", kind: "patio" },
  { col: 5, row: 21, faceDir: "down", kind: "patio" },
  { col: 8, row: 21, faceDir: "down", kind: "patio" },
  { col: 21, row: 31, faceDir: "down", kind: "patio" },
  { col: 27, row: 31, faceDir: "down", kind: "patio" },
  { col: 58, row: 13, faceDir: "down", kind: "patio" },
  { col: 61, row: 13, faceDir: "down", kind: "patio" },
  { col: 58, row: 19, faceDir: "down", kind: "patio" },
  { col: 61, row: 19, faceDir: "down", kind: "patio" },
];

// Casual standing / strolling spots (coffee bar, corridor, social lounge, focus nook, patio)
const STROLL_SPOTS = [
  { col: 33, row: 15, faceDir: "down" },
  { col: 33, row: 20, faceDir: "right" },
  { col: 33, row: 24, faceDir: "up" },
  { col: 36, row: 5, faceDir: "up", emote: "☕" },
  { col: 47, row: 10, faceDir: "up" },
  { col: 54, row: 17, faceDir: "up" },
  { col: 54, row: 11, faceDir: "down" },
  { col: 25, row: 29, faceDir: "down", emote: "🌿" },
  { col: 47, row: 16, faceDir: "left" },
  { col: 19, row: 17, faceDir: "right" },
];

function buildCollisionGrid() {
  const grid = Array.from({ length: MAP_ROWS }, () => new Uint8Array(MAP_COLS));
  const mark = (x, y, w, h) => {
    for (let r = y; r < y + h; r += 1) {
      for (let c = x; c < x + w; c += 1) {
        if (r >= 0 && r < MAP_ROWS && c >= 0 && c < MAP_COLS) {
          grid[r][c] = 1;
        }
      }
    }
  };
  WALL_RECTS.forEach(([x, y, w, h]) => mark(x, y, w, h));
  SOLID_FURNITURE_RECTS.forEach(([x, y, w, h]) => mark(x, y, w, h));
  RESTRICTED_AI_ZONE_RECTS.forEach(([x, y, w, h]) => mark(x, y, w, h));
  return grid;
}

const COLLISION_GRID = buildCollisionGrid();

function getZoneName(col, row) {
  for (const z of ZONES) {
    if (col >= z.x1 && col <= z.x2 && row >= z.y1 && row <= z.y2) {
      return z.name;
    }
  }
  return "Garden Patio";
}

function findTilePath(startCol, startRow, goalCol, goalRow) {
  const inBounds = (c, r) => c >= 0 && c < MAP_COLS && r >= 0 && r < MAP_ROWS;
  if (!inBounds(startCol, startRow) || !inBounds(goalCol, goalRow)) return [];
  if (COLLISION_GRID[goalRow][goalCol]) return [];
  if (startCol === goalCol && startRow === goalRow) return [];

  const key = (c, r) => r * MAP_COLS + c;
  const visited = new Uint8Array(MAP_COLS * MAP_ROWS);
  const parent = new Int32Array(MAP_COLS * MAP_ROWS).fill(-1);
  const queue = [key(startCol, startRow)];
  visited[queue[0]] = 1;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  const goalKey = key(goalCol, goalRow);
  let found = false;

  for (let head = 0; head < queue.length; head += 1) {
    const curr = queue[head];
    if (curr === goalKey) {
      found = true;
      break;
    }
    const c = curr % MAP_COLS;
    const r = Math.floor(curr / MAP_COLS);
    for (const [dc, dr] of dirs) {
      const nc = c + dc;
      const nr = r + dr;
      if (!inBounds(nc, nr) || COLLISION_GRID[nr][nc]) continue;
      const nk = key(nc, nr);
      if (visited[nk]) continue;
      visited[nk] = 1;
      parent[nk] = curr;
      queue.push(nk);
    }
  }

  if (!found) return [];

  const path = [];
  let trace = goalKey;
  const startKey = key(startCol, startRow);
  while (trace !== startKey && trace !== -1) {
    path.push({ col: trace % MAP_COLS, row: Math.floor(trace / MAP_COLS) });
    trace = parent[trace];
  }
  path.reverse();
  return path;
}

function tileToPixel(col, row) {
  return { x: col * TILE_SIZE + TILE_SIZE / 2, y: row * TILE_SIZE + TILE_SIZE / 2 };
}

function randRange(minMs, maxMs) {
  return minMs + Math.floor(Math.random() * (maxMs - minMs));
}

function seatKey(col, row) {
  return `${col}:${row}`;
}

// Per-agent simulation state: aiAgentId -> { mode, path, targetSeat, targetSpot, nextDecisionAt, busy }
const simStates = new Map();
let simTimer = null;

function isSeatTakenByOther(col, row, selfAgentId, actors) {
  const key = seatKey(col, row);
  for (const [otherId, st] of simStates.entries()) {
    if (otherId === selfAgentId) continue;
    if (st.targetSeat && seatKey(st.targetSeat.col, st.targetSeat.row) === key) {
      return true;
    }
  }
  for (const actor of actors) {
    if (actor.aiAgentId === selfAgentId) continue;
    const ac = Math.floor(actor.x / TILE_SIZE);
    const ar = Math.floor(actor.y / TILE_SIZE);
    if (ac === col && ar === row) return true;
  }
  return false;
}

function isSeatAllowedForAgent(seat, actor) {
  if (!seat) return false;
  if (seat.kind === "meeting" || seat.kind === "team-room") return false;
  if (seat.kind === "desk") {
    return Boolean(actor?.homeDeskId && seat.deskId === actor.homeDeskId);
  }
  return true;
}

function pickHomeSeat(actor) {
  if (actor.homeDeskId && DESK_SEAT_COORDS[actor.homeDeskId]) {
    const pos = DESK_SEAT_COORDS[actor.homeDeskId];
    return {
      col: Math.floor(pos.x / TILE_SIZE),
      row: Math.floor(pos.y / TILE_SIZE),
      faceDir: pos.faceDir || "up",
      kind: "desk",
      deskId: actor.homeDeskId,
    };
  }
  return null;
}

function pickNearestFreeSeat(actor, actors) {
  const startCol = Math.floor(actor.x / TILE_SIZE);
  const startRow = Math.floor(actor.y / TILE_SIZE);
  const candidates = ALL_SEATS.filter(
    (s) =>
      isSeatAllowedForAgent(s, actor) &&
      !isSeatTakenByOther(s.col, s.row, actor.aiAgentId, actors)
  );
  candidates.sort(
    (a, b) =>
      Math.hypot(a.col - startCol, a.row - startRow) -
      Math.hypot(b.col - startCol, b.row - startRow)
  );
  return (
    candidates[0] ||
    pickHomeSeat(actor) ||
    ALL_SEATS.find((s) => isSeatAllowedForAgent(s, actor))
  );
}

function pickRandomActivity(actor, actors) {
  const roll = Math.random();

  // 25% return to own home desk
  if (roll < 0.25) {
    const home = pickHomeSeat(actor);
    if (home && !isSeatTakenByOther(home.col, home.row, actor.aiAgentId, actors)) {
      return { type: "seat", seat: home };
    }
  }

  // 55% sit at an allowed unoccupied seat (Cafeteria, Reading Pods, Patio benches, or own desk only)
  if (roll < 0.8) {
    const freeSeats = ALL_SEATS.filter(
      (s) =>
        isSeatAllowedForAgent(s, actor) &&
        !isSeatTakenByOther(s.col, s.row, actor.aiAgentId, actors)
    );
    if (freeSeats.length > 0) {
      const chosen = freeSeats[Math.floor(Math.random() * freeSeats.length)];
      return { type: "seat", seat: chosen };
    }
  }

  // 20% stroll around an allowed corridor / coffee bar / lounge / patio spot
  const spot = STROLL_SPOTS[Math.floor(Math.random() * STROLL_SPOTS.length)];
  return { type: "stroll", spot };
}

function isAgentWorkingStatus(status) {
  return status === "thinking" || status === "working" || status === "waiting_approval";
}

function getOrInitState(agentId) {
  let st = simStates.get(agentId);
  if (!st) {
    st = {
      mode: "resting",
      path: [],
      targetSeat: null,
      targetSpot: null,
      busy: false,
      nextStepAt: 0,
      nextDecisionAt: Date.now() + randRange(4000, 14000),
    };
    simStates.set(agentId, st);
  }
  return st;
}

/**
 * Called whenever a human calls/clicks an AI employee or assigns a task.
 * Ensures the AI immediately sits down (walks to its home desk or nearest free chair if standing/roaming).
 */
function summonAgentToSeat(aiAgentId, { lockBusy = false } = {}) {
  const bridge = getOfficeBridge();
  if (!bridge) return;
  const actor = bridge.getAiActor?.(aiAgentId);
  if (!actor) return;

  const st = getOrInitState(actor.aiAgentId);
  if (lockBusy) st.busy = true;

  // Already sitting somewhere -> stay seated immediately!
  if (actor.isSitting && st.path.length === 0) {
    st.mode = lockBusy ? "busy" : "resting";
    st.nextDecisionAt = Date.now() + randRange(25000, 40000);
    return;
  }

  const allActors = bridge.getAllActors ? bridge.getAllActors() : [actor];
  const startCol = Math.floor(actor.x / TILE_SIZE);
  const startRow = Math.floor(actor.y / TILE_SIZE);

  // Prefer own home desk if free, otherwise nearest unoccupied seat
  const home = pickHomeSeat(actor);
  const targetSeat =
    home && !isSeatTakenByOther(home.col, home.row, actor.aiAgentId, allActors)
      ? home
      : pickNearestFreeSeat(actor, allActors);

  if (startCol === targetSeat.col && startRow === targetSeat.row) {
    const px = tileToPixel(targetSeat.col, targetSeat.row);
    bridge.setAiAgentState(actor.aiAgentId, {
      x: px.x,
      y: px.y,
      direction: targetSeat.faceDir || "up",
      isMoving: false,
      isSitting: true,
      zone: getZoneName(targetSeat.col, targetSeat.row),
    });
    st.path = [];
    st.targetSeat = targetSeat;
    st.targetSpot = null;
    st.mode = lockBusy ? "busy" : "resting";
    st.nextDecisionAt = Date.now() + randRange(25000, 40000);
    return;
  }

  const path = findTilePath(startCol, startRow, targetSeat.col, targetSeat.row);
  if (path.length === 0) {
    // Fallback: sit neatly right at target seat if path blocked temporarily
    const px = tileToPixel(targetSeat.col, targetSeat.row);
    bridge.setAiAgentState(actor.aiAgentId, {
      x: px.x,
      y: px.y,
      direction: targetSeat.faceDir || "up",
      isMoving: false,
      isSitting: true,
      zone: getZoneName(targetSeat.col, targetSeat.row),
    });
    st.path = [];
    st.targetSeat = targetSeat;
    st.mode = lockBusy ? "busy" : "resting";
    st.nextDecisionAt = Date.now() + randRange(25000, 40000);
    return;
  }

  // Stand up and walk smoothly 1 tile at a time to the seat
  st.mode = "summoned";
  st.path = path;
  st.targetSeat = targetSeat;
  st.targetSpot = null;
  st.nextStepAt = Date.now();
  if (actor.isSitting) {
    bridge.setAiAgentState(actor.aiAgentId, {
      isSitting: false,
      isMoving: true,
      moveSpeed: SUMMON_SPEED_PX,
    });
  }
}

function releaseAgentFromBusy(aiAgentId) {
  const st = simStates.get(aiAgentId);
  if (!st) return;
  st.busy = false;
  if (st.mode === "busy") {
    st.mode = "resting";
  }
  st.nextDecisionAt = Date.now() + randRange(12000, 22000);
}

function stepSimulationTick() {
  const bridge = getOfficeBridge();
  if (!bridge || !bridge.getAllActors) return;

  const allActors = bridge.getAllActors();
  const aiActors = allActors.filter((a) => a.actorType === "ai" && a.aiAgentId);
  const now = Date.now();

  // Clean stale simStates for removed AI agents
  const activeIds = new Set(aiActors.map((a) => a.aiAgentId));
  for (const id of simStates.keys()) {
    if (!activeIds.has(id)) simStates.delete(id);
  }

  for (const actor of aiActors) {
    const st = getOrInitState(actor.aiAgentId);

    // If busy/working and already seated, keep seated quietly
    if ((st.busy || isAgentWorkingStatus(actor.status)) && st.mode !== "summoned") {
      if (!actor.isSitting) {
        summonAgentToSeat(actor.aiAgentId, { lockBusy: true });
      }
      continue;
    }

    // Walking along active path strictly 1 tile at a time at constant walking cadence
    if (st.path.length > 0) {
      if (now < st.nextStepAt) continue;

      const isSummoned = st.mode === "summoned";
      const stepInterval = isSummoned ? SUMMON_STEP_MS : ROAM_STEP_MS;
      const moveSpeed = isSummoned ? SUMMON_SPEED_PX : ROAM_SPEED_PX;
      st.nextStepAt = now + stepInterval;

      const prevCol = Math.floor(actor.x / TILE_SIZE);
      const prevRow = Math.floor(actor.y / TILE_SIZE);
      const nextTile = st.path.shift();

      if (nextTile) {
        const dc = nextTile.col - prevCol;
        const dr = nextTile.row - prevRow;
        const dir =
          Math.abs(dc) >= Math.abs(dr)
            ? dc >= 0
              ? "right"
              : "left"
            : dr >= 0
              ? "down"
              : "up";

        const arrived = st.path.length === 0;
        const px = tileToPixel(nextTile.col, nextTile.row);
        const zone = getZoneName(nextTile.col, nextTile.row);

        if (arrived) {
          if (st.targetSeat) {
            bridge.setAiAgentState(actor.aiAgentId, {
              x: px.x,
              y: px.y,
              direction: st.targetSeat.faceDir || "down",
              isMoving: false,
              isSitting: true,
              moveSpeed,
              zone,
            });
            if (st.mode !== "summoned") {
              if (st.targetSeat.kind === "cafeteria" && Math.random() < 0.45) {
                bridge.emitAiEmote(actor.aiAgentId, "☕");
              } else if (st.targetSeat.kind === "patio" && Math.random() < 0.35) {
                bridge.emitAiEmote(actor.aiAgentId, "🌿");
              }
            }
          } else {
            bridge.setAiAgentState(actor.aiAgentId, {
              x: px.x,
              y: px.y,
              direction: st.targetSpot?.faceDir || dir,
              isMoving: false,
              isSitting: false,
              moveSpeed,
              zone,
            });
            if (st.targetSpot?.emote && Math.random() < 0.5) {
              bridge.emitAiEmote(actor.aiAgentId, st.targetSpot.emote);
            }
          }

          const wasSummoned = st.mode === "summoned";
          st.mode = st.busy || isAgentWorkingStatus(actor.status) ? "busy" : "resting";
          st.nextDecisionAt =
            now +
            (wasSummoned
              ? randRange(25000, 40000)
              : st.targetSeat
                ? randRange(12000, 26000)
                : randRange(5000, 11000));
        } else {
          bridge.setAiAgentState(actor.aiAgentId, {
            x: px.x,
            y: px.y,
            direction: dir,
            isMoving: true,
            isSitting: false,
            moveSpeed,
            zone,
          });
        }
      }
      continue;
    }

    // Idle & ready to pick a new destination
    if (now >= st.nextDecisionAt && !st.busy && !isAgentWorkingStatus(actor.status)) {
      const startCol = Math.floor(actor.x / TILE_SIZE);
      const startRow = Math.floor(actor.y / TILE_SIZE);
      const choice = pickRandomActivity(actor, allActors);

      const goalCol = choice.type === "seat" ? choice.seat.col : choice.spot.col;
      const goalRow = choice.type === "seat" ? choice.seat.row : choice.spot.row;

      const path = findTilePath(startCol, startRow, goalCol, goalRow);
      if (path.length > 0) {
        st.mode = "roaming";
        st.path = path;
        st.targetSeat = choice.type === "seat" ? choice.seat : null;
        st.targetSpot = choice.type === "stroll" ? choice.spot : null;
        st.nextStepAt = now;
        if (actor.isSitting) {
          bridge.setAiAgentState(actor.aiAgentId, {
            isSitting: false,
            isMoving: true,
            moveSpeed: ROAM_SPEED_PX,
          });
        }
      } else {
        st.nextDecisionAt = now + randRange(5000, 10000);
      }
    }
  }
}

function startOfficeLifeSim() {
  if (simTimer) return;
  simTimer = setInterval(stepSimulationTick, TICK_MS);
  if (typeof simTimer.unref === "function") {
    simTimer.unref();
  }
  console.log("[Virtual Office] AI Life Simulator started (organic roaming & seating active).");
}

function stopOfficeLifeSim() {
  if (!simTimer) return;
  clearInterval(simTimer);
  simTimer = null;
}

module.exports = {
  startOfficeLifeSim,
  stopOfficeLifeSim,
  summonAgentToSeat,
  releaseAgentFromBusy,
};
