import {
  MAP_COLS,
  MAP_ROWS,
  WALL_SEGMENTS,
  OFFICE_FURNITURE,
  OUTDOOR_PATIOS,
  OUTDOOR_TREES,
  OUTDOOR_BUSHES,
} from './officeMapConfig'

const STORAGE_KEY = 'grove_vo_custom_layout_v3'

export const EDITABLE_ORNAMENT_CATALOG = [
  { id: 'plant', label: 'Pot Bunga', emoji: '🪴', type: 'plant', w: 1, h: 1, solid: true },
  { id: 'lamp_red', label: 'Lampu Merah', emoji: '🏮', type: 'lamp', variant: 'red', w: 1, h: 1, solid: true },
  { id: 'lamp_blue', label: 'Lampu Biru', emoji: '💡', type: 'lamp', variant: 'blue', w: 1, h: 1, solid: true },
  { id: 'wallArt', label: 'Lukisan', emoji: '🖼️', type: 'wallArt', w: 1, h: 2, solid: false },
  { id: 'noticeBoard', label: 'Moodboard', emoji: '📌', type: 'noticeBoard', w: 2, h: 2, solid: false },
  { id: 'wallClock', label: 'Jam Dinding', emoji: '🕒', type: 'wallClock', w: 1, h: 2, solid: false },
  { id: 'wallMonitor', label: 'Monitor Dinding', emoji: '📺', type: 'wallMonitor', w: 2, h: 2, solid: false },
  { id: 'watercooler', label: 'Watercooler', emoji: '🚰', type: 'watercooler', w: 1, h: 1, solid: true },
  { id: 'bookshelf', label: 'Rak Buku', emoji: '📚', type: 'bookshelf', w: 2, h: 2, solid: true },
  { id: 'rug_purple', label: 'Karpet Ungu', emoji: '🟣', type: 'rug', color: 0x6d54a8, w: 3, h: 3, solid: false },
  { id: 'rug_teal', label: 'Karpet Teal', emoji: '🟢', type: 'rug', color: 0x168073, w: 3, h: 3, solid: false },
  { id: 'bench', label: 'Bangku Taman', emoji: '🪑', type: 'bench', w: 2, h: 1, solid: false, faceDir: 'down' },
]

export const WALL_PRESETS = [
  { id: 'wall_v', label: 'Tembok Vertikal (1×4)', w: 1, h: 4, exterior: false },
  { id: 'wall_h', label: 'Tembok Putih (3×2)', w: 3, h: 2, exterior: false },
  { id: 'wall_ext', label: 'Tembok Bata (3×2)', w: 3, h: 2, exterior: true },
]

export const PATIO_MODES = [
  { id: 'patio_paint', label: '+ Tambah Patio (1×1)' },
  { id: 'patio_erase', label: 'Hapus Patio (1×1)' },
]

export const FLOOR_STYLE_OPTIONS = [
  { id: 'cream-grid', label: 'Cream Studio', swatch: '#ebe6d8' },
  { id: 'wood-plank', label: 'Kayu Hangat', swatch: '#c6a276' },
  { id: 'stone-tile', label: 'Batu Modern', swatch: '#b9bec7' },
  { id: 'terracotta-tile', label: 'Terracotta', swatch: '#c97b5d' },
  { id: 'slate', label: 'Slate Abu', swatch: '#596370' },
  { id: 'executive-dark', label: 'Dark Executive', swatch: '#222831' },
]

export const CARPET_COLOR_PRESETS = [
  { id: 'violet', label: 'Ungu Studio', hex: 0x6d54a8, css: '#6d54a8' },
  { id: 'teal', label: 'Teal Creative', hex: 0x168073, css: '#168073' },
  { id: 'forest', label: 'Grove Forest', hex: 0x17402f, css: '#17402f' },
  { id: 'lime', label: 'Acid Olive', hex: 0x65a30d, css: '#65a30d' },
  { id: 'coral', label: 'Coral Warm', hex: 0xb55a52, css: '#b55a52' },
  { id: 'amber', label: 'Amber Gold', hex: 0xc8a45c, css: '#c8a45c' },
  { id: 'slate', label: 'Indigo Slate', hex: 0x3f4c63, css: '#3f4c63' },
  { id: 'burgundy', label: 'Velvet Wine', hex: 0x4a1d24, css: '#4a1d24' },
]

export const FURNITURE_LABELS = {
  plant: 'Pot Bunga',
  lamp: 'Lampu Studio',
  wallArt: 'Lukisan Dinding',
  noticeBoard: 'Moodboard / Pinboard',
  wallClock: 'Jam Dinding',
  wallMonitor: 'Monitor Dinding',
  watercooler: 'Watercooler',
  bookshelf: 'Rak Buku',
  rug: 'Karpet',
  coffeeTable: 'Meja Kopi',
  vending: 'Vending Machine',
  coffeeBar: 'Coffee Bar',
  whiteboard: 'Whiteboard',
  cubicle: 'Meja Cubicle',
  devDesk: 'Meja Developer',
  creativeDesk: 'Meja Creative',
  executiveDesk: 'Meja Executive',
  diningTable: 'Meja Makan',
  swivelChair: 'Kursi Putar',
  orangeChair: 'Kursi Oranye',
  devChair: 'Kursi Dev',
  armchair: 'Armchair',
  sofa: 'Sofa',
  bench: 'Bangku Taman',
}

function cloneArray(arr) {
  return JSON.parse(JSON.stringify(arr))
}

export function getDefaultLayout() {
  return {
    walls: cloneArray(WALL_SEGMENTS),
    furniture: cloneArray(OFFICE_FURNITURE),
    zoneFloors: {},
    patios: cloneArray(OUTDOOR_PATIOS),
  }
}

export function loadSavedLayout() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return getDefaultLayout()
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed?.walls) && Array.isArray(parsed?.furniture)) {
      return {
        walls: parsed.walls,
        furniture: parsed.furniture,
        zoneFloors: parsed?.zoneFloors && typeof parsed.zoneFloors === 'object' ? parsed.zoneFloors : {},
        patios: Array.isArray(parsed?.patios) ? parsed.patios : cloneArray(OUTDOOR_PATIOS),
      }
    }
  } catch {
    // ignore storage parse error
  }
  return getDefaultLayout()
}

export function saveCustomLayout({ walls, furniture, zoneFloors = {}, patios = [] }) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ walls, furniture, zoneFloors, patios, updatedAt: new Date().toISOString() })
    )
  } catch {
    // ignore quota error
  }
}

export function clearSavedLayout() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function buildCollisionGridFrom(walls = WALL_SEGMENTS, furniture = OFFICE_FURNITURE) {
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

  walls.forEach((wall) => markRect(wall.x, wall.y, wall.w, wall.h))
  furniture.forEach((item) => {
    if (item.type === 'sofa' && item.h >= 2) {
      markRect(item.x, item.y, item.w, 1)
    } else if (item.solid) {
      markRect(item.x, item.y, item.w, item.h)
    }
  })
  OUTDOOR_TREES.forEach((tree) => markRect(tree.x, tree.y, 1, 1))
  OUTDOOR_BUSHES.forEach((bush) => markRect(bush.x, bush.y, 1, 1))

  return grid
}
