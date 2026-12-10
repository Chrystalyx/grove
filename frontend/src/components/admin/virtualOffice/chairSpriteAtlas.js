/**
 * Directional Pixel-Art Chair, Armchair & Sofa Atlas for Grove Virtual Office.
 *
 * Each chair generates a split `(base, fg)` texture pair so seated characters
 * naturally tuck behind backrests (facing UP) and between armrests (facing DOWN / SIDE):
 * - `base` renders on `furnitureLayer` (behind avatars)
 * - `fg` renders at `depth = 5 + (chairCenterY + 8) * 0.01` (in front of a character
 *   seated on the chair, yet behind any character walking south of the chair!)
 *
 * Visual style matches the cozy 16-bit office references:
 * - Ergonomic dark-slate swivel chairs (UP back-POV, DOWN mesh-window front-POV, LEFT/RIGHT profile)
 * - Terracotta-orange dining/cafe chairs (UP/DOWN/LEFT/RIGHT with checkered mesh cutout & woven seat)
 * - Colorful rounded lounge armchairs (UP smooth curved shell, DOWN dithered cushion, LEFT/RIGHT)
 * - Plush dithered slate sofas with thick side armrests
 */

const P = 2 // 1 logical pixel = 2x2 canvas pixels
const OUTLINE = '#353545'
const WOOD_LEG = '#8d6245'
const WOOD_LEG_DARK = '#5b3e2b'

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)))
}

function rgbCss(r, g, b) {
  return `#${clampByte(r).toString(16).padStart(2, '0')}${clampByte(g)
    .toString(16)
    .padStart(2, '0')}${clampByte(b).toString(16).padStart(2, '0')}`
}

function makeFurnitureRamp(hex) {
  const n = Number(hex) || 0x5f6478
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return {
    hi: rgbCss(r + 24, g + 22, b + 16),
    base: rgbCss(r, g, b),
    dither: rgbCss(r - 12, g - 12, b - 4),
    shade: rgbCss(r * 0.78 - 6, g * 0.76 - 6, b * 0.84 + 4),
    deep: rgbCss(r * 0.56 - 6, g * 0.54 - 6, b * 0.66 + 8),
    outline: OUTLINE,
  }
}

const SWIVEL_PALETTE = {
  hi: '#7b8098',
  base: '#64687d',
  dither: '#585c70',
  shade: '#4c4f63',
  deep: '#3f4152',
  frame: '#343544',
  armHi: '#74788e',
  armBase: '#575a6e',
  meshA: '#e4e2d8',
  meshB: '#494c5e',
  caster: '#424455',
  casterHi: '#62667a',
}

const ORANGE_PALETTE = {
  hi: '#df955f',
  base: '#c97646',
  dither: '#b8663a',
  shade: '#9d4d2c',
  deep: '#7c3922',
  frame: '#353545',
  armHi: '#e39e68',
  armBase: '#c47142',
  meshA: '#e3dbc8',
  meshB: '#4c5163',
  caster: '#454759',
  casterHi: '#63667b',
}

const DEV_PALETTE = {
  hi: '#565d72',
  base: '#3b4154',
  dither: '#313647',
  shade: '#262a38',
  deep: '#1c1f2a',
  frame: '#14161f',
  armHi: '#38bdf8',
  armBase: '#0284c7',
  meshA: '#bae6fd',
  meshB: '#262a38',
  caster: '#232734',
  casterHi: '#475569',
}

const PALETTE_BY_VARIANT = {
  swivel: SWIVEL_PALETTE,
  orange: ORANGE_PALETTE,
  dev: DEV_PALETTE,
}

function createCanvasTex(scene, key, gw, gh, drawFn) {
  if (scene.textures.exists(key)) return key
  const tex = scene.textures.createCanvas(key, gw * P, gh * P)
  const ctx = tex.getContext()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, gw * P, gh * P)
  drawFn(ctx, P)
  tex.refresh()
  return key
}

