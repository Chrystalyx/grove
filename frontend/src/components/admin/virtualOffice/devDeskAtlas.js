/**
 * Procedural 16-bit Pixel-Art Developer Workstation Atlas for Grove Virtual Office.
 * Renders compact 2x1 tile (64x36 canvas px at P=2) dark-obsidian studio desks
 * with dual monitors (ultrawide IDE + vertical logs), RGB mechanical keyboard,
 * mouse on deskmat, mini PC tower, and mug — distinctly different from Main Hall cubicles.
 */

const P = 2

const DESK_THEMES = {
  ide: {
    screenA: '#0f172a',
    code1: '#38bdf8',
    code2: '#818cf8',
    code3: '#34d399',
    code4: '#f472b6',
    kbGlow: '#38bdf8',
    towerLed: '#38bdf8',
    mug: '#e2e8f0',
    coffee: '#6b4423',
  },
  terminal: {
    screenA: '#0a1612',
    code1: '#34d399',
    code2: '#10b981',
    code3: '#fbbf24',
    code4: '#6ee7b7',
    kbGlow: '#10b981',
    towerLed: '#10b981',
    mug: '#f59e0b',
    coffee: '#5c3818',
  },
  devops: {
    screenA: '#151226',
    code1: '#c084fc',
    code2: '#38bdf8',
    code3: '#fb7185',
    code4: '#a78bfa',
    kbGlow: '#a855f7',
    towerLed: '#c084fc',
    mug: '#38bdf8',
    coffee: '#5c3818',
  },
}

export function getOrCreateDevDeskTexture(scene, variant = 'ide') {
  const safeVariant = DESK_THEMES[variant] ? variant : 'ide'
  const key = `vo_dev_desk_${safeVariant}`
  if (scene.textures.exists(key)) return key

  // 32 x 18 logical pixels => 64 x 36 actual pixels
  const tex = scene.textures.createCanvas(key, 32 * P, 18 * P)
  const ctx = tex.getContext()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 32 * P, 18 * P)

  const theme = DESK_THEMES[safeVariant]
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(x * P, y * P, w * P, h * P)
  }

  // Soft floor drop shadow under desk
  px(1, 16, 30, 2, 'rgba(0,0,0,0.20)')

  // Dark steel side legs peeking at bottom corners
  px(1, 14, 2, 3, '#1e222d')
  px(29, 14, 2, 3, '#1e222d')

  // Matte obsidian tabletop outline & surface (y=8..16, sitting inside the 1-tile depth nicely)
  px(0, 8, 32, 8, '#1a1d26')
  px(1, 8, 30, 1, '#475166') // back lip highlight
  px(1, 9, 30, 4, '#2f3545') // slate-carbon desktop top
  px(1, 12, 30, 1, '#3c4356') // front bevel highlight edge
  px(1, 13, 30, 2, '#222632') // front desk apron
  px(11, 14, 10, 1, '#181b24') // subtle center cable-tray trim

  // Large dark deskmat centered on left tile (x=2..14, y=10..12) directly above chair
  px(2, 10, 13, 3, '#1e2330')
  px(3, 10, 11, 1, '#262c3b')

  // Backlit mechanical keyboard (centered over left chair tile x=8)
  px(4, 10, 8, 2, '#11141c')
  px(4, 12, 8, 1, theme.kbGlow) // subtle RGB underglow edge
  px(5, 10, 6, 1, '#94a3b8') // keycap row highlight

  // Ergonomic mouse next to keyboard
  px(13, 11, 2, 2, '#334155')
  px(13, 11, 1, 1, '#cbd5e1')

  // Primary Ultrawide Curved IDE Monitor (centered on left chair tile x=2..15, y=1..9)
  px(6, 7, 4, 3, '#334155') // aluminum stand neck
  px(4, 9, 8, 1, '#475569') // stand foot
  px(2, 1, 13, 7, '#141720') // outer bezel
  px(3, 2, 11, 5, theme.screenA) // dark IDE display
  // Top IDE tab bar + glowing syntax code lines
  px(3, 2, 11, 1, '#1e293b')
  px(4, 3, 4, 1, theme.code1)
  px(9, 3, 3, 1, theme.code2)
  px(4, 4, 7, 1, theme.code3)
  px(4, 5, 5, 1, theme.code4)
  px(10, 5, 3, 1, theme.code1)
  px(4, 6, 8, 1, '#334155')

  // Secondary Portrait / Vertical Terminal Monitor (on right half x=17..24, y=0..9)
  px(19, 7, 3, 3, '#334155')
  px(18, 9, 5, 1, '#475569')
  px(17, 0, 7, 8, '#141720')
  px(18, 1, 5, 6, theme.screenA)
  px(18, 1, 5, 1, '#1e293b')
  px(19, 2, 3, 1, theme.code3)
  px(19, 3, 4, 1, theme.code1)
  px(19, 4, 2, 1, theme.code2)
  px(19, 5, 4, 1, theme.code3)

  // Coffee Mug next to vertical monitor
  px(21, 10, 3, 3, '#1e222d')
  px(22, 10, 2, 2, theme.mug)
  px(22, 10, 2, 1, theme.coffee)

  // Compact Mini-ITX Developer PC Tower on far right corner (x=25..30, y=5..12)
  px(25, 5, 5, 7, '#11141c')
  px(26, 6, 3, 5, '#1e2433')
  px(28, 6, 1, 5, theme.towerLed) // RGB vertical strip
  px(26, 7, 1, 2, '#334155') // GPU fan accent

  tex.refresh()
  return key
}

