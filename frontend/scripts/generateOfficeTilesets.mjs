import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.resolve(__dirname, '../public/assets/office')
fs.mkdirSync(OUT_DIR, { recursive: true })

// --- Minimal 32-bit RGBA PNG Encoder (no external dependencies) ---
const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const lenBuf = Buffer.alloc(4)
  lenBuf.writeUInt32BE(data.length, 0)
  const crcBuf = Buffer.alloc(4)
  const combined = Buffer.concat([typeBuf, data])
  crcBuf.writeUInt32BE(crc32(combined), 0)
  return Buffer.concat([lenBuf, combined, crcBuf])
}

function encodePng(width, height, rgbaBuffer) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0 // filter: None
    rgbaBuffer.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }

  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

function parseColor(color) {
  if (color.startsWith('#')) {
    const hex = color.slice(1)
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
      255,
    ]
  }
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
  if (m) {
    return [
      Number(m[1]),
      Number(m[2]),
      Number(m[3]),
      m[4] !== undefined ? Math.round(Number(m[4]) * 255) : 255,
    ]
  }
  return [0, 0, 0, 255]
}

function createSurface(width, height, scale = 2) {
  const buf = Buffer.alloc(width * height * 4)

  const px = (gx, gy, gw, gh, color) => {
    const [r, g, b, a] = parseColor(color)
    const x0 = Math.max(0, Math.floor(gx * scale))
    const y0 = Math.max(0, Math.floor(gy * scale))
    const x1 = Math.min(width, Math.floor((gx + gw) * scale))
    const y1 = Math.min(height, Math.floor((gy + gh) * scale))

    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const idx = (y * width + x) * 4
        if (a === 255) {
          buf[idx] = r
          buf[idx + 1] = g
          buf[idx + 2] = b
          buf[idx + 3] = 255
        } else if (a > 0) {
          const alpha = a / 255
          const inv = 1 - alpha
          buf[idx] = Math.round(r * alpha + buf[idx] * inv)
          buf[idx + 1] = Math.round(g * alpha + buf[idx + 1] * inv)
          buf[idx + 2] = Math.round(b * alpha + buf[idx + 2] * inv)
          buf[idx + 3] = Math.min(255, buf[idx + 3] + a)
        }
      }
    }
  }

  return { width, height, buf, px }
}

function writeAsset(filename, width, height, drawFn) {
  const surface = createSurface(width, height, 2)
  drawFn(surface.px)
  const png = encodePng(width, height, surface.buf)
  fs.writeFileSync(path.join(OUT_DIR, filename), png)
}

const OUTLINE = '#3a3d45'

// 1. Environment Tiles
writeAsset('vo_grass_day.png', 64, 64, (px) => {
  px(0, 0, 32, 32, '#5e8260')
  ;[
    [3, 4, '#547657'],
    [4, 3, '#6b8f6c'],
    [14, 7, '#547657'],
    [25, 5, '#6b8f6c'],
    [9, 15, '#547657'],
    [10, 14, '#6b8f6c'],
    [21, 18, '#547657'],
    [5, 26, '#6b8f6c'],
    [17, 27, '#547657'],
    [28, 24, '#547657'],
    [29, 23, '#6b8f6c'],
    [12, 22, '#dce6d7'],
    [24, 11, '#dce6d7'],
  ].forEach(([x, y, c]) => px(x, y, 1, 1, c))
})

writeAsset('vo_grass_night.png', 64, 64, (px) => {
  px(0, 0, 32, 32, '#283d2b')
  ;[
    [3, 4, '#213324'],
    [4, 3, '#324b36'],
    [14, 7, '#213324'],
    [21, 18, '#324b36'],
    [9, 15, '#213324'],
    [28, 24, '#324b36'],
  ].forEach(([x, y, c]) => px(x, y, 1, 1, c))
})

writeAsset('vo_patio_day.png', 32, 32, (px) => {
  px(0, 0, 16, 16, '#cfc8b8')
  px(0, 0, 16, 1, '#dbd5c7')
  px(0, 7, 16, 1, '#b3ac9d')
  px(0, 8, 16, 1, '#dbd5c7')
  px(0, 15, 16, 1, '#b3ac9d')
  px(7, 0, 1, 8, '#b3ac9d')
  px(15, 8, 1, 8, '#b3ac9d')
  px(3, 3, 1, 1, '#c5beae')
  px(11, 11, 1, 1, '#c5beae')
})