/**
 * Pure canvas renderer (scale-agnostic so it works in Phaser AND offline visual audits).
 */
export function drawErgonomicChair(ctx, { variant = 'swivel', dir = 'up', layer = 'both', scale = P, offsetX = 0, offsetY = 0 }) {
  const pal = PALETTE_BY_VARIANT[variant] || SWIVEL_PALETTE
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(
      Math.round(offsetX + x * scale),
      Math.round(offsetY + y * scale),
      Math.round(w * scale),
      Math.round(h * scale)
    )
  }
  const p = (x, y, color) => px(x, y, 1, 1, color)

  const fillDither = (x, y, w, h, c1, c2) => {
    for (let dy = 0; dy < h; dy += 1) {
      for (let dx = 0; dx < w; dx += 1) {
        p(x + dx, y + dy, (dx + dy) % 2 === 0 ? c1 : c2)
      }
    }
  }

  const drawBase = layer === 'base' || layer === 'both'
  const drawFg = layer === 'fg' || layer === 'both'

  // Grid: 16 wide x 22 tall (logical pixels)
  if (dir === 'up') {
    // BACK POV (facing UP into desk/table — Reference Images 1 & 2)
    if (drawBase) {
      // Soft floor shadow underneath wheels
      px(2, 18, 12, 3, 'rgba(0,0,0,0.18)')
      // Under-seat rim hint (visible if empty)
      px(3, 14, 10, 4, pal.deep)
    }

    if (drawFg) {
      // Outer backrest silhouette (rounded top, tall ergonomic shell)
      px(3, 1, 10, 1, pal.frame)
      px(2, 2, 12, 1, pal.frame)
      px(1, 3, 14, 14, pal.frame)
      px(2, 17, 12, 1, pal.frame)

      // Top rounded headrest cap
      px(3, 2, 10, 2, pal.base)
      px(4, 2, 8, 1, pal.hi)
      // Subtle top stitch seam (signature reference detail!)
      px(2, 4, 12, 1, pal.shade)
      p(4, 4, pal.deep)
      p(6, 4, pal.deep)
      px(8, 4, 4, 1, pal.deep)

      // Upper backrest cushion with checkerboard dither
      px(2, 5, 12, 6, pal.shade)
      fillDither(3, 5, 10, 5, pal.base, pal.dither)

      // Mid lumbar crease
      px(2, 10, 12, 1, pal.shade)
      px(3, 10, 10, 1, pal.deep)

      // Lower lumbar cushion with woven dither
      px(2, 11, 12, 5, pal.shade)
      fillDither(4, 11, 8, 4, pal.hi, pal.base)
      px(3, 16, 10, 1, pal.deep)

      // Flanking vertical armrests (hugging sides of lower backrest)
      px(0, 10, 3, 6, pal.frame)
      px(1, 10, 1, 5, pal.armHi)
      px(1, 13, 1, 2, pal.armBase)

      px(13, 10, 3, 6, pal.frame)
      px(14, 10, 1, 5, pal.armHi)
      px(14, 13, 1, 2, pal.armBase)

      // Bottom caster legs / feet (2 distinct dark feet with subtle highlight!)
      px(3, 18, 4, 3, pal.frame)
      px(4, 18, 2, 2, pal.caster)
      p(4, 19, pal.casterHi)

      px(9, 18, 4, 3, pal.frame)
      px(10, 18, 2, 2, pal.caster)
      p(11, 19, pal.casterHi)
    }
    return
  }

  if (dir === 'down') {
    // FRONT POV (facing DOWN toward viewer — Reference Images 3, 4, 5!)
    if (drawBase) {
      // Soft floor shadow
      px(2, 19, 12, 2, 'rgba(0,0,0,0.18)')

      // Tall headrest & backrest frame (sits BEHIND seated character!)
      px(3, 1, 10, 1, pal.frame)
      px(2, 2, 12, 1, pal.frame)
      px(1, 3, 14, 11, pal.frame)

      // Headrest padded top bar
      px(3, 2, 10, 3, pal.base)
      fillDither(4, 2, 8, 2, pal.hi, pal.base)
      px(2, 5, 12, 1, pal.shade)
      px(6, 5, 4, 1, pal.frame)

      // Side backrest pillars flanking the mesh window
      px(2, 6, 3, 7, pal.base)
      px(2, 6, 1, 7, pal.shade)
      px(11, 6, 3, 7, pal.base)
      px(13, 6, 1, 7, pal.shade)

      // Signature checkered mesh cutout window in center of backrest!
      px(5, 6, 6, 6, pal.frame)
      fillDither(6, 7, 4, 4, pal.meshA, pal.meshB)

      // Seat cushion (dithered woven fabric)
      px(2, 13, 12, 6, pal.frame)
      px(3, 13, 10, 1, pal.shade)
      fillDither(3, 14, 10, 5, pal.base, pal.dither)
      px(3, 18, 10, 1, pal.shade)
    }

    if (drawFg) {
      // Left & Right raised armrests (rendered IN FRONT of seated character's sides — Image 4!)
      px(1, 12, 3, 7, pal.frame)
      px(2, 13, 1, 5, pal.armHi)
      p(2, 17, pal.armBase)

      px(12, 12, 3, 7, pal.frame)
      px(13, 13, 1, 5, pal.armHi)
      p(13, 17, pal.armBase)

      // Front lip edge of seat
      px(3, 19, 10, 1, pal.frame)
      px(4, 19, 8, 1, pal.deep)
    }
    return
  }

  // SIDE POV (LEFT or RIGHT — crisp ergonomic side silhouette for Reading Pods!)
  const flip = dir === 'right'
  const fx = (x, w = 1) => (flip ? 16 - x - w : x)
  const spx = (x, y, w, h, color) => px(fx(x, w), y, w, h, color)

  if (drawBase) {
    // Ground shadow
    spx(3, 19, 10, 2, 'rgba(0,0,0,0.18)')

    // Tall curved backrest on the back side (x: 9..13 when facing left)
    spx(10, 2, 4, 1, pal.frame)
    spx(9, 3, 5, 13, pal.frame)
    spx(10, 3, 3, 12, pal.base)
    spx(10, 3, 1, 10, pal.hi)
    spx(12, 4, 1, 10, pal.shade)
    // Mesh hint stripe along side backrest
    spx(11, 7, 1, 4, pal.dither)

    // Horizontal seat cushion extending toward facing side (x: 3..11)
    spx(3, 13, 10, 4, pal.frame)
    spx(4, 14, 8, 2, pal.base)
    spx(4, 14, 7, 1, pal.hi)
    spx(4, 15, 8, 1, pal.shade)

    // Central stem & caster wheel base
    spx(7, 17, 2, 2, pal.frame)
    spx(4, 18, 8, 3, pal.frame)
    spx(5, 19, 2, 1, pal.casterHi)
    spx(9, 19, 2, 1, pal.casterHi)
  }

  if (drawFg) {
    // Near-side armrest wrapping in front of seated character's lap/hip
    spx(5, 11, 7, 2, pal.frame)
    spx(6, 11, 5, 1, pal.armHi)
    spx(10, 12, 2, 3, pal.frame)
    spx(10, 12, 1, 2, pal.armBase)
  }
}