/**
 * Grand 4x2 tile (128x64 px) Dark Mahogany & Gold-Trim Executive Boss Desk.
 */
export function getOrCreateExecutiveDeskTexture(scene) {
  const key = 'vo_executive_desk'
  if (scene.textures.exists(key)) return key

  const tex = scene.textures.createCanvas(key, 64 * P, 32 * P)
  const ctx = tex.getContext()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 64 * P, 32 * P)

  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(x * P, y * P, w * P, h * P)
  }

  // Deep floor shadow
  px(2, 27, 60, 4, 'rgba(0,0,0,0.30)')

  // Outer dark ebony outline
  px(2, 6, 60, 22, '#140e0c')
  // Rich dark mahogany tabletop
  px(3, 7, 58, 13, '#3b231d')
  px(3, 7, 58, 2, '#523229') // top bevel highlight
  // Gold brass inlay trim around tabletop
  px(4, 9, 56, 1, '#c9a24d')
  px(4, 18, 56, 1, '#a68236')

  // Front luxury paneled apron with brass handles
  px(3, 20, 58, 7, '#261612')
  px(6, 21, 16, 5, '#321e18')
  px(12, 23, 4, 1, '#d4af37')
  px(24, 21, 16, 5, '#321e18')
  px(30, 23, 4, 1, '#d4af37')
  px(42, 21, 16, 5, '#321e18')
  px(48, 23, 4, 1, '#d4af37')

  // Black leather executive desk blotter (center)
  px(22, 11, 20, 6, '#18181b')
  px(23, 12, 18, 4, '#27272a')

  // Sleek ultrawide monitor facing the boss (back view / slim dark bezel)
  px(26, 4, 12, 6, '#0f172a')
  px(27, 5, 10, 4, '#1e293b')
  px(31, 10, 2, 2, '#475569')

  // Warm brass banker's lamp on left
  px(8, 10, 5, 2, '#10b981')
  px(9, 12, 3, 2, '#d4af37')
  px(8, 14, 5, 1, '#92400e')

  // Executive gold nameplate & coffee cup on right
  px(48, 15, 7, 2, '#d4af37')
  px(49, 15, 5, 1, '#fef08a')
  px(52, 11, 3, 3, '#1e293b')
  px(52, 11, 3, 1, '#78350f')

  tex.refresh()
  return key
}

const CREATIVE_DESK_THEMES = {
  figma: {
    screenA: '#1b1630',
    accent1: '#f472b6',
    accent2: '#a78bfa',
    accent3: '#b5f23e',
    accent4: '#38bdf8',
    mat: '#4c1d95',
    mug: '#f472b6',
  },
  video: {
    screenA: '#0b1f17',
    accent1: '#b5f23e',
    accent2: '#10b981',
    accent3: '#f59e0b',
    accent4: '#38bdf8',
    mat: '#0f2f24',
    mug: '#b5f23e',
  },
  copy: {
    screenA: '#1e293b',
    accent1: '#fef08a',
    accent2: '#38bdf8',
    accent3: '#fb923c',
    accent4: '#e2e8f0',
    mat: '#0f766e',
    mug: '#fb923c',
  },
  color: {
    screenA: '#231526',
    accent1: '#fb7185',
    accent2: '#fbbf24',
    accent3: '#34d399',
    accent4: '#818cf8',
    mat: '#9d174d',
    mug: '#38bdf8',
  },
}