writeAsset('vo_patio_night.png', 32, 32, (px) => {
  px(0, 0, 16, 16, '#48453f')
  px(0, 7, 16, 1, '#36332e')
  px(0, 15, 16, 1, '#36332e')
  px(7, 0, 1, 8, '#36332e')
  px(15, 8, 1, 8, '#36332e')
})

const floorDefs = [
  ['vo_stone_day.png', '#a4aaad', '#92989b', '#aeb4b7'],
  ['vo_stone_night.png', '#2c3038', '#23272e', '#343942'],
  ['vo_cream_day.png', '#ece5d5', '#dbd3c1', '#f3ede0'],
  ['vo_cream_night.png', '#30343c', '#262a31', '#383d46'],
  ['vo_terracotta_day.png', '#b6948c', '#a07f77', '#c09f97'],
  ['vo_terracotta_night.png', '#3a2c2b', '#2e2221', '#453534'],
  ['vo_slate_day.png', '#8f999c', '#7e888b', '#9aa4a7'],
  ['vo_slate_night.png', '#252a30', '#1d2126', '#2e343b'],
]
floorDefs.forEach(([file, base, seam, hi]) => {
  writeAsset(file, 32, 32, (px) => {
    px(0, 0, 16, 16, base)
    px(0, 0, 15, 1, hi)
    px(0, 0, 1, 15, hi)
    px(0, 15, 16, 1, seam)
    px(15, 0, 1, 16, seam)
  })
})

writeAsset('vo_wood_day.png', 32, 32, (px) => {
  px(0, 0, 16, 16, '#ccb08a')
  px(0, 0, 16, 1, '#d6bc98')
  px(0, 7, 16, 1, '#b2956e')
  px(0, 8, 16, 1, '#d6bc98')
  px(0, 15, 16, 1, '#b2956e')
  px(5, 0, 1, 7, '#ba9d76')
  px(13, 8, 1, 7, '#ba9d76')
  px(9, 3, 3, 1, '#c3a67f')
  px(2, 11, 4, 1, '#c3a67f')
})

writeAsset('vo_wood_night.png', 32, 32, (px) => {
  px(0, 0, 16, 16, '#3e3226')
  px(0, 7, 16, 1, '#2c231a')
  px(0, 15, 16, 1, '#2c231a')
  px(5, 0, 1, 7, '#33281e')
  px(13, 8, 1, 7, '#33281e')
})

writeAsset('vo_carpet_day.png', 32, 32, (px) => {
  px(0, 0, 16, 16, '#7c897d')
  for (let y = 0; y < 16; y += 2) {
    for (let x = (y / 2) % 2; x < 16; x += 2) {
      px(x, y, 1, 1, '#758276')
    }
  }
})

writeAsset('vo_carpet_night.png', 32, 32, (px) => {
  px(0, 0, 16, 16, '#313a33')
  for (let y = 0; y < 16; y += 2) {
    for (let x = (y / 2) % 2; x < 16; x += 2) {
      px(x, y, 1, 1, '#2b332d')
    }
  }
})

// 2. Foliage & Outdoor Props
writeAsset('vo_tree.png', 64, 76, (px) => {
  px(8, 32, 16, 4, 'rgba(0,0,0,0.22)')
  px(10, 31, 12, 6, 'rgba(0,0,0,0.16)')
  px(13, 24, 6, 10, OUTLINE)
  px(14, 24, 4, 9, '#754c2e')
  px(14, 24, 2, 9, '#8c5d3c')
  px(9, 4, 14, 20, OUTLINE)
  px(5, 8, 22, 14, OUTLINE)
  px(4, 11, 24, 9, OUTLINE)
  px(7, 21, 18, 4, OUTLINE)
  px(6, 10, 20, 13, '#4c7241')
  px(8, 22, 16, 2, '#4c7241')
  px(9, 6, 14, 14, '#638e56')
  px(6, 11, 20, 8, '#638e56')
  px(10, 5, 11, 8, '#7aa66c')
  px(7, 10, 8, 5, '#7aa66c')
  px(17, 9, 7, 5, '#7aa66c')
  px(12, 6, 5, 3, '#8fb880')
  px(9, 11, 3, 2, '#8fb880')
})

writeAsset('vo_bush.png', 32, 32, (px) => {
  px(3, 12, 10, 3, 'rgba(0,0,0,0.16)')
  px(3, 5, 10, 8, OUTLINE)
  px(2, 7, 12, 5, OUTLINE)
  px(4, 4, 8, 8, '#4e7544')
  px(3, 7, 10, 4, '#4e7544')
  px(4, 5, 8, 5, '#659059')
  px(5, 5, 4, 3, '#7ca76e')
  px(10, 7, 2, 2, '#7ca76e')
})