/**
 * Renders colorful rounded lounge armchairs (Reference Image 6: Purple, Gold, Teal, Coral)
 * with unmistakable DOWN (dithered plush seat + arms) vs UP (rounded back shell + feet) POV.
 */
export function drawLoungeArmchair(ctx, { colorHex = 0x8c78b3, dir = 'down', layer = 'both', scale = P, offsetX = 0, offsetY = 0 }) {
  const r = makeFurnitureRamp(colorHex)
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(
      Math.round(offsetX + x * scale),
      Math.round(offsetY + y * scale),
      Math.round(w * scale),
      Math.round(h * scale)
    )
  }
  const p = (x, y, color) => px(x, y, 1, 1, color)
  const fillDither = (x, y, w, h, c1, c2) => {
    for (let dy = 0; dy < h; dy += 1) {
      for (let dx = 0; dx < w; dx += 1) {
        p(x + dx, y + dy, (dx + dy) % 2 === 0 ? c1 : c2)
      }
    }
  }

  const drawBase = layer === 'base' || layer === 'both'
  const drawFg = layer === 'fg' || layer === 'both'

  // Grid: 16 wide x 20 tall (logical pixels)
  if (dir === 'up') {
    // BACK POV (smooth rounded back shell — Reference Image 6 bottom teal/coral chairs!)
    if (drawBase) {
      px(2, 17, 12, 2, 'rgba(0,0,0,0.18)')
    }
    if (drawFg) {
      // Rounded barrel dome outline
      px(4, 1, 8, 1, OUTLINE)
      px(2, 2, 12, 2, OUTLINE)
      px(1, 4, 14, 13, OUTLINE)
      px(2, 17, 12, 1, OUTLINE)

      // Smooth rounded shell fill
      px(4, 2, 8, 14, r.base)
      px(3, 3, 10, 13, r.base)
      px(2, 4, 12, 12, r.base)
      // Curved top highlight & side shading
      px(5, 2, 6, 2, r.hi)
      px(4, 3, 8, 2, r.hi)
      px(2, 5, 1, 10, r.shade)
      px(13, 5, 1, 10, r.shade)
      // Subtle horizontal back-seam stitch near bottom (exact Image 6 detail!)
      px(3, 13, 10, 3, r.shade)
      px(4, 14, 8, 1, OUTLINE)
      p(3, 12, OUTLINE)
      p(12, 12, OUTLINE)
      px(2, 16, 12, 1, r.deep)

      // Little wooden corner feet
      px(2, 17, 2, 2, WOOD_LEG_DARK)
      p(2, 17, WOOD_LEG)
      px(12, 17, 2, 2, WOOD_LEG_DARK)
      p(13, 17, WOOD_LEG)
    }
    return
  }

  if (dir === 'down') {
    // FRONT POV (plush dithered inner cushion + curved arms — Reference Image 6 top purple/gold chairs!)
    if (drawBase) {
      px(2, 17, 12, 2, 'rgba(0,0,0,0.18)')
      // Outer rounded silhouette
      px(4, 1, 8, 1, OUTLINE)
      px(2, 2, 12, 2, OUTLINE)
      px(1, 4, 14, 13, OUTLINE)
      px(2, 17, 12, 1, OUTLINE)

      // Top rounded backrest rim
      px(4, 2, 8, 3, r.hi)
      px(3, 3, 10, 2, r.base)

      // Plush dithered inner backrest + seat cavity
      fillDither(4, 5, 8, 8, r.hi, r.base)
      // Seat cushion horizontal crease
      px(3, 12, 10, 1, r.shade)
      px(3, 13, 10, 3, r.base)
      px(4, 14, 8, 1, r.hi)
      px(2, 16, 12, 1, r.deep)

      // Wooden corner feet
      px(2, 17, 2, 2, WOOD_LEG_DARK)
      p(2, 17, WOOD_LEG)
      px(12, 17, 2, 2, WOOD_LEG_DARK)
      p(13, 17, WOOD_LEG)
    }
    if (drawFg) {
      // Plush side arm bolsters wrapping forward
      px(1, 9, 3, 7, OUTLINE)
      px(2, 9, 1, 6, r.base)
      p(2, 9, r.hi)
      px(12, 9, 3, 7, OUTLINE)
      px(13, 9, 1, 6, r.base)
      p(13, 9, r.hi)
    }
    return
  }

  // Side-facing lounge armchair (left / right)
  const flip = dir === 'right'
  const fx = (x, w = 1) => (flip ? 16 - x - w : x)
  const spx = (x, y, w, h, color) => px(fx(x, w), y, w, h, color)

  if (drawBase) {
    spx(2, 17, 12, 2, 'rgba(0,0,0,0.18)')
    // Rounded backrest on back side
    spx(8, 2, 6, 14, OUTLINE)
    spx(9, 3, 4, 12, r.base)
    spx(9, 3, 2, 10, r.hi)
    // Seat cushion extending forward
    spx(2, 10, 11, 7, OUTLINE)
    spx(3, 11, 8, 4, r.base)
    spx(3, 11, 7, 1, r.hi)
    spx(3, 15, 9, 1, r.deep)
    // Wooden legs
    spx(3, 17, 2, 2, WOOD_LEG)
    spx(11, 17, 2, 2, WOOD_LEG)
  }
  if (drawFg) {
    // Near armrest bolster
    spx(4, 10, 7, 4, OUTLINE)
    spx(5, 11, 5, 2, r.shade)
    spx(5, 11, 5, 1, r.hi)
  }
}