/**
 * Procedural 16-bit Pixel-Art Creative Studio Workstation (64x36 px at P=2).
 * Warm birch wood desk with dual color-calibrated creative monitors (UI artboards,
 * video timeline, color swatches, or editorial layout), white keyboard, drawing tablet, and mug.
 */
export function getOrCreateCreativeDeskTexture(scene, variant = 'figma') {
  const safeVariant = CREATIVE_DESK_THEMES[variant] ? variant : 'figma'
  const key = `vo_creative_desk_${safeVariant}`
  if (scene.textures.exists(key)) return key

  const tex = scene.textures.createCanvas(key, 32 * P, 18 * P)
  const ctx = tex.getContext()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 32 * P, 18 * P)

  const theme = CREATIVE_DESK_THEMES[safeVariant]
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(x * P, y * P, w * P, h * P)
  }

  // Soft floor shadow
  px(1, 16, 30, 2, 'rgba(15, 23, 42, 0.25)')

  // Sleek metal legs & warm birch front apron
  px(2, 13, 2, 4, '#64748b')
  px(28, 13, 2, 4, '#64748b')
  px(1, 13, 30, 2, '#b0895a')
  px(2, 14, 28, 1, '#8c6a43')

  // Warm Scandinavian birch tabletop (bright & creative vs dark dev desk)
  px(0, 6, 32, 8, '#3b2f26')
  px(1, 7, 30, 6, '#e5cba4')
  px(1, 7, 30, 1, '#f3dfc0')
  px(1, 12, 30, 1, '#cfa978')

  // Colored studio deskmat
  px(6, 9, 18, 4, theme.mat)
  px(7, 10, 16, 2, 'rgba(255,255,255,0.08)')

  // Primary Ultrawide Creative Monitor (left-center)
  px(4, 1, 15, 8, '#1e293b')
  px(5, 2, 13, 6, theme.screenA)
  px(10, 9, 3, 1, '#cbd5e1')
  px(9, 10, 5, 1, '#94a3b8')

  // Creative UI artwork inside main monitor
  if (safeVariant === 'video') {
    px(6, 2, 4, 4, theme.accent1)
    px(11, 2, 6, 1, theme.accent4)
    px(11, 4, 5, 1, theme.accent3)
    px(6, 6, 5, 1, theme.accent1)
    px(12, 6, 5, 1, theme.accent2)
  } else if (safeVariant === 'color') {
    px(6, 3, 3, 4, theme.accent1)
    px(9, 3, 3, 4, theme.accent2)
    px(12, 3, 3, 4, theme.accent3)
    px(15, 3, 2, 4, theme.accent4)
  } else {
    px(6, 3, 5, 4, theme.accent1)
    px(7, 4, 3, 2, '#ffffff')
    px(12, 3, 5, 2, theme.accent2)
    px(12, 6, 4, 1, theme.accent3)
  }

  // Secondary Studio Reference Monitor (right)
  px(20, 2, 8, 7, '#1e293b')
  px(21, 3, 6, 5, theme.screenA)
  px(22, 4, 4, 1, theme.accent3)
  px(22, 6, 3, 1, theme.accent4)
  px(23, 9, 2, 1, '#cbd5e1')

  // Compact white wireless keyboard
  px(8, 11, 9, 2, '#f8fafc')
  px(9, 11, 7, 1, '#cbd5e1')

  // Pen display / drawing tablet on right of deskmat
  px(19, 10, 4, 3, '#334155')
  px(20, 11, 2, 1, theme.accent2)

  // Colorful creative ceramic mug (far left)
  px(2, 9, 3, 3, theme.mug)
  px(2, 9, 3, 1, '#ffffff')
  px(3, 10, 1, 1, '#6b4423')

  // Mini sticky notes stack (far right)
  px(27, 10, 3, 2, '#fef08a')
  px(28, 11, 2, 1, '#f472b6')

  tex.refresh()
  return key
}
