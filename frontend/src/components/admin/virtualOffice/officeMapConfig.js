export const TILE_SIZE = 32
export const MAP_COLS = 64
export const MAP_ROWS = 40
export const WORLD_WIDTH = MAP_COLS * TILE_SIZE // 2048
export const WORLD_HEIGHT = MAP_ROWS * TILE_SIZE // 1280

// Expanded outer garden / greenery margin on all 4 sides (left, right, top, bottom)
export const GARDEN_PAD_X = 6 // +6 tiles (192px) each on left & right
export const GARDEN_PAD_Y = 5 // +5 tiles (160px) each on top & bottom
export const TOTAL_WORLD_WIDTH = WORLD_WIDTH + GARDEN_PAD_X * 2 * TILE_SIZE // 2432
export const TOTAL_WORLD_HEIGHT = WORLD_HEIGHT + GARDEN_PAD_Y * 2 * TILE_SIZE // 1536

export const STATUS_META = {
  available: {
    id: 'available',
    label: 'Available',
    colorHex: 0x22c55e,
    cssColor: '#22c55e',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
  focus: {
    id: 'focus',
    label: 'Heads Down',
    colorHex: 0xf59e0b,
    cssColor: '#f59e0b',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  meeting: {
    id: 'meeting',
    label: 'In Meeting',
    colorHex: 0xf43f5e,
    cssColor: '#f43f5e',
    dotClass: 'bg-rose-500',
    badgeClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  away: {
    id: 'away',
    label: 'Away',
    colorHex: 0x9ca3af,
    cssColor: '#9ca3af',
    dotClass: 'bg-zinc-400',
    badgeClass: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20',
  },
  thinking: {
    id: 'thinking',
    label: 'Thinking',
    colorHex: 0x06b6d4,
    cssColor: '#06b6d4',
    dotClass: 'bg-cyan-400 animate-pulse',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  working: {
    id: 'working',
    label: 'Working',
    colorHex: 0x8b5cf6,
    cssColor: '#8b5cf6',
    dotClass: 'bg-violet-400 animate-pulse',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  },
  waiting_approval: {
    id: 'waiting_approval',
    label: 'Needs Approval',
    colorHex: 0xf59e0b,
    cssColor: '#f59e0b',
    dotClass: 'bg-amber-400 animate-bounce',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
}

export const ROLE_HEX_COLORS = {
  'Super Admin': 0x4f46e5,
  'Lead Developer': 0x10b981,
  'DevOps Engineer': 0x9333ea,
  'UI/UX Designer': 0xec4899,
  'Product Manager': 0xea580c,
  'QA Specialist': 0x0d9488,
  'Frontend Developer': 0x0284c7,
  'Security Engineer': 0xe11d48,
}

export const QUICK_EMOTE_OPTIONS = [
  { emoji: '👋', label: 'Wave' },
  { emoji: '🚀', label: 'Ship' },
  { emoji: '☕', label: 'Coffee' },
  { emoji: '👀', label: 'Look' },
  { emoji: '💡', label: 'Idea' },
  { emoji: '🎉', label: 'Party' },
  { emoji: '🔥', label: 'Fire' },
  { emoji: '👍', label: 'Nice' },
]

export const QUICK_EMOTES = QUICK_EMOTE_OPTIONS.map((item) => item.emoji)

export const AVATAR_SKIN_TONES = [
  { label: 'Porcelain', hex: 0xfde6d2, css: '#fde6d2' },
  { label: 'Warm Peach', hex: 0xfcd5b5, css: '#fcd5b5' },
  { label: 'Golden', hex: 0xf3cf98, css: '#f3cf98' },
  { label: 'Tan', hex: 0xe0ac69, css: '#e0ac69' },
  { label: 'Deep', hex: 0xb07246, css: '#b07246' },
]

export const AVATAR_HAIR_COLORS = [
  { label: 'Charcoal', hex: 0x27272a, css: '#27272a' },
  { label: 'Espresso', hex: 0x451a03, css: '#451a03' },
  { label: 'Chestnut', hex: 0x7c2d12, css: '#7c2d12' },
  { label: 'Honey', hex: 0xb45309, css: '#b45309' },
  { label: 'Forest', hex: 0x365314, css: '#365314' },
  { label: 'Silver', hex: 0x94a3b8, css: '#94a3b8' },
]

export const AVATAR_SHIRT_COLORS = [
  { label: 'Indigo', hex: 0x4f46e5, css: '#4f46e5' },
  { label: 'Emerald', hex: 0x10b981, css: '#10b981' },
  { label: 'Sky', hex: 0x0284c7, css: '#0284c7' },
  { label: 'Rose', hex: 0xe11d48, css: '#e11d48' },
  { label: 'Amber', hex: 0xea580c, css: '#ea580c' },
  { label: 'Purple', hex: 0x9333ea, css: '#9333ea' },
  { label: 'Teal', hex: 0x0d9488, css: '#0d9488' },
  { label: 'Slate', hex: 0x475569, css: '#475569' },
]

export const AVATAR_ACCESSORIES = [
  { id: 'none', label: 'None' },
  { id: 'cap-red', label: 'Red Cap' },
  { id: 'cap-blue', label: 'Blue Cap' },
  { id: 'glasses', label: 'Glasses' },
]

export const DESK_ITEM_OPTIONS = [
  { id: 'none', label: 'Clean' },
  { id: 'mug', label: 'Coffee Mug' },
  { id: 'cactus', label: 'Cactus' },
  { id: 'notebooks', label: 'Notebooks' },
]

export const DESK_MONITOR_OPTIONS = [
  { id: 'default', label: 'Standard' },
  { id: 'dual', label: 'Dual Screen' },
  { id: 'emerald', label: 'Terminal' },
]

/**
 * Indoor architectural rooms & zones (tile bounds are inclusive).
 */
export const OFFICE_ZONES = [
  {
    id: 'main-hall',
    name: 'Main Hall',
    description: 'Open workspace cubicles & central collaboration floor',
    bounds: { x1: 18, y1: 12, x2: 50, y2: 27 },
    spawn: { x: 33 * TILE_SIZE, y: 18 * TILE_SIZE + 16 },
    floorStyle: 'stone-tile',
    carpets: [
      { x: 19, y: 13, w: 12, h: 11 },
      { x: 35, y: 13, w: 14, h: 11 },
    ],
  },
  {
    id: 'developer-room',
    name: 'Developer Room',
    description: 'Engineering bay with 8 dual-monitor workstations (2 rows × 4 desks)',
    bounds: { x1: 17, y1: 1, x2: 30, y2: 12 },
    spawn: { x: 23 * TILE_SIZE + 16, y: 9 * TILE_SIZE + 16 },
    floorStyle: 'cream-grid',
  },
  {
    id: 'cafeteria',
    name: 'Cafeteria',
    description: 'Dining tables, espresso bar, snacks & watercoolers',
    bounds: { x1: 31, y1: 2, x2: 43, y2: 12 },
    spawn: { x: 35 * TILE_SIZE, y: 10 * TILE_SIZE },
    floorStyle: 'wood-plank',
  },
  {
    id: 'quiet-nook',
    name: 'Focus Nook',
    description: 'Private quiet armchair pod',
    bounds: { x1: 44, y1: 5, x2: 50, y2: 12 },
    spawn: { x: 47 * TILE_SIZE, y: 10 * TILE_SIZE },
    floorStyle: 'terracotta-tile',
  },
  {
    id: 'social-lounge',
    name: 'Social Lounge',
    description: 'Cozy armchairs, casual chats & east garden access',
    bounds: { x1: 51, y1: 7, x2: 57, y2: 25 },
    spawn: { x: 54 * TILE_SIZE, y: 16 * TILE_SIZE },
    floorStyle: 'terracotta-tile',
  },
  {
    id: 'reading-pod',
    name: 'Reading Pods',
    description: 'Quiet cream lounge pod by west patio',
    bounds: { x1: 10, y1: 11, x2: 17, y2: 20 },
    spawn: { x: 14 * TILE_SIZE, y: 18 * TILE_SIZE },
    floorStyle: 'cream-grid',
  },
  {
    id: 'executive-office',
    name: 'Executive Office',
    description: 'Private dark-luxury boss suite (Owner only)',
    bounds: { x1: 10, y1: 21, x2: 17, y2: 30 },
    spawn: { x: 14 * TILE_SIZE, y: 27 * TILE_SIZE },
    floorStyle: 'executive-dark',
  },
  {
    id: 'creative-department',
    name: 'Creative Department',
    description: 'Creative studio with 3×3 face-to-face cubicle pod for 6 AI creative agents',
    bounds: { x1: 31, y1: 26, x2: 46, y2: 37 },
    spawn: { x: 35 * TILE_SIZE + 16, y: 28 * TILE_SIZE + 16 },
    floorStyle: 'cream-grid',
  },
  {
    id: 'garden',
    name: 'Garden Patio',
    description: 'Outdoor paved patios, park benches & grove lawn',
    bounds: { x1: 0, y1: 0, x2: 63, y2: 37 },
    spawn: { x: 25 * TILE_SIZE + 16, y: 30 * TILE_SIZE },
    isOutdoorFallback: true,
  },
]

export const OUTDOOR_PATIOS = [
  { x: 4, y: 14, w: 6, h: 9 }, // Left Patio
  { x: 20, y: 28, w: 10, h: 6 }, // Bottom Main Entrance Patio
  { x: 58, y: 12, w: 5, h: 9 }, // Right Patio
]

/**
 * Architectural doorway thresholds & jambs (tile coordinates).
 * Horizontal doorways span `h: 2` to match the 2-tile 2.5D wall thickness.
 */
export const OFFICE_DOORWAYS = [
  { x: 23, y: 11, w: 2, h: 2, orientation: 'h', floorStyle: 'cream-grid', floorStyleSouth: 'stone-tile' }, // Developer Room <-> Main Hall
  { x: 33, y: 11, w: 3, h: 2, orientation: 'h', floorStyle: 'wood-plank', floorStyleSouth: 'stone-tile' }, // Cafeteria <-> Main Hall
  { x: 46, y: 11, w: 2, h: 2, orientation: 'h', floorStyle: 'terracotta-tile', floorStyleSouth: 'stone-tile' }, // Focus Nook <-> Main Hall
  { x: 50, y: 15, w: 1, h: 3, orientation: 'v', floorStyle: 'stone-tile' }, // Main Hall <-> Social Lounge
  { x: 57, y: 15, w: 1, h: 3, orientation: 'v', floorStyle: 'terracotta-tile' }, // Social Lounge <-> East Patio
  { x: 17, y: 15, w: 1, h: 3, orientation: 'v', floorStyle: 'cream-grid' }, // Reading Pods <-> Main Hall (upper)
  { x: 17, y: 24, w: 1, h: 2, orientation: 'v', floorStyle: 'slate' }, // Reading Pods <-> Main Hall (lower)
  { x: 10, y: 17, w: 1, h: 3, orientation: 'v', floorStyle: 'cream-grid' }, // Reading Pods <-> West Patio
  { x: 24, y: 26, w: 3, h: 2, orientation: 'h', floorStyle: 'stone-tile', floorStyleSouth: 'patio' }, // Main Hall <-> Bottom Patio
  { x: 34, y: 26, w: 3, h: 2, orientation: 'h', floorStyle: 'stone-tile', floorStyleSouth: 'cream-grid' }, // Main Hall <-> Creative Department
]

export const OUTDOOR_TREES = [
  // Existing inner garden trees
  { x: 2, y: 3 },
  { x: 7, y: 6 },
  { x: 13, y: 4 },
  { x: 4, y: 11 },
  { x: 7, y: 18 },
  { x: 3, y: 26 },
  { x: 8, y: 32 },
  { x: 16, y: 33 },
  { x: 47, y: 2 },
  { x: 55, y: 4 },
  { x: 60, y: 8 },
  { x: 60, y: 16 },
  { x: 59, y: 26 },
  { x: 53, y: 31 },
  { x: 49, y: 34 },
  // Expanded Top Garden Grove (y: -4..-2)
  { x: -4, y: -3 }, { x: 4, y: -4 }, { x: 12, y: -3 }, { x: 20, y: -4 },
  { x: 28, y: -3 }, { x: 36, y: -4 }, { x: 44, y: -3 }, { x: 52, y: -4 },
  { x: 60, y: -3 }, { x: 67, y: -3 },
  // Expanded Bottom Garden Grove (y: 39..41)
  { x: -4, y: 40 }, { x: 4, y: 41 }, { x: 12, y: 40 }, { x: 22, y: 41 },
  { x: 32, y: 40 }, { x: 42, y: 41 }, { x: 52, y: 40 }, { x: 62, y: 41 }, { x: 67, y: 39 },
  // Expanded Left Garden Grove (x: -5..-2)
  { x: -4, y: 4 }, { x: -3, y: 12 }, { x: -5, y: 20 }, { x: -3, y: 29 }, { x: -4, y: 35 },
  // Expanded Right Garden Grove (x: 65..68)
  { x: 66, y: 4 }, { x: 67, y: 12 }, { x: 66, y: 21 }, { x: 67, y: 30 }, { x: 66, y: 35 },
]

export const OUTDOOR_BUSHES = [
  // Existing inner garden bushes
  { x: 1, y: 7 },
  { x: 11, y: 8 },
  { x: 15, y: 2 },
  { x: 2, y: 15 },
  { x: 2, y: 23 },
  { x: 6, y: 28 },
  { x: 14, y: 31 },
  { x: 19, y: 34 },
  { x: 49, y: 29 },
  { x: 51, y: 27 },
  { x: 58, y: 23 },
  { x: 53, y: 6 },
  { x: 45, y: 4 },
  // Expanded perimeter bushes (top, bottom, left, right)
  { x: -2, y: -2 }, { x: 8, y: -2 }, { x: 24, y: -2 }, { x: 40, y: -2 }, { x: 57, y: -2 }, { x: 65, y: -2 },
  { x: -2, y: 39 }, { x: 10, y: 39 }, { x: 28, y: 39 }, { x: 46, y: 39 }, { x: 60, y: 39 },
  { x: -4, y: 8 }, { x: -3, y: 16 }, { x: -4, y: 25 }, { x: -3, y: 33 },
  { x: 65, y: 9 }, { x: 66, y: 17 }, { x: 65, y: 26 }, { x: 66, y: 33 },
]

export const OUTDOOR_FLOWERS = [
  // Existing inner garden flowers
  { x: 5, y: 3 },
  { x: 10, y: 5 },
  { x: 15, y: 9 },
  { x: 3, y: 12 },
  { x: 8, y: 25 },
  { x: 12, y: 34 },
  { x: 25, y: 34 },
  { x: 49, y: 30 },
  { x: 56, y: 28 },
  { x: 61, y: 23 },
  { x: 58, y: 10 },
  { x: 51, y: 4 },
  // Expanded perimeter wildflowers
  { x: -2, y: -3 }, { x: 6, y: -2 }, { x: 16, y: -2 }, { x: 32, y: -3 }, { x: 48, y: -2 }, { x: 63, y: -2 },
  { x: -1, y: 40 }, { x: 7, y: 40 }, { x: 20, y: 39 }, { x: 37, y: 40 }, { x: 54, y: 40 }, { x: 65, y: 40 },
  { x: -3, y: 6 }, { x: -2, y: 19 }, { x: -3, y: 28 },
  { x: 65, y: 7 }, { x: 66, y: 14 }, { x: 65, y: 23 },
]

/**
 * Architectural wall segments with open doorways connecting every wing and patio.
 * `exterior: true` renders masonry brick + multi-pane windows on south-facing walls.
 */
export const WALL_SEGMENTS = [
  // Developer Room (17..30, 1..12) — 2-tile tall 2.5D horizontal walls, 1-tile side aisles at x=18 & x=29
  { x: 17, y: 1, w: 14, h: 2, windows: [19, 26] },
  { x: 17, y: 3, w: 1, h: 8 },
  { x: 30, y: 3, w: 1, h: 8 },
  // Divider Developer Room <-> Main Hall (2-tile tall doorway at x: 23..24)
  { x: 17, y: 11, w: 6, h: 2, windows: [19], doorRight: true },
  { x: 25, y: 11, w: 6, h: 2, doorLeft: true },

  // Cafeteria (31..43, 2..12)
  { x: 31, y: 2, w: 13, h: 2 },
  { x: 43, y: 4, w: 1, h: 7 },
  // Divider Cafeteria <-> Main Hall (door at x: 33..35)
  { x: 31, y: 11, w: 2, h: 2, doorRight: true },
  { x: 36, y: 11, w: 8, h: 2, doorLeft: true },

  // Quiet Focus Nook (44..50, 5..12)
  { x: 44, y: 5, w: 7, h: 2, windows: [46] },
  { x: 50, y: 7, w: 1, h: 4 },
  // Divider Focus Nook <-> Main Hall (door at x: 46..47)
  { x: 44, y: 11, w: 2, h: 2, doorRight: true },
  { x: 48, y: 11, w: 3, h: 2, doorLeft: true },

  // Social Lounge (51..57, 7..25)
  { x: 51, y: 7, w: 7, h: 2 },
  { x: 57, y: 9, w: 1, h: 6 }, // East Patio Door at y: 15..17
  { x: 57, y: 18, w: 1, h: 6 },
  { x: 51, y: 24, w: 7, h: 2, exterior: true, windows: [53] },
  // Divider Main Hall <-> Social Lounge (door at y: 15..17)
  { x: 50, y: 11, w: 1, h: 4 },
  { x: 50, y: 18, w: 1, h: 8 },

  // Reading Pods (10..17, 11..30)
  { x: 10, y: 11, w: 8, h: 2, windows: [13] },
  { x: 10, y: 13, w: 1, h: 4 }, // Left Patio Door at y: 17..19
  { x: 10, y: 20, w: 1, h: 9 },
  { x: 10, y: 29, w: 8, h: 2, exterior: true, windows: [12] },
  // Divider Reading Pods <-> Executive Office (solid wall, no upper doorway)
  { x: 11, y: 20, w: 6, h: 2 },
  // Divider Reading Pods <-> Main Hall (doors at y: 15..17 & y: 24..25)
  { x: 17, y: 13, w: 1, h: 2 },
  { x: 17, y: 18, w: 1, h: 6 },
  { x: 17, y: 26, w: 1, h: 3 },

  // Main Hall Bottom Exterior Wall & Team Room B Divider (2-tile tall at y: 26..27)
  { x: 18, y: 26, w: 6, h: 2, exterior: true, windows: [19], doorRight: true },
  { x: 27, y: 26, w: 4, h: 2, exterior: true, windows: [28], doorLeft: true },
  // Divider Main Hall <-> Creative Department (door at x: 34..36)
  { x: 31, y: 26, w: 3, h: 2, doorRight: true },
  { x: 37, y: 26, w: 10, h: 2, doorLeft: true },
  { x: 47, y: 26, w: 4, h: 2, exterior: true, windows: [48] },

  // Creative Department (31..46, 28..37 — compact 3x3 face-to-face cubicle pod)
  { x: 31, y: 28, w: 1, h: 8 },
  { x: 46, y: 28, w: 1, h: 8 },
  { x: 31, y: 36, w: 16, h: 2, exterior: true, windows: [34, 41] },
]

/**
 * Declarative furniture & decor layout across all wings and outdoor patios.
 */
export const OFFICE_FURNITURE = [
  // Outdoor Patio Benches (2-seat benches, sittable)
  { type: 'bench', x: 5, y: 15, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 8, y: 15, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 5, y: 21, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 8, y: 21, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 21, y: 31, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 27, y: 31, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 58, y: 13, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 61, y: 13, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 58, y: 19, w: 2, h: 1, solid: false, faceDir: 'down' },
  { type: 'bench', x: 61, y: 19, w: 2, h: 1, solid: false, faceDir: 'down' },

  // Developer Room (Top-Left: 2 rows x 4 dual-monitor workstations = 8 stations)
  { type: 'wallClock', x: 21, y: 1, w: 1, h: 2, solid: false },
  { type: 'whiteboard', x: 22, y: 1, w: 3, h: 2, solid: false },
  { type: 'rug', x: 19, y: 4, w: 4, h: 6, solid: false, color: 0x3f4c63 },
  { type: 'rug', x: 25, y: 4, w: 4, h: 6, solid: false, color: 0x3f4c63 },
  // Top Row (4 developer desks + chairs)
  { type: 'devDesk', x: 19, y: 4, w: 2, h: 1, solid: true, variant: 'ide', seatTile: { x: 19, y: 5, faceDir: 'up' } },
  { type: 'devChair', x: 19, y: 5, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'devDesk', x: 21, y: 4, w: 2, h: 1, solid: true, variant: 'terminal', seatTile: { x: 21, y: 5, faceDir: 'up' } },
  { type: 'devChair', x: 21, y: 5, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'devDesk', x: 25, y: 4, w: 2, h: 1, solid: true, variant: 'devops', seatTile: { x: 25, y: 5, faceDir: 'up' } },
  { type: 'devChair', x: 25, y: 5, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'devDesk', x: 27, y: 4, w: 2, h: 1, solid: true, variant: 'ide', seatTile: { x: 27, y: 5, faceDir: 'up' } },
  { type: 'devChair', x: 27, y: 5, w: 1, h: 1, solid: false, faceDir: 'up' },
  // Bottom Row (4 developer desks + chairs)
  { type: 'devDesk', x: 19, y: 7, w: 2, h: 1, solid: true, variant: 'devops', seatTile: { x: 19, y: 8, faceDir: 'up' } },
  { type: 'devChair', x: 19, y: 8, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'devDesk', x: 21, y: 7, w: 2, h: 1, solid: true, variant: 'ide', seatTile: { x: 21, y: 8, faceDir: 'up' } },
  { type: 'devChair', x: 21, y: 8, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'devDesk', x: 25, y: 7, w: 2, h: 1, solid: true, variant: 'terminal', seatTile: { x: 25, y: 8, faceDir: 'up' } },
  { type: 'devChair', x: 25, y: 8, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'devDesk', x: 27, y: 7, w: 2, h: 1, solid: true, variant: 'devops', seatTile: { x: 27, y: 8, faceDir: 'up' } },
  { type: 'devChair', x: 27, y: 8, w: 1, h: 1, solid: false, faceDir: 'up' },
  // Corner tech decor in Developer Room
  { type: 'plant', x: 19, y: 10, w: 1, h: 1, solid: true },
  { type: 'lamp', x: 28, y: 10, w: 1, h: 1, solid: true, variant: 'blue' },

  // Cafeteria (Top-Center)
  { type: 'vending', x: 31, y: 3, w: 2, h: 2, solid: true },
  { type: 'vending', x: 33, y: 3, w: 2, h: 2, solid: true },
  { type: 'coffeeBar', x: 35, y: 3, w: 3, h: 2, solid: true },
  { type: 'bookshelf', x: 39, y: 3, w: 2, h: 2, solid: true },
  { type: 'watercooler', x: 41, y: 4, w: 1, h: 1, solid: true },
  { type: 'diningTable', x: 31, y: 7, w: 5, h: 2, solid: true },
  { type: 'diningTable', x: 37, y: 7, w: 5, h: 2, solid: true },
  { type: 'orangeChair', x: 32, y: 6, w: 1, h: 1, solid: false, faceDir: 'down' },
  { type: 'orangeChair', x: 34, y: 6, w: 1, h: 1, solid: false, faceDir: 'down' },
  { type: 'orangeChair', x: 32, y: 9, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'orangeChair', x: 34, y: 9, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'orangeChair', x: 38, y: 6, w: 1, h: 1, solid: false, faceDir: 'down' },
  { type: 'orangeChair', x: 40, y: 6, w: 1, h: 1, solid: false, faceDir: 'down' },
  { type: 'orangeChair', x: 38, y: 9, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'orangeChair', x: 40, y: 9, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'lamp', x: 42, y: 5, w: 1, h: 1, solid: true, variant: 'red' },

  // Quiet Focus Nook (Top-Right)
  { type: 'rug', x: 45, y: 8, w: 4, h: 3, solid: false, color: 0xb55a52 },
  { type: 'sofa', x: 46, y: 7, w: 2, h: 2, solid: false, faceDir: 'down' },
  { type: 'plant', x: 44, y: 7, w: 1, h: 1, solid: true },
  { type: 'plant', x: 49, y: 7, w: 1, h: 1, solid: true },

  // Social Lounge (Far-Right)
  { type: 'rug', x: 52, y: 12, w: 4, h: 5, solid: false, color: 0xc8a45c },
  { type: 'coffeeTable', x: 53, y: 14, w: 2, h: 1, solid: true },
  { type: 'armchair', x: 52, y: 12, w: 1, h: 1, solid: false, color: 0x8c78b3, faceDir: 'down' },
  { type: 'armchair', x: 55, y: 12, w: 1, h: 1, solid: false, color: 0xd2b360, faceDir: 'down' },
  { type: 'armchair', x: 52, y: 16, w: 1, h: 1, solid: false, color: 0x4ea398, faceDir: 'up' },
  { type: 'armchair', x: 55, y: 16, w: 1, h: 1, solid: false, color: 0xc46058, faceDir: 'up' },
  { type: 'lamp', x: 51, y: 9, w: 1, h: 1, solid: true, variant: 'red' },
  { type: 'plant', x: 56, y: 9, w: 1, h: 1, solid: true },
  { type: 'plant', x: 51, y: 13, w: 1, h: 1, solid: true },

  // Reading Pods (Far-Left Upper)
  { type: 'rug', x: 12, y: 15, w: 4, h: 4, solid: false, color: 0xb55a52 },
  { type: 'coffeeTable', x: 13, y: 16, w: 2, h: 1, solid: true },
  { type: 'swivelChair', x: 12, y: 16, w: 1, h: 1, solid: false, faceDir: 'right' },
  { type: 'swivelChair', x: 15, y: 16, w: 1, h: 1, solid: false, faceDir: 'left' },

  // Executive Office (Far-Left Lower: Dark Luxury Boss Suite)
  { type: 'wallArt', x: 14, y: 20, w: 2, h: 2, solid: false },
  { type: 'rug', x: 11, y: 23, w: 6, h: 5, solid: false, color: 0x4a1d24 },
  { type: 'bookshelf', x: 11, y: 21, w: 2, h: 2, solid: true },
  { type: 'lamp', x: 16, y: 22, w: 1, h: 1, solid: true, variant: 'red' },
  { type: 'devChair', x: 13.5, y: 24, w: 1, h: 1, solid: false, faceDir: 'down' },
  { type: 'executiveDesk', x: 12, y: 25, w: 4, h: 2, solid: true, seatTile: { x: 13.5, y: 24, faceDir: 'down' } },
  { type: 'swivelChair', x: 13.5, y: 27, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'plant', x: 11, y: 28, w: 1, h: 1, solid: true },

  // Main Hall Left Cubicle Island (2 rows x 3 desks)
  { type: 'cubicle', deskId: 'desk-a1', label: 'Desk A1', x: 20, y: 14, w: 3, h: 2, solid: true, variant: 'code', seatTile: { x: 21, y: 16, faceDir: 'up' } },
  { type: 'swivelChair', x: 21, y: 16, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-a2', label: 'Desk A2', x: 23, y: 14, w: 3, h: 2, solid: true, variant: 'green', seatTile: { x: 24, y: 16, faceDir: 'up' } },
  { type: 'swivelChair', x: 24, y: 16, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-a3', label: 'Desk A3', x: 26, y: 14, w: 3, h: 2, solid: true, variant: 'white', seatTile: { x: 27, y: 16, faceDir: 'up' } },
  { type: 'swivelChair', x: 27, y: 16, w: 1, h: 1, solid: false, faceDir: 'up' },

  { type: 'cubicle', deskId: 'desk-a4', label: 'Desk A4', x: 20, y: 19, w: 3, h: 2, solid: true, variant: 'code', seatTile: { x: 21, y: 21, faceDir: 'up' } },
  { type: 'swivelChair', x: 21, y: 21, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-a5', label: 'Desk A5', x: 23, y: 19, w: 3, h: 2, solid: true, variant: 'green', seatTile: { x: 24, y: 21, faceDir: 'up' } },
  { type: 'swivelChair', x: 24, y: 21, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-a6', label: 'Desk A6', x: 26, y: 19, w: 3, h: 2, solid: true, variant: 'blue', seatTile: { x: 27, y: 21, faceDir: 'up' } },
  { type: 'swivelChair', x: 27, y: 21, w: 1, h: 1, solid: false, faceDir: 'up' },

  // Main Hall Right Cubicle Island (2 rows x 3 desks)
  { type: 'cubicle', deskId: 'desk-b1', label: 'Desk B1', x: 37, y: 14, w: 3, h: 2, solid: true, variant: 'white', seatTile: { x: 38, y: 16, faceDir: 'up' } },
  { type: 'swivelChair', x: 38, y: 16, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-b2', label: 'Desk B2', x: 40, y: 14, w: 3, h: 2, solid: true, variant: 'blue', seatTile: { x: 41, y: 16, faceDir: 'up' } },
  { type: 'swivelChair', x: 41, y: 16, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-b3', label: 'Desk B3', x: 43, y: 14, w: 3, h: 2, solid: true, variant: 'green', seatTile: { x: 44, y: 16, faceDir: 'up' } },
  { type: 'swivelChair', x: 44, y: 16, w: 1, h: 1, solid: false, faceDir: 'up' },

  { type: 'cubicle', deskId: 'desk-b4', label: 'Desk B4', x: 37, y: 19, w: 3, h: 2, solid: true, variant: 'code', seatTile: { x: 38, y: 21, faceDir: 'up' } },
  { type: 'swivelChair', x: 38, y: 21, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-b5', label: 'Desk B5', x: 40, y: 19, w: 3, h: 2, solid: true, variant: 'green', seatTile: { x: 41, y: 21, faceDir: 'up' } },
  { type: 'swivelChair', x: 41, y: 21, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-b6', label: 'Desk B6', x: 43, y: 19, w: 3, h: 2, solid: true, variant: 'white', seatTile: { x: 44, y: 21, faceDir: 'up' } },
  { type: 'swivelChair', x: 44, y: 21, w: 1, h: 1, solid: false, faceDir: 'up' },

  // Main Hall Decor, Screens, Pop-Art Posters, Bookshelf & Lower Casual Nook
  { type: 'watercooler', x: 26, y: 12, w: 1, h: 1, solid: true },
  { type: 'wallMonitor', x: 27, y: 11, w: 2, h: 2, solid: false },
  { type: 'wallArt', x: 29, y: 11, w: 1, h: 2, solid: false },
  { type: 'noticeBoard', x: 31, y: 11, w: 2, h: 2, solid: false },
  { type: 'wallMonitor', x: 39, y: 11, w: 2, h: 2, solid: false },
  { type: 'bookshelf', x: 42, y: 11, w: 2, h: 2, solid: true },
  { type: 'watercooler', x: 45, y: 12, w: 1, h: 1, solid: true },
  { type: 'lamp', x: 18, y: 13, w: 1, h: 1, solid: true, variant: 'red' },
  { type: 'lamp', x: 49, y: 22, w: 1, h: 1, solid: true, variant: 'red' },
  { type: 'plant', x: 18, y: 16, w: 1, h: 1, solid: true },
  { type: 'plant', x: 18, y: 22, w: 1, h: 1, solid: true },
  { type: 'plant', x: 30, y: 24, w: 1, h: 1, solid: true },
  { type: 'plant', x: 49, y: 12, w: 1, h: 1, solid: true },
  { type: 'rug', x: 36, y: 23, w: 5, h: 3, solid: false, color: 0x8978b0 },
  { type: 'coffeeTable', x: 37, y: 24, w: 3, h: 1, solid: true },
  { type: 'armchair', x: 36, y: 24, w: 1, h: 1, solid: false, color: 0x4ea398, faceDir: 'right' },
  { type: 'armchair', x: 40, y: 24, w: 1, h: 1, solid: false, color: 0xd2b360, faceDir: 'left' },

  // Creative Department (Bottom-Center: compact 3x3 face-to-face Main Hall-style cubicle pod)
  { type: 'wallArt', x: 32, y: 26, w: 1, h: 2, solid: false },
  { type: 'noticeBoard', x: 38, y: 26, w: 2, h: 2, solid: false },
  { type: 'wallMonitor', x: 40, y: 26, w: 2, h: 2, solid: false },
  { type: 'wallArt', x: 43, y: 26, w: 1, h: 2, solid: false },
  // Studio Creative Rugs
  { type: 'rug', x: 33, y: 29, w: 6, h: 6, solid: false, color: 0x6d54a8 },
  { type: 'rug', x: 39, y: 29, w: 6, h: 6, solid: false, color: 0x168073 },
  // Row 1 Creative Cubicles (facing DOWN, chairs on north side at y=29)
  { type: 'swivelChair', x: 35, y: 29, w: 1, h: 1, solid: false, faceDir: 'down' },
  { type: 'cubicle', deskId: 'desk-c1', label: 'Creative 1', x: 34, y: 30, w: 3, h: 2, solid: true, variant: 'blue', facing: 'down', seatTile: { x: 35, y: 29, faceDir: 'down' } },
  { type: 'swivelChair', x: 38, y: 29, w: 1, h: 1, solid: false, faceDir: 'down' },
  { type: 'cubicle', deskId: 'desk-c2', label: 'Creative 2', x: 37, y: 30, w: 3, h: 2, solid: true, variant: 'green', facing: 'down', seatTile: { x: 38, y: 29, faceDir: 'down' } },
  { type: 'swivelChair', x: 41, y: 29, w: 1, h: 1, solid: false, faceDir: 'down' },
  { type: 'cubicle', deskId: 'desk-c3', label: 'Creative 3', x: 40, y: 30, w: 3, h: 2, solid: true, variant: 'white', facing: 'down', seatTile: { x: 41, y: 29, faceDir: 'down' } },
  // Row 2 Creative Cubicles (facing UP, back-to-back with Row 1, chairs on south side at y=34)
  { type: 'cubicle', deskId: 'desk-c4', label: 'Creative 4', x: 34, y: 32, w: 3, h: 2, solid: true, variant: 'code', facing: 'up', seatTile: { x: 35, y: 34, faceDir: 'up' } },
  { type: 'swivelChair', x: 35, y: 34, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-c5', label: 'Creative 5', x: 37, y: 32, w: 3, h: 2, solid: true, variant: 'green', facing: 'up', seatTile: { x: 38, y: 34, faceDir: 'up' } },
  { type: 'swivelChair', x: 38, y: 34, w: 1, h: 1, solid: false, faceDir: 'up' },
  { type: 'cubicle', deskId: 'desk-c6', label: 'Creative 6', x: 40, y: 32, w: 3, h: 2, solid: true, variant: 'blue', facing: 'up', seatTile: { x: 41, y: 34, faceDir: 'up' } },
  { type: 'swivelChair', x: 41, y: 34, w: 1, h: 1, solid: false, faceDir: 'up' },
  // Corner Studio Decor (plants, lamps & watercooler)
  { type: 'plant', x: 32, y: 28, w: 1, h: 1, solid: true },
  { type: 'lamp', x: 45, y: 28, w: 1, h: 1, solid: true, variant: 'blue' },
  { type: 'watercooler', x: 45, y: 31, w: 1, h: 1, solid: true },
  { type: 'plant', x: 32, y: 35, w: 1, h: 1, solid: true },
  { type: 'lamp', x: 45, y: 35, w: 1, h: 1, solid: true, variant: 'red' },
]

export function getZoneAtPixel(pixelX, pixelY) {
  const tileX = Math.floor(pixelX / TILE_SIZE)
  const tileY = Math.floor(pixelY / TILE_SIZE)

  for (const zone of OFFICE_ZONES) {
    if (zone.isOutdoorFallback) continue
    const { x1, y1, x2, y2 } = zone.bounds
    if (tileX >= x1 && tileX <= x2 && tileY >= y1 && tileY <= y2) {
      return zone
    }
  }
  return OFFICE_ZONES[OFFICE_ZONES.length - 1]
}

export function buildCollisionGrid() {
  const grid = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(false))

  const markRect = (x, y, w, h) => {
    for (let row = y; row < y + h; row += 1) {
      for (let col = x; col < x + w; col += 1) {
        if (row >= 0 && row < MAP_ROWS && col >= 0 && col < MAP_COLS) {
          grid[row][col] = true
        }
      }
    }
  }

  WALL_SEGMENTS.forEach((wall) => markRect(wall.x, wall.y, wall.w, wall.h))
  OFFICE_FURNITURE.forEach((item) => {
    if (item.type === 'sofa' && item.h >= 2) {
      // Keep sofa backrest top row solid while the lower seat cushion row is walkable & sittable
      markRect(item.x, item.y, item.w, 1)
    } else if (item.solid) {
      markRect(item.x, item.y, item.w, item.h)
    }
  })
  OUTDOOR_TREES.forEach((tree) => markRect(tree.x, tree.y, 1, 1))
  OUTDOOR_BUSHES.forEach((bush) => markRect(bush.x, bush.y, 1, 1))

  return grid
}