/**
 * Renders plush dithered slate sofa matching Reference Image 7.
 * Supports `layer: 'base' | 'fg' | 'both'` so the thick lower armrests & front
 * rim render cleanly in front of characters seated on the sofa cushion!
 */
export function drawLoungeSofa(ctx, { tileW = 2, tileH = 2, layer = 'both', scale = P, offsetX = 0, offsetY = 0 }) {
  const gw = tileW * 16
  const gh = tileH * 16
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(
      Math.round(offsetX + x * scale),
      Math.round(offsetY + y * scale),
      Math.round(w * scale),
      Math.round(h * scale)
    )
  }
  const p = (x, y, color) => px(x, y, 1, 1, color)
  const fillDither = (x, y, w, h, c1, c2) => {
    for (let dy = 0; dy < h; dy += 1) {
      for (let dx = 0; dx < w; dx += 1) {
        p(x + dx, y + dy, (dx + dy) % 2 === 0 ? c1 : c2)
      }
    }
  }

  const pal = {
    frame: '#343546',
    topRim: '#8a8ea8',
    armHi: '#7b809a',
    armMid: '#646880',
    armDark: '#4d5064',
    backA: '#6b7088',
    backB: '#595d73',
    seatA: '#7a7f99',
    seatB: '#666b83',
    apron: '#494c5f',
    seam: '#3d3f52',
  }

  const armW = 3
  const rx = gw - 2 - armW
  const ix = 3 + armW
  const iw = rx - 1 - ix
  const backY = 6
  const backH = Math.max(6, Math.floor((gh - 12) * 0.48))
  const seatY = backY + backH + 2
  const seatH = Math.max(5, gh - 6 - seatY)

  const drawBase = layer === 'base' || layer === 'both'
  const drawFg = layer === 'fg' || layer === 'both'

  if (drawBase) {
    // Floor shadow
    px(2, gh - 3, gw - 4, 3, 'rgba(0,0,0,0.22)')
    // Outer structural border
    px(1, 2, gw - 2, gh - 4, pal.frame)

    // Top backrest frame bar
    px(2, 3, gw - 4, 2, pal.topRim)

    // Upper portion of left & right armrests (behind seated shoulders)
    px(2, 3, armW, gh - 7, pal.armMid)
    px(2, 3, armW, 2, pal.topRim)
    px(3, 5, 1, gh - 10, pal.armHi)
    px(2, Math.floor(gh * 0.45), armW, 1, pal.seam)

    px(rx, 3, armW, gh - 7, pal.armMid)
    px(rx, 3, armW, 2, pal.topRim)
    px(rx + 1, 5, 1, gh - 10, pal.armHi)
    px(rx, Math.floor(gh * 0.45), armW, 1, pal.seam)

    // Inner dividers between armrests and cushions
    px(2 + armW, 5, 1, gh - 9, pal.frame)
    px(rx - 1, 5, 1, gh - 9, pal.frame)

    // Upper dithered backrest cushion
    px(ix, backY - 1, iw, 1, pal.armHi)
    fillDither(ix, backY, iw, backH, pal.backA, pal.backB)
    px(ix, backY + backH, iw, 2, pal.seam)

    // Lower dithered seat cushion
    px(ix, seatY, iw, 1, pal.topRim)
    fillDither(ix, seatY + 1, iw, Math.max(1, seatH - 1), pal.seatA, pal.seatB)
    px(ix, gh - 6, iw, 3, pal.apron)
  }

  if (drawFg) {
    // Lower front side armrests + crisp front apron edge wrapping in front of seated characters
    const fgArmY = Math.floor(gh * 0.52)
    const fgArmH = gh - 3 - fgArmY
    px(1, fgArmY, armW + 2, fgArmH, pal.frame)
    px(2, fgArmY, armW, fgArmH - 2, pal.armMid)
    px(3, fgArmY, 1, fgArmH - 4, pal.armHi)
    px(2, Math.floor(gh * 0.72), armW, 1, pal.seam)
    px(2, gh - 5, armW, 2, pal.armDark)

    px(rx - 1, fgArmY, armW + 2, fgArmH, pal.frame)
    px(rx, fgArmY, armW, fgArmH - 2, pal.armMid)
    px(rx + 1, fgArmY, 1, fgArmH - 4, pal.armHi)
    px(rx, Math.floor(gh * 0.72), armW, 1, pal.seam)
    px(rx, gh - 5, armW, 2, pal.armDark)

    // Bottom dark apron front edge
    px(ix, gh - 4, iw, 2, pal.frame)
    px(ix, gh - 4, iw, 1, pal.apron)
  }
}