writeAsset('vo_flower.png', 16, 16, (px) => {
  px(2, 5, 4, 2, '#537a4b')
  px(1, 4, 2, 2, '#628d59')
  px(5, 4, 2, 2, '#628d59')
  px(2, 3, 1, 1, '#e8dfad')
  px(5, 3, 1, 1, '#eef3eb')
})

// 3. Cubicles & Office Furniture (Warm oak + Cool lavender-slate desks)
;[
  ['vo_cubicle_blue.png', '#769bc2', '#c8dcf0', false],
  ['vo_cubicle_green.png', '#6fa188', '#cde5d8', false],
  ['vo_cubicle_white.png', '#e2e5ea', '#b6beca', false],
  ['vo_cubicle_code.png', '#475569', '#7aa4cc', false],
  ['vo_cubicle_cool_blue.png', '#769bc2', '#c8dcf0', true],
  ['vo_cubicle_cool_green.png', '#6fa188', '#cde5d8', true],
  ['vo_cubicle_cool_white.png', '#e2e5ea', '#b6beca', true],
  ['vo_cubicle_cool_code.png', '#475569', '#7aa4cc', true],
].forEach(([file, screenBg, screenAccent, isCool]) => {
  const deskMain = isCool ? '#c7c5d3' : '#ceb491'
  const deskHi = isCool ? '#d5d3e0' : '#dbc3a3'
  const deskApron = isCool ? '#9b99a8' : '#aa8e69'
  const deskDrawer = isCool ? '#838191' : '#947854'
  writeAsset(file, 96, 64, (px) => {
    px(1, 27, 46, 4, 'rgba(0,0,0,0.15)')
    px(0, 0, 48, 9, OUTLINE)
    px(1, 1, 46, 3, '#c8ccd6')
    px(1, 4, 46, 4, '#8b919e')
    px(45, 0, 3, 29, OUTLINE)
    px(46, 1, 1, 27, '#b5bac6')
    px(0, 0, 2, 29, OUTLINE)
    px(1, 1, 1, 27, '#8b919e')
    px(2, 8, 43, 19, OUTLINE)
    px(2, 9, 43, 14, deskMain)
    px(2, 9, 43, 2, deskHi)
    px(2, 23, 43, 4, deskApron)
    px(34, 24, 9, 2, deskDrawer)
    px(21, 15, 6, 3, '#475569')
    px(19, 17, 10, 1, '#64748b')
    px(16, 4, 16, 12, OUTLINE)
    px(17, 5, 14, 10, screenBg)
    px(18, 7, 8, 2, screenAccent)
    px(18, 10, 11, 1, screenAccent)
    px(18, 12, 6, 1, screenAccent)
    px(18, 19, 10, 3, '#e5e7eb')
    px(18, 20, 10, 1, '#9ca3af')
    px(30, 20, 2, 2, '#e5e7eb')
    px(5, 16, 4, 2, '#5b6270')
    px(5, 11, 1, 5, '#6e7685')
    px(5, 10, 5, 3, '#b87a4b')
    px(6, 11, 3, 1, '#e8d2a6')
    px(37, 15, 5, 4, '#9c6644')
    px(36, 11, 7, 5, '#4b784e')
    px(37, 10, 5, 4, '#629462')
    px(38, 10, 2, 2, '#8cb88a')
  })
})

writeAsset('vo_swivel_chair.png', 32, 32, (px) => {
  px(4, 13, 8, 2, 'rgba(0,0,0,0.22)')
  px(5, 12, 6, 2, OUTLINE)
  px(4, 13, 2, 1, '#334155')
  px(10, 13, 2, 1, '#334155')
  px(3, 2, 10, 10, OUTLINE)
  px(2, 5, 12, 5, OUTLINE)
  px(4, 3, 8, 5, '#5b6070')
  px(5, 3, 6, 2, '#71778a')
  px(4, 8, 8, 3, '#464a57')
  px(3, 6, 1, 3, '#373a45')
  px(12, 6, 1, 3, '#373a45')
})

writeAsset('vo_orange_chair.png', 32, 32, (px) => {
  px(4, 13, 8, 2, 'rgba(0,0,0,0.2)')
  px(3, 2, 10, 10, OUTLINE)
  px(2, 5, 12, 5, OUTLINE)
  px(4, 3, 8, 5, '#d97746')
  px(5, 3, 6, 2, '#eb9265')
  px(4, 8, 8, 3, '#b85c32')
  px(4, 12, 2, 2, '#43302b')
  px(10, 12, 2, 2, '#43302b')
})

