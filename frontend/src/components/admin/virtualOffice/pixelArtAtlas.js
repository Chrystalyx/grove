import {
  CHAR_GRID_W,
  CHAR_GRID_H,
  normalizeAppearance,
  getAppearanceCacheKey,
  drawCharacterToContext,
} from './characterSpriteEngine'

const P = 2 // 1 logical pixel = 2x2 canvas pixels for authentic 16-bit crispness

const OUTLINE = '#23242b'

function createPixelCanvas(scene, key, width, height, drawFn) {
  if (scene.textures.exists(key)) return key
  const tex = scene.textures.createCanvas(key, width, height)
  const ctx = tex.getContext()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, width, height)

  const px = (gx, gy, gw, gh, color) => {
    ctx.fillStyle = color
    ctx.fillRect(gx * P, gy * P, gw * P, gh * P)
  }

  drawFn(px, ctx)
  tex.refresh()
  return key
}

/**
 * Bakes all environment tiles, foliage, and detailed pixel-art office furniture
 * into Phaser's texture cache once per game boot.
 */
export function ensurePixelArtAtlas(scene) {
  // 1. Grass Tiles (Day & Night, 64x64 seamless)
  createPixelCanvas(scene, 'vo_grass_day', 64, 64, (px) => {
    px(0, 0, 32, 32, '#64945e')
    const blades = [
      [3, 4, '#5a8955'],
      [4, 3, '#72a36b'],
      [14, 7, '#5a8955'],
      [25, 5, '#72a36b'],
      [9, 15, '#5a8955'],
      [10, 14, '#72a36b'],
      [21, 18, '#5a8955'],
      [5, 26, '#72a36b'],
      [17, 27, '#5a8955'],
      [28, 24, '#5a8955'],
      [29, 23, '#72a36b'],
    ]
    blades.forEach(([x, y, c]) => px(x, y, 1, 1, c))
  })

  createPixelCanvas(scene, 'vo_grass_night', 64, 64, (px) => {
    px(0, 0, 32, 32, '#283d2b')
    const blades = [
      [3, 4, '#213324'],
      [4, 3, '#324b36'],
      [14, 7, '#213324'],
      [21, 18, '#324b36'],
      [9, 15, '#213324'],
      [28, 24, '#324b36'],
    ]
    blades.forEach(([x, y, c]) => px(x, y, 1, 1, c))
  })

  // 2. Outdoor Paved Stone Patio Tile (32x32)
  createPixelCanvas(scene, 'vo_patio_day', 32, 32, (px) => {
    px(0, 0, 16, 16, '#dfd9cb')
    // Staggered stone paver mortar + bevels
    px(0, 0, 16, 1, '#ece7db')
    px(0, 7, 16, 1, '#bfb7a6')
    px(0, 8, 16, 1, '#ece7db')
    px(0, 15, 16, 1, '#bfb7a6')
    px(7, 0, 1, 8, '#bfb7a6')
    px(15, 8, 1, 8, '#bfb7a6')
    px(3, 3, 1, 1, '#d3ccb9')
    px(11, 11, 1, 1, '#d3ccb9')
  })

  createPixelCanvas(scene, 'vo_patio_night', 32, 32, (px) => {
    px(0, 0, 16, 16, '#48453f')
    px(0, 7, 16, 1, '#36332e')
    px(0, 15, 16, 1, '#36332e')
    px(7, 0, 1, 8, '#36332e')
    px(15, 8, 1, 8, '#36332e')
  })

  // 3. Indoor Floor Tiles (32x32)
  const floorDefs = [
    ['vo_stone_day', '#bcc0bf', '#aeb3b2', '#c8cccb'],
    ['vo_stone_night', '#2c3038', '#23272e', '#343942'],
    ['vo_cream_day', '#f2ece0', '#e2dacb', '#f8f4eb'],
    ['vo_cream_night', '#30343c', '#262a31', '#383d46'],
    ['vo_terracotta_day', '#c3a29a', '#b08e86', '#ceb1aa'],
    ['vo_terracotta_night', '#3a2c2b', '#2e2221', '#453534'],
    ['vo_slate_day', '#9ca5a8', '#899396', '#a9b2b5'],
    ['vo_slate_night', '#252a30', '#1d2126', '#2e343b'],
  ]
  floorDefs.forEach(([key, base, seam, hi]) => {
    createPixelCanvas(scene, key, 32, 32, (px) => {
      px(0, 0, 16, 16, base)
      px(0, 0, 15, 1, hi)
      px(0, 0, 1, 15, hi)
      px(0, 15, 16, 1, seam)
      px(15, 0, 1, 16, seam)
    })
  })

  // Wood Plank Floor (32x32)
  createPixelCanvas(scene, 'vo_wood_day', 32, 32, (px) => {
    px(0, 0, 16, 16, '#dbb98b')
    px(0, 0, 16, 1, '#e5c79c')
    px(0, 7, 16, 1, '#bf9a6b')
    px(0, 8, 16, 1, '#e5c79c')
    px(0, 15, 16, 1, '#bf9a6b')
    px(5, 0, 1, 7, '#c7a274')
    px(13, 8, 1, 7, '#c7a274')
    px(9, 3, 3, 1, '#d1ad7e')
    px(2, 11, 4, 1, '#d1ad7e')
  })

  createPixelCanvas(scene, 'vo_wood_night', 32, 32, (px) => {
    px(0, 0, 16, 16, '#3e3226')
    px(0, 7, 16, 1, '#2c231a')
    px(0, 15, 16, 1, '#2c231a')
    px(5, 0, 1, 7, '#33281e')
    px(13, 8, 1, 7, '#33281e')
  })

  // Woven Olive-Sage Workspace Carpet (32x32)
  createPixelCanvas(scene, 'vo_carpet_day', 32, 32, (px) => {
    px(0, 0, 16, 16, '#7f897b')
    for (let y = 0; y < 16; y += 2) {
      for (let x = (y / 2) % 2; x < 16; x += 2) {
        px(x, y, 1, 1, '#788274')
      }
    }
  })

  createPixelCanvas(scene, 'vo_carpet_night', 32, 32, (px) => {
    px(0, 0, 16, 16, '#313a33')
    for (let y = 0; y < 16; y += 2) {
      for (let x = (y / 2) % 2; x < 16; x += 2) {
        px(x, y, 1, 1, '#2b332d')
      }
    }
  })

  // 4. Outdoor Layered Pixel Tree (64x76 => 32x38 grid)
  createPixelCanvas(scene, 'vo_tree', 64, 76, (px) => {
    // Ground shadow
    px(8, 32, 16, 4, 'rgba(0,0,0,0.22)')
    px(10, 31, 12, 6, 'rgba(0,0,0,0.16)')
    // Trunk
    px(13, 24, 6, 10, OUTLINE)
    px(14, 24, 4, 9, '#754c2e')
    px(14, 24, 2, 9, '#8c5d3c')
    // Canopy outline
    px(9, 4, 14, 20, OUTLINE)
    px(5, 8, 22, 14, OUTLINE)
    px(4, 11, 24, 9, OUTLINE)
    px(7, 21, 18, 4, OUTLINE)
    // Canopy dark base
    px(6, 10, 20, 13, '#3f6e3a')
    px(8, 22, 16, 2, '#3f6e3a')
    // Mid-tone foliage clusters
    px(9, 6, 14, 14, '#568d4c')
    px(6, 11, 20, 8, '#568d4c')
    // Sunlit top clusters
    px(10, 5, 11, 8, '#71ab62')
    px(7, 10, 8, 5, '#71ab62')
    px(17, 9, 7, 5, '#71ab62')
    // Crisp specular leaf pixels
    px(12, 6, 5, 3, '#89c278')
    px(9, 11, 3, 2, '#89c278')
  })

  // 5. Outdoor Pixel Shrub / Bush (32x32 => 16x16 grid)
  createPixelCanvas(scene, 'vo_bush', 32, 32, (px) => {
    px(3, 12, 10, 3, 'rgba(0,0,0,0.2)')
    px(3, 5, 10, 8, OUTLINE)
    px(2, 7, 12, 5, OUTLINE)
    px(4, 4, 8, 8, '#467840')
    px(3, 7, 10, 4, '#467840')
    px(4, 5, 8, 5, '#5e9654')
    px(5, 5, 4, 3, '#78b36b')
    px(10, 7, 2, 2, '#78b36b')
  })

  // 6. Wildflower / Grass Tuft (16x16 => 8x8 grid)
  createPixelCanvas(scene, 'vo_flower', 16, 16, (px) => {
    px(2, 5, 4, 2, '#4c7c47')
    px(1, 4, 2, 2, '#5a8e53')
    px(5, 4, 2, 2, '#5a8e53')
    px(2, 3, 1, 1, '#fef08a')
    px(5, 3, 1, 1, '#ffffff')
  })

  // 7. Detailed Cubicle Desks (96x64 => 48x32 grid)
  const cubicleVariants = [
    ['vo_cubicle_blue', '#5cc8ff', '#bae6fd'],
    ['vo_cubicle_green', '#34d399', '#a7f3d0'],
    ['vo_cubicle_white', '#f1f5f9', '#cbd5e1'],
    ['vo_cubicle_code', '#334155', '#38bdf8'],
  ]
  cubicleVariants.forEach(([key, screenBg, screenAccent]) => {
    createPixelCanvas(scene, key, 96, 64, (px) => {
      // Floor shadow
      px(1, 27, 46, 4, 'rgba(0,0,0,0.18)')
      // Top & side cubicle partition wall (lavender-slate like reference)
      px(0, 0, 48, 9, OUTLINE)
      px(1, 1, 46, 3, '#d6dae4')
      px(1, 4, 46, 4, '#a6adbe')
      // Right partition divider
      px(45, 0, 3, 29, OUTLINE)
      px(46, 1, 1, 27, '#c4c9d6')
      // Left subtle divider post
      px(0, 0, 2, 29, OUTLINE)
      px(1, 1, 1, 27, '#a6adbe')

      // Honey-oak desk surface
      px(2, 8, 43, 19, OUTLINE)
      px(2, 9, 43, 14, '#e3be91')
      px(2, 9, 43, 2, '#edd0ab')
      // Desk front apron / drawers
      px(2, 23, 43, 4, '#b88d5d')
      px(34, 24, 9, 2, '#9e7548')

      // Monitor stand & bezel (centered)
      px(21, 15, 6, 3, '#334155')
      px(19, 17, 10, 1, '#475569')
      px(16, 4, 16, 12, OUTLINE)
      px(17, 5, 14, 10, screenBg)
      px(18, 7, 8, 2, screenAccent)
      px(18, 10, 11, 1, screenAccent)
      px(18, 12, 6, 1, screenAccent)

      // Tiny keyboard & mouse
      px(18, 19, 10, 3, '#f8fafc')
      px(18, 20, 10, 1, '#94a3b8')
      px(30, 20, 2, 2, '#f8fafc')

      // Desk lamp on left
      px(5, 16, 4, 2, '#475569')
      px(5, 11, 1, 5, '#64748b')
      px(5, 10, 5, 3, '#d97706')
      px(6, 11, 3, 1, '#fde68a')

      // Small desk plant / books on right
      px(37, 15, 5, 4, '#b45309')
      px(36, 11, 7, 5, '#15803d')
      px(37, 10, 5, 4, '#22c55e')
      px(38, 10, 2, 2, '#86efac')
    })
  })

  // 9. Office Swivel Chair & Cafeteria Orange Chair (32x32 => 16x16 grid)
  createPixelCanvas(scene, 'vo_swivel_chair', 32, 32, (px) => {
    px(4, 13, 8, 2, 'rgba(0,0,0,0.22)')
    // Wheels base
    px(5, 12, 6, 2, OUTLINE)
    px(4, 13, 2, 1, '#334155')
    px(10, 13, 2, 1, '#334155')
    // Armrests + seat + backrest
    px(3, 2, 10, 10, OUTLINE)
    px(2, 5, 12, 5, OUTLINE)
    px(4, 3, 8, 5, '#5b6070')
    px(5, 3, 6, 2, '#71778a')
    px(4, 8, 8, 3, '#464a57')
    px(3, 6, 1, 3, '#373a45')
    px(12, 6, 1, 3, '#373a45')
  })

  createPixelCanvas(scene, 'vo_orange_chair', 32, 32, (px) => {
    px(4, 13, 8, 2, 'rgba(0,0,0,0.2)')
    px(3, 2, 10, 10, OUTLINE)
    px(2, 5, 12, 5, OUTLINE)
    px(4, 3, 8, 5, '#d97746')
    px(5, 3, 6, 2, '#eb9265')
    px(4, 8, 8, 3, '#b85c32')
    px(4, 12, 2, 2, '#43302b')
    px(10, 12, 2, 2, '#43302b')
  })

  // 10. Potted Indoor Plant (32x40 => 16x20 grid)
  createPixelCanvas(scene, 'vo_plant', 32, 40, (px) => {
    px(4, 17, 8, 2, 'rgba(0,0,0,0.2)')
    // Pot
    px(4, 12, 8, 6, OUTLINE)
    px(5, 13, 6, 4, '#c26a3d')
    px(5, 13, 2, 4, '#d98254')
    // Lush leaves
    px(3, 4, 10, 9, OUTLINE)
    px(2, 6, 12, 5, OUTLINE)
    px(4, 5, 8, 7, '#167c3a')
    px(3, 7, 10, 3, '#167c3a')
    px(4, 4, 3, 4, '#22a84f')
    px(8, 3, 4, 5, '#22a84f')
    px(6, 6, 4, 4, '#4ade80')
  })

  // 11. Floor Lamps (Red & Blue, 32x48 => 16x24 grid)
  ;[
    ['vo_lamp_red', '#dc2626', '#f87171', '#fecaca'],
    ['vo_lamp_blue', '#2563eb', '#60a5fa', '#bfdbfe'],
  ].forEach(([key, dark, mid, hi]) => {
    createPixelCanvas(scene, key, 32, 48, (px) => {
      px(4, 20, 8, 3, 'rgba(0,0,0,0.2)')
      // Chrome base & pole
      px(4, 19, 8, 3, OUTLINE)
      px(5, 20, 6, 1, '#cbd5e1')
      px(7, 10, 2, 10, '#64748b')
      // Lampshade
      px(3, 3, 10, 8, OUTLINE)
      px(4, 4, 8, 6, dark)
      px(5, 4, 6, 5, mid)
      px(6, 5, 3, 3, hi)
    })
  })

  // 12. Snack / Drink Vending Machine (48x56 => 24x28 grid)
  createPixelCanvas(scene, 'vo_vending', 48, 56, (px) => {
    px(2, 24, 20, 3, 'rgba(0,0,0,0.25)')
    px(2, 1, 20, 25, OUTLINE)
    px(3, 2, 18, 23, '#475569')
    px(3, 2, 18, 2, '#64748b')
    // Glass display
    px(4, 5, 11, 14, '#1e293b')
    px(5, 6, 9, 12, '#cbd5e1')
    // Colorful snack rows
    px(5, 7, 2, 2, '#ef4444')
    px(8, 7, 2, 2, '#3b82f6')
    px(11, 7, 2, 2, '#22c55e')
    px(5, 11, 2, 2, '#f59e0b')
    px(8, 11, 2, 2, '#a855f7')
    px(11, 11, 2, 2, '#06b6d4')
    px(5, 15, 2, 2, '#ec4899')
    px(8, 15, 2, 2, '#10b981')
    // Side keypad & pickup slot
    px(16, 7, 3, 5, '#0f172a')
    px(17, 8, 1, 1, '#22c55e')
    px(5, 20, 10, 3, '#0f172a')
  })

  // 13. Bookshelf / Office Storage Rack (48x52 => 24x26 grid)
  createPixelCanvas(scene, 'vo_bookshelf', 48, 52, (px) => {
    px(2, 22, 20, 3, 'rgba(0,0,0,0.22)')
    px(2, 1, 20, 23, OUTLINE)
    px(3, 2, 18, 21, '#8b6543')
    px(4, 4, 16, 5, '#4a3525')
    px(4, 11, 16, 5, '#4a3525')
    px(4, 18, 16, 4, '#4a3525')
    // Colorful books & binders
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

  // 14. Espresso & Coffee Counter (96x52 => 48x26 grid)
  createPixelCanvas(scene, 'vo_coffee_bar', 96, 52, (px) => {
    px(2, 22, 44, 3, 'rgba(0,0,0,0.22)')
    px(1, 7, 46, 17, OUTLINE)
    px(2, 8, 44, 6, '#e2be93')
    px(2, 14, 44, 9, '#9c6f44')
    // Espresso machine
    px(5, 1, 14, 11, OUTLINE)
    px(6, 2, 12, 9, '#cbd5e1')
    px(7, 5, 10, 4, '#334155')
    px(9, 9, 2, 2, '#f8fafc')
    px(13, 9, 2, 2, '#f8fafc')
    // Carafe & stacked cups
    px(23, 4, 6, 7, '#1e293b')
    px(24, 6, 4, 4, '#78350f')
    px(33, 6, 4, 5, '#ffffff')
    px(38, 7, 4, 4, '#38bdf8')
  })

  // 15. Watercooler (32x48 => 16x24 grid)
  createPixelCanvas(scene, 'vo_watercooler', 32, 48, (px) => {
    px(3, 20, 10, 3, 'rgba(0,0,0,0.2)')
    // Blue water bottle
    px(4, 1, 8, 9, OUTLINE)
    px(5, 2, 6, 7, '#7dd3fc')
    px(6, 3, 2, 5, '#e0f2fe')
    // White dispenser body
    px(3, 9, 10, 13, OUTLINE)
    px(4, 10, 8, 11, '#f1f5f9')
    px(5, 13, 6, 4, '#cbd5e1')
    px(6, 13, 1, 2, '#ef4444')
    px(9, 13, 1, 2, '#3b82f6')
  })

  // 16. Framed Wall Chart & Pop-Art Poster
  createPixelCanvas(scene, 'vo_wall_chart', 56, 32, (px) => {
    px(1, 1, 26, 14, OUTLINE)
    px(2, 2, 24, 12, '#f8fafc')
    // Line chart & bars
    px(4, 11, 20, 1, '#94a3b8')
    px(5, 8, 3, 3, '#34d399')
    px(9, 6, 3, 5, '#38bdf8')
    px(13, 7, 3, 4, '#f59e0b')
    px(18, 4, 5, 5, '#f43f5e')
    px(19, 5, 3, 3, '#fde047')
  })

  createPixelCanvas(scene, 'vo_wall_art', 36, 28, (px) => {
    px(1, 1, 16, 12, OUTLINE)
    px(2, 2, 7, 5, '#f472b6')
    px(9, 2, 7, 5, '#fde047')
    px(2, 7, 7, 5, '#60a5fa')
    px(9, 7, 7, 5, '#c084fc')
    px(4, 3, 3, 3, '#fde047')
    px(11, 3, 3, 3, '#ef4444')
    px(4, 8, 3, 3, '#fef08a')
    px(11, 8, 3, 3, '#34d399')
  })

  // 17. Customizable Desk Props (16x16 => 8x8 grid)
  createPixelCanvas(scene, 'vo_prop_mug', 16, 16, (px) => {
    px(2, 2, 4, 5, OUTLINE)
    px(6, 3, 2, 3, OUTLINE)
    px(3, 3, 2, 3, '#f43f5e')
    px(3, 3, 2, 1, '#78350f')
  })

  createPixelCanvas(scene, 'vo_prop_cactus', 16, 16, (px) => {
    px(2, 5, 4, 3, OUTLINE)
    px(3, 6, 2, 1, '#d97706')
    px(3, 1, 2, 5, '#16a34a')
    px(1, 3, 2, 2, '#22c55e')
    px(5, 2, 2, 2, '#22c55e')
    px(3, 1, 1, 1, '#f472b6')
  })

  createPixelCanvas(scene, 'vo_prop_notebooks', 16, 16, (px) => {
    px(1, 3, 6, 4, OUTLINE)
    px(2, 4, 4, 2, '#3b82f6')
    px(2, 1, 5, 3, OUTLINE)
    px(3, 2, 3, 1, '#fde047')
  })

  // 18. Customizable Desk Monitor Overlays (40x28 => 20x14 grid)
  createPixelCanvas(scene, 'vo_prop_dual_monitor', 40, 28, (px) => {
    px(1, 1, 9, 9, OUTLINE)
    px(2, 2, 7, 7, '#0f172a')
    px(3, 4, 4, 1, '#38bdf8')
    px(3, 6, 5, 1, '#34d399')
    px(10, 1, 9, 9, OUTLINE)
    px(11, 2, 7, 7, '#1e293b')
    px(12, 4, 5, 2, '#a855f7')
    px(12, 7, 4, 1, '#f472b6')
  })

  createPixelCanvas(scene, 'vo_prop_emerald_monitor', 40, 28, (px) => {
    px(3, 1, 14, 10, OUTLINE)
    px(4, 2, 12, 8, '#064e3b')
    px(5, 4, 6, 1, '#34d399')
    px(5, 6, 9, 1, '#a7f3d0')
    px(5, 8, 5, 1, '#6ee7b7')
  })

  // 19. Wall Clock, Notice Board & Desk Clutter (Laptop)
  createPixelCanvas(scene, 'vo_wall_clock', 24, 24, (px) => {
    px(2, 2, 8, 8, OUTLINE)
    px(3, 3, 6, 6, '#f8fafc')
    px(5, 4, 1, 3, '#18181b')
    px(6, 6, 2, 1, '#ef4444')
  })

  createPixelCanvas(scene, 'vo_notice_board', 44, 28, (px) => {
    px(1, 1, 20, 12, OUTLINE)
    px(2, 2, 18, 10, '#c2905c')
    // Sticky notes & pinned cards
    px(4, 4, 4, 4, '#fef08a')
    px(10, 3, 4, 5, '#bae6fd')
    px(15, 5, 3, 4, '#fbcfe8')
    px(5, 9, 5, 2, '#f8fafc')
  })

  createPixelCanvas(scene, 'vo_desk_laptop', 20, 16, (px) => {
    px(2, 1, 6, 4, OUTLINE)
    px(3, 2, 4, 2, '#38bdf8')
    px(1, 5, 8, 2, OUTLINE)
    px(2, 5, 6, 1, '#cbd5e1')
  })
}

/**
 * Generates and caches a crisp 32x48 modular 16x24 pixel-art character frame
 * using the shared `characterSpriteEngine` (hue-shifted shading, layered hair,
 * outfits, eyes, hats, glasses, bags, gloves, walk/idle/sit poses).
 */
export function getOrCreateCharacterFrame(scene, opts = {}) {
  const { direction = 'down', step = 0, isSitting = false, seed = 0 } = opts
  const app = normalizeAppearance(opts, seed)
  const key = getAppearanceCacheKey(app, direction, step, isSitting)
  if (scene.textures.exists(key)) return key

  return createPixelCanvas(scene, key, CHAR_GRID_W * P, CHAR_GRID_H * P, (_px, ctx) => {
    drawCharacterToContext(ctx, app, {
      direction,
      step,
      isSitting,
      scale: P,
    })
  })
}