/**
 * Registers all directional chair & sofa textures into Phaser's texture cache.
 */
export function ensureChairSpriteAtlas(scene) {
  const dirs = ['up', 'down', 'left', 'right']
  const variants = ['swivel', 'orange', 'dev']

  for (const variant of variants) {
    for (const dir of dirs) {
      createCanvasTex(scene, `vo_chair_${variant}_${dir}_base`, 16, 22, (ctx, scale) => {
        drawErgonomicChair(ctx, { variant, dir, layer: 'base', scale })
      })
      createCanvasTex(scene, `vo_chair_${variant}_${dir}_fg`, 16, 22, (ctx, scale) => {
        drawErgonomicChair(ctx, { variant, dir, layer: 'fg', scale })
      })
    }
  }
}

export function getOrCreateArmchairTextures(scene, colorHex = 0x8c78b3, dir = 'down') {
  const hexTag = Number(colorHex || 0x8c78b3).toString(16).padStart(6, '0')
  const baseKey = `vo_armchair_${hexTag}_${dir}_base`
  const fgKey = `vo_armchair_${hexTag}_${dir}_fg`
  createCanvasTex(scene, baseKey, 16, 20, (ctx, scale) => {
    drawLoungeArmchair(ctx, { colorHex, dir, layer: 'base', scale })
  })
  createCanvasTex(scene, fgKey, 16, 20, (ctx, scale) => {
    drawLoungeArmchair(ctx, { colorHex, dir, layer: 'fg', scale })
  })
  return { baseKey, fgKey }
}

export function getOrCreateSofaTextures(scene, tileW = 2, tileH = 2) {
  const baseKey = `vo_sofa_${tileW}x${tileH}_base`
  const fgKey = `vo_sofa_${tileW}x${tileH}_fg`
  createCanvasTex(scene, baseKey, tileW * 16, tileH * 16, (ctx, scale) => {
    drawLoungeSofa(ctx, { tileW, tileH, layer: 'base', scale })
  })
  createCanvasTex(scene, fgKey, tileW * 16, tileH * 16, (ctx, scale) => {
    drawLoungeSofa(ctx, { tileW, tileH, layer: 'fg', scale })
  })
  return { baseKey, fgKey }
}