writeAsset('vo_plant.png', 32, 40, (px) => {
  px(4, 17, 8, 2, 'rgba(0,0,0,0.16)')
  px(4, 12, 8, 6, OUTLINE)
  px(5, 13, 6, 4, '#a86b4c')
  px(5, 13, 2, 4, '#bf805e')
  px(3, 4, 10, 9, OUTLINE)
  px(2, 6, 12, 5, OUTLINE)
  px(4, 5, 8, 7, '#4c7548')
  px(3, 7, 10, 3, '#4c7548')
  px(4, 4, 3, 4, '#62905c')
  px(8, 3, 4, 5, '#62905c')
  px(6, 6, 4, 4, '#7aa972')
})

;[
  ['vo_lamp_red.png', '#b94e46', '#cf655c', '#e6a098'],
  ['vo_lamp_blue.png', '#4a6e9e', '#668ec2', '#a6c0e0'],
].forEach(([file, dark, mid, hi]) => {
  writeAsset(file, 32, 48, (px) => {
    px(4, 20, 8, 3, 'rgba(0,0,0,0.2)')
    px(4, 19, 8, 3, OUTLINE)
    px(5, 20, 6, 1, '#cbd5e1')
    px(7, 10, 2, 10, '#64748b')
    px(3, 3, 10, 8, OUTLINE)
    px(4, 4, 8, 6, dark)
    px(5, 4, 6, 5, mid)
    px(6, 5, 3, 3, hi)
  })
})

writeAsset('vo_vending.png', 48, 56, (px) => {
  px(2, 24, 20, 3, 'rgba(0,0,0,0.25)')
  px(2, 1, 20, 25, OUTLINE)
  px(3, 2, 18, 23, '#475569')
  px(3, 2, 18, 2, '#64748b')
  px(4, 5, 11, 14, '#1e293b')
  px(5, 6, 9, 12, '#cbd5e1')
  px(5, 7, 2, 2, '#ef4444')
  px(8, 7, 2, 2, '#3b82f6')
  px(11, 7, 2, 2, '#22c55e')
  px(5, 11, 2, 2, '#f59e0b')
  px(8, 11, 2, 2, '#a855f7')
  px(11, 11, 2, 2, '#06b6d4')
  px(5, 15, 2, 2, '#ec4899')
  px(8, 15, 2, 2, '#10b981')
  px(16, 7, 3, 5, '#0f172a')
  px(17, 8, 1, 1, '#22c55e')
  px(5, 20, 10, 3, '#0f172a')
})

writeAsset('vo_bookshelf.png', 48, 52, (px) => {
  px(2, 22, 20, 3, 'rgba(0,0,0,0.22)')
  px(2, 1, 20, 23, OUTLINE)
  px(3, 2, 18, 21, '#8b6543')
  px(4, 4, 16, 5, '#4a3525')
  px(4, 11, 16, 5, '#4a3525')
  px(4, 18, 16, 4, '#4a3525')
  px(5, 5, 2, 4, '#ef4444')
  px(7, 5, 2, 4, '#3b82f6')
  px(9, 6, 3, 3, '#eab308')
  px(14, 5, 2, 4, '#10b981')
  px(16, 5, 3, 4, '#f8fafc')
  px(5, 12, 3, 4, '#8b5cf6')
  px(9, 12, 2, 4, '#f97316')
  px(12, 13, 6, 3, '#cbd5e1')
  px(6, 19, 5, 3, '#d6d3d1')
  px(13, 19, 5, 3, '#fde68a')
})

writeAsset('vo_coffee_bar.png', 96, 52, (px) => {
  px(2, 22, 44, 3, 'rgba(0,0,0,0.22)')
  px(1, 7, 46, 17, OUTLINE)
  px(2, 8, 44, 6, '#e2be93')
  px(2, 14, 44, 9, '#9c6f44')
  px(5, 1, 14, 11, OUTLINE)
  px(6, 2, 12, 9, '#cbd5e1')
  px(7, 5, 10, 4, '#334155')
  px(9, 9, 2, 2, '#f8fafc')
  px(13, 9, 2, 2, '#f8fafc')
  px(23, 4, 6, 7, '#1e293b')
  px(24, 6, 4, 4, '#78350f')
  px(33, 6, 4, 5, '#ffffff')
  px(38, 7, 4, 4, '#38bdf8')
})

writeAsset('vo_watercooler.png', 32, 48, (px) => {
  px(3, 20, 10, 3, 'rgba(0,0,0,0.2)')
  px(4, 1, 8, 9, OUTLINE)
  px(5, 2, 6, 7, '#7dd3fc')
  px(6, 3, 2, 5, '#e0f2fe')
  px(3, 9, 10, 13, OUTLINE)
  px(4, 10, 8, 11, '#f1f5f9')
  px(5, 13, 6, 4, '#cbd5e1')
  px(6, 13, 1, 2, '#ef4444')
  px(9, 13, 1, 2, '#3b82f6')
})

writeAsset('vo_wall_chart.png', 56, 32, (px) => {
  px(1, 1, 26, 14, OUTLINE)
  px(2, 2, 24, 12, '#eceef2')
  px(4, 11, 20, 1, '#9ca3af')
  px(5, 8, 3, 3, '#6fa188')
  px(9, 6, 3, 5, '#769bc2')
  px(13, 7, 3, 4, '#cfa062')
  px(18, 4, 5, 5, '#c46c6e')
  px(19, 5, 3, 3, '#e0c97a')
})

writeAsset('vo_wall_art.png', 36, 28, (px) => {
  px(1, 1, 16, 12, OUTLINE)
  px(2, 2, 7, 5, '#c988a8')
  px(9, 2, 7, 5, '#dec878')
  px(2, 7, 7, 5, '#7ea4c9')
  px(9, 7, 7, 5, '#a78bc4')
  px(4, 3, 3, 3, '#e5d48a')
  px(11, 3, 3, 3, '#c46a64')
  px(4, 8, 3, 3, '#e8dfb2')
  px(11, 8, 3, 3, '#74a88e')
})

writeAsset('vo_wall_clock.png', 24, 24, (px) => {
  px(2, 2, 8, 8, OUTLINE)
  px(3, 3, 6, 6, '#f8fafc')
  px(5, 4, 1, 3, '#18181b')
  px(6, 6, 2, 1, '#ef4444')
})

writeAsset('vo_notice_board.png', 44, 28, (px) => {
  px(1, 1, 20, 12, OUTLINE)
  px(2, 2, 18, 10, '#c2905c')
  px(4, 4, 4, 4, '#fef08a')
  px(10, 3, 4, 5, '#bae6fd')
  px(15, 5, 3, 4, '#fbcfe8')
  px(5, 9, 5, 2, '#f8fafc')
})

writeAsset('vo_prop_mug.png', 16, 16, (px) => {
  px(2, 2, 4, 5, OUTLINE)
  px(6, 3, 2, 3, OUTLINE)
  px(3, 3, 2, 3, '#f43f5e')
  px(3, 3, 2, 1, '#78350f')
})

writeAsset('vo_prop_cactus.png', 16, 16, (px) => {
  px(2, 5, 4, 3, OUTLINE)
  px(3, 6, 2, 1, '#d97706')
  px(3, 1, 2, 5, '#16a34a')
  px(1, 3, 2, 2, '#22c55e')
  px(5, 2, 2, 2, '#22c55e')
  px(3, 1, 1, 1, '#f472b6')
})

writeAsset('vo_prop_notebooks.png', 16, 16, (px) => {
  px(1, 3, 6, 4, OUTLINE)
  px(2, 4, 4, 2, '#3b82f6')
  px(2, 1, 5, 3, OUTLINE)
  px(3, 2, 3, 1, '#fde047')
})

writeAsset('vo_desk_laptop.png', 20, 16, (px) => {
  px(2, 1, 6, 4, OUTLINE)
  px(3, 2, 4, 2, '#38bdf8')
  px(1, 5, 8, 2, OUTLINE)
  px(2, 5, 6, 1, '#cbd5e1')
})

writeAsset('vo_prop_dual_monitor.png', 40, 28, (px) => {
  px(1, 1, 9, 9, OUTLINE)
  px(2, 2, 7, 7, '#0f172a')
  px(3, 4, 4, 1, '#38bdf8')
  px(3, 6, 5, 1, '#34d399')
  px(10, 1, 9, 9, OUTLINE)
  px(11, 2, 7, 7, '#1e293b')
  px(12, 4, 5, 2, '#a855f7')
  px(12, 7, 4, 1, '#f472b6')
})

writeAsset('vo_prop_emerald_monitor.png', 40, 28, (px) => {
  px(3, 1, 14, 10, OUTLINE)
  px(4, 2, 12, 8, '#064e3b')
  px(5, 4, 6, 1, '#34d399')
  px(5, 6, 9, 1, '#a7f3d0')
  px(5, 8, 5, 1, '#6ee7b7')
})

console.log(`Generated PNG assets in ${OUT_DIR}`)
