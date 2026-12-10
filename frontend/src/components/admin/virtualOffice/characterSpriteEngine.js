/**
 * Modular 16x24 Chibi Pixel-Art Character Engine for Grove Virtual Office.
 * Inspired by modern 16x32 layered RPG / virtual-office sprite generators:
 * - Hue-shifted 4-tone color ramps (warm highlights, cool violet-shifted shadows)
 * - Soft colored outlines instead of harsh pure black
 * - Layered composition order:
 *   Back Bag/Cape -> Back Hair -> Body/Skin -> Outfit -> Gloves -> Head/Skin ->
 *   Blush & Eyes -> Face Extras -> Front Hair -> Glasses -> Hat -> Front Bag Strap
 * - Supports 4 directions ('down', 'up', 'left', 'right'), 4-step walk cycle,
 *   breathing idle, and tucked sitting pose.
 *
 * Used identically by BOTH Phaser (`OfficeScene.js`) and the live HTML5 Canvas
 * preview & thumbnail cards inside `AvatarCustomizerPanel.jsx`.
 */

export const CHAR_GRID_W = 16
export const CHAR_GRID_H = 24

// ============================================================================
// Curated Color Palettes (Matching Modern Cozy Studio Aesthetic)
// ============================================================================

export const SKIN_PALETTE = [
  { id: 'porcelain', label: 'Porcelain', hex: 0xfde4cf, css: '#fde4cf' },
  { id: 'peach', label: 'Warm Peach', hex: 0xfbc9a8, css: '#fbc9a8' },
  { id: 'apricot', label: 'Apricot', hex: 0xf4b68c, css: '#f4b68c' },
  { id: 'honey', label: 'Golden', hex: 0xe2b778, css: '#e2b778' },
  { id: 'olive', label: 'Warm Sand', hex: 0xd9c7a3, css: '#d9c7a3' },
  { id: 'tan', label: 'Caramel', hex: 0xc98a5b, css: '#c98a5b' },
  { id: 'bronze', label: 'Bronze', hex: 0xa66942, css: '#a66942' },
  { id: 'deep', label: 'Espresso', hex: 0x7b4b32, css: '#7b4b32' },
  { id: 'blossom', label: 'Pastel Pink', hex: 0xf5c6dc, css: '#f5c6dc' },
  { id: 'lavender', label: 'Dream Lilac', hex: 0xc9cbe8, css: '#c9cbe8' },
]

export const EYE_PALETTE = [
  { id: 'espresso', label: 'Dark Brown', hex: 0x3b2c35, css: '#3b2c35' },
  { id: 'amber', label: 'Warm Amber', hex: 0x9a551c, css: '#9a551c' },
  { id: 'emerald', label: 'Forest Green', hex: 0x3e8958, css: '#3e8958' },
  { id: 'olive', label: 'Olive', hex: 0x809446, css: '#809446' },
  { id: 'slate', label: 'Slate Violet', hex: 0x626685, css: '#626685' },
  { id: 'ocean', label: 'Ocean Blue', hex: 0x2f75a8, css: '#2f75a8' },
  { id: 'sky', label: 'Sky Cyan', hex: 0x3dc2e6, css: '#3dc2e6' },
]

export const HAIR_PALETTE = [
  { id: 'ginger', label: 'Ginger', hex: 0xc67834, css: '#c67834' },
  { id: 'honey', label: 'Honey', hex: 0xaf8150, css: '#af8150' },
  { id: 'chestnut', label: 'Chestnut', hex: 0x8f5544, css: '#8f5544' },
  { id: 'espresso', label: 'Espresso', hex: 0x563d3a, css: '#563d3a' },
  { id: 'charcoal', label: 'Charcoal', hex: 0x383945, css: '#383945' },
  { id: 'silver', label: 'Silver', hex: 0xb0b5be, css: '#b0b5be' },
  { id: 'ash', label: 'Warm Grey', hex: 0x7a7674, css: '#7a7674' },
  { id: 'denim', label: 'Slate Blue', hex: 0x5c6e8e, css: '#5c6e8e' },
  { id: 'moss', label: 'Sage Green', hex: 0x678f54, css: '#678f54' },
  { id: 'berry', label: 'Plum Rose', hex: 0xa8557c, css: '#a8557c' },
]

export const OUTFIT_PALETTE = [
  { id: 'periwinkle', label: 'Studio Slate', hex: 0x7b86aa, css: '#7b86aa' },
  { id: 'cobalt', label: 'Cobalt Blue', hex: 0x4580d6, css: '#4580d6' },
  { id: 'emerald', label: 'Grove Green', hex: 0x4ca678, css: '#4ca678' },
  { id: 'plum', label: 'Plum Violet', hex: 0x7c5b9e, css: '#7c5b9e' },
  { id: 'crimson', label: 'Coral Red', hex: 0xc95252, css: '#c95252' },
  { id: 'amber', label: 'Ochre Gold', hex: 0xd9923b, css: '#d9923b' },
  { id: 'rose', label: 'Blush Rose', hex: 0xc97b9e, css: '#c97b9e' },
  { id: 'charcoal', label: 'Midnight', hex: 0x464b5c, css: '#464b5c' },
  { id: 'ivory', label: 'Cloud White', hex: 0xe6eaf0, css: '#e6eaf0' },
  { id: 'teal', label: 'Deep Teal', hex: 0x398c96, css: '#398c96' },
]

// ============================================================================
// Modular Style Catalogs
// ============================================================================

export const HAIR_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'short-neat', label: 'Neat' },
  { id: 'quiff', label: 'Quiff' },
  { id: 'spiky', label: 'Spiky' },
  { id: 'bob', label: 'Bob' },
  { id: 'messy', label: 'Tousled' },
  { id: 'parted', label: 'Parted' },
  { id: 'wavy-long', label: 'Long Wavy' },
  { id: 'curly', label: 'Curly' },
  { id: 'side-swept', label: 'Swept' },
  { id: 'bangs', label: 'Bangs' },
  { id: 'bun', label: 'Top Bun' },
  { id: 'buzz', label: 'Buzz' },
  { id: 'undercut', label: 'Mohawk' },
  { id: 'pigtails', label: 'Twin Buns' },
  { id: 'classic', label: 'Classic' },
]

export const OUTFIT_STYLES = [
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'scarf-sweater', label: 'Scarf Knit' },
  { id: 'jacket-tee', label: 'Jacket' },
  { id: 'blazer', label: 'Suit Blazer' },
  { id: 'cardigan', label: 'Cardigan' },
  { id: 'turtleneck', label: 'Turtleneck' },
  { id: 'lab-coat', label: 'Studio Coat' },
  { id: 'overalls', label: 'Overalls' },
  { id: 'dress', label: 'Dress' },
  { id: 'varsity', label: 'Varsity' },
  { id: 'vest', label: 'Tech Vest' },
  { id: 'jumpsuit', label: 'Jumpsuit' },
]

export const FACE_EXTRAS = [
  { id: 'none', label: 'None' },
  { id: 'blush', label: 'Rosy' },
  { id: 'freckles', label: 'Freckles' },
  { id: 'stubble', label: 'Stubble' },
  { id: 'beard', label: 'Full Beard' },
  { id: 'mustache', label: 'Mustache' },
  { id: 'mask', label: 'Face Mask' },
]

export const GLASSES_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'round', label: 'Round' },
  { id: 'square', label: 'Square' },
  { id: 'shades', label: 'Shades' },
  { id: 'monocle', label: 'Monocle' },
  { id: 'visor', label: 'Cyber Visor' },
]

export const HAT_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'cap-red', label: 'Red Cap' },
  { id: 'cap-blue', label: 'Blue Cap' },
  { id: 'beanie', label: 'Beanie' },
  { id: 'fedora', label: 'Explorer' },
  { id: 'beret', label: 'Beret' },
  { id: 'headphones', label: 'Headset' },
  { id: 'chef', label: 'Chef Hat' },
  { id: 'crown', label: 'Crown' },
  { id: 'cat-ears', label: 'Cat Ears' },
  { id: 'sprout', label: 'Grove Leaf' },
  { id: 'santa', label: 'Festive' },
]

export const GLOVES_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'dark', label: 'Dark' },
  { id: 'white', label: 'White' },
  { id: 'accent', label: 'Accent' },
]

export const BAG_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'backpack', label: 'Backpack' },
  { id: 'messenger', label: 'Satchel' },
  { id: 'cape', label: 'Mini Cape' },
]

// ============================================================================
// Ready-Made Character Presets (Inspired by Cozy Studio Cast + Grove AI Team)
// ============================================================================

export const READY_MADE_CHARACTERS = [
  {
    id: 'adam',
    name: 'Adam',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x3b2c35,
      hairStyle: 'quiff',
      hairHex: 0x678f54,
      outfitStyle: 'scarf-sweater',
      outfitHex: 0x7c5b9e,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'alex',
    name: 'Alex',
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x3b2c35,
      hairStyle: 'parted',
      hairHex: 0xaf8150,
      outfitStyle: 'jacket-tee',
      outfitHex: 0xc95252,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'amelia',
    name: 'Amelia',
    appearance: {
      skinHex: 0xc98a5b,
      eyeHex: 0x3b2c35,
      hairStyle: 'wavy-long',
      hairHex: 0xaf8150,
      outfitStyle: 'scarf-sweater',
      outfitHex: 0xc97b9e,
      faceExtra: 'blush',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'ash',
    name: 'Ash',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x3b2c35,
      hairStyle: 'quiff',
      hairHex: 0x8f5544,
      outfitStyle: 'turtleneck',
      outfitHex: 0x464b5c,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'bob',
    name: 'Bob',
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x3b2c35,
      hairStyle: 'buzz',
      hairHex: 0x563d3a,
      outfitStyle: 'blazer',
      outfitHex: 0x464b5c,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'dan',
    name: 'Dan',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x2f75a8,
      hairStyle: 'short-neat',
      hairHex: 0x5c6e8e,
      outfitStyle: 'scarf-sweater',
      outfitHex: 0x4ca678,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'beanie',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'lucy',
    name: 'Lucy',
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x3e8958,
      hairStyle: 'bob',
      hairHex: 0x8f5544,
      outfitStyle: 'cardigan',
      outfitHex: 0x7c5b9e,
      faceExtra: 'blush',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'molly',
    name: 'Molly',
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x2f75a8,
      hairStyle: 'side-swept',
      hairHex: 0xc67834,
      outfitStyle: 'scarf-sweater',
      outfitHex: 0xe6eaf0,
      faceExtra: 'freckles',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'bruce',
    name: 'Bruce',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x3b2c35,
      hairStyle: 'spiky',
      hairHex: 0x563d3a,
      outfitStyle: 'jacket-tee',
      outfitHex: 0x464b5c,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'none',
      gloves: 'dark',
      bag: 'none',
    },
  },
  {
    id: 'samuel',
    name: 'Samuel',
    appearance: {
      skinHex: 0xa66942,
      eyeHex: 0x3b2c35,
      hairStyle: 'curly',
      hairHex: 0x383945,
      outfitStyle: 'jacket-tee',
      outfitHex: 0x8f5544,
      faceExtra: 'stubble',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'edward',
    name: 'Edward',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x626685,
      hairStyle: 'classic',
      hairHex: 0x8f5544,
      outfitStyle: 'hoodie',
      outfitHex: 0x7b86aa,
      faceExtra: 'none',
      glasses: 'round',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'rob',
    name: 'Rob',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x3b2c35,
      hairStyle: 'bangs',
      hairHex: 0xc67834,
      outfitStyle: 'scarf-sweater',
      outfitHex: 0xc95252,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'backpack',
    },
  },
  {
    id: 'roki',
    name: 'Roki',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x3b2c35,
      hairStyle: 'messy',
      hairHex: 0x5c6e8e,
      outfitStyle: 'varsity',
      outfitHex: 0xc95252,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'headphones',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'pier',
    name: 'Pier',
    appearance: {
      skinHex: 0xf4b68c,
      eyeHex: 0x3b2c35,
      hairStyle: 'short-neat',
      hairHex: 0xaf8150,
      outfitStyle: 'overalls',
      outfitHex: 0x4580d6,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'josh',
    name: 'Josh',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x626685,
      hairStyle: 'classic',
      hairHex: 0xb0b5be,
      outfitStyle: 'lab-coat',
      outfitHex: 0xe6eaf0,
      faceExtra: 'mustache',
      glasses: 'square',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'jenny',
    name: 'Jenny',
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x626685,
      hairStyle: 'bun',
      hairHex: 0xb0b5be,
      outfitStyle: 'cardigan',
      outfitHex: 0x7c5b9e,
      faceExtra: 'blush',
      glasses: 'round',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'clara',
    name: 'Clara',
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x9a551c,
      hairStyle: 'side-swept',
      hairHex: 0xaf8150,
      outfitStyle: 'dress',
      outfitHex: 0xe6eaf0,
      faceExtra: 'blush',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
  },
  {
    id: 'grove-bot',
    name: 'Grove',
    appearance: {
      skinHex: 0xe2b778,
      eyeHex: 0x3e8958,
      hairStyle: 'messy',
      hairHex: 0x678f54,
      outfitStyle: 'hoodie',
      outfitHex: 0x4ca678,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'sprout',
      gloves: 'none',
      bag: 'backpack',
    },
  },
]

export const DEFAULT_CHARACTER_APPEARANCE = {
  skinHex: 0xfde4cf,
  eyeHex: 0x9a551c,
  hairStyle: 'messy',
  hairHex: 0xc67834,
  outfitStyle: 'hoodie',
  outfitHex: 0x7b86aa,
  faceExtra: 'none',
  glasses: 'none',
  hat: 'none',
  gloves: 'none',
  bag: 'none',
}

/**
 * Normalizes both legacy `{ skinHex, hairHex, shirtHex, accessory }` and
 * new full modular appearance payloads into a complete, safe descriptor.
 */
export function normalizeAppearance(raw = {}, fallbackSeed = 0) {
  const safe = raw && typeof raw === 'object' ? raw : {}

  // Legacy accessory migration
  let hat = safe.hat || 'none'
  let glasses = safe.glasses || 'none'
  if (!safe.hat && !safe.glasses && safe.accessory) {
    if (safe.accessory === 'cap-red' || safe.accessory === 'cap-blue') hat = safe.accessory
    else if (safe.accessory === 'glasses') glasses = 'square'
  }

  const presetIndex = Math.abs(Number(fallbackSeed) || 0) % READY_MADE_CHARACTERS.length
  const fallback = READY_MADE_CHARACTERS[presetIndex].appearance

  const validNum = (v, fb) => {
    const n = Number(v)
    return Number.isInteger(n) && n >= 0 && n <= 0xffffff ? n : fb
  }

  return {
    skinHex: validNum(safe.skinHex, fallback.skinHex),
    eyeHex: validNum(safe.eyeHex, fallback.eyeHex),
    hairStyle: HAIR_STYLES.some((h) => h.id === safe.hairStyle)
      ? safe.hairStyle
      : fallback.hairStyle,
    hairHex: validNum(safe.hairHex, fallback.hairHex),
    outfitStyle: OUTFIT_STYLES.some((o) => o.id === safe.outfitStyle)
      ? safe.outfitStyle
      : fallback.outfitStyle,
    outfitHex: validNum(safe.outfitHex ?? safe.shirtHex, fallback.outfitHex),
    faceExtra: FACE_EXTRAS.some((f) => f.id === safe.faceExtra) ? safe.faceExtra : 'none',
    glasses: GLASSES_STYLES.some((g) => g.id === glasses) ? glasses : 'none',
    hat: HAT_STYLES.some((h) => h.id === hat) ? hat : 'none',
    gloves: GLOVES_STYLES.some((g) => g.id === safe.gloves) ? safe.gloves : 'none',
    bag: BAG_STYLES.some((b) => b.id === safe.bag) ? safe.bag : 'none',
  }
}

export function getAppearanceCacheKey(app, direction = 'down', step = 0, isSitting = false) {
  return [
    'vo_c2',
    app.skinHex.toString(16),
    app.eyeHex.toString(16),
    app.hairStyle,
    app.hairHex.toString(16),
    app.outfitStyle,
    app.outfitHex.toString(16),
    app.faceExtra,
    app.glasses,
    app.hat,
    app.gloves,
    app.bag,
    direction,
    step,
    isSitting ? 1 : 0,
  ].join('_')
}

// ============================================================================
// Hue-Shifted Color Ramp Math (Secret to Polished Indie Pixel Art!)
// ============================================================================

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)))
}

function rgbToCss(r, g, b) {
  return `#${clampByte(r).toString(16).padStart(2, '0')}${clampByte(g)
    .toString(16)
    .padStart(2, '0')}${clampByte(b).toString(16).padStart(2, '0')}`
}

function hexToRgb(hex) {
  const n = Number(hex) || 0
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  }
}

/**
 * Generates a 5-step hue-shifted palette ramp:
 * - hi: warm bright highlight
 * - base: midtone
 * - shade: cool violet/indigo-tinted shadow
 * - deep: deep crease shadow
 * - outline: dark colored outline (never muddy grey!)
 */
function makeRamp(hex) {
  const { r, g, b } = hexToRgb(hex)
  return {
    hi: rgbToCss(r + 28, g + 24, b + 14),
    base: rgbToCss(r, g, b),
    shade: rgbToCss(r * 0.8 - 6, g * 0.77 - 4, b * 0.85 + 8),
    deep: rgbToCss(r * 0.58 - 8, g * 0.54 - 6, b * 0.68 + 10),
    outline: rgbToCss(r * 0.32 + 12, g * 0.28 + 10, b * 0.4 + 20),
  }
}

function makeSkinRamp(hex) {
  const { r, g, b } = hexToRgb(hex)
  return {
    hi: rgbToCss(r + 14, g + 10, b + 6),
    base: rgbToCss(r, g, b),
    shade: rgbToCss(r * 0.88 - 2, g * 0.78 - 6, b * 0.76 - 2),
    blush: rgbToCss(Math.min(255, r * 0.96 + 18), g * 0.62 - 6, b * 0.58 - 4),
    outline: rgbToCss(r * 0.34 + 14, g * 0.28 + 10, b * 0.36 + 18),
  }
}

const DARK_OUTLINE = '#2f2b3b'

// ============================================================================
// Modular Pixel-Art Renderer (16x24 Virtual Pixels -> Any Integer Scale)
// ============================================================================

export function drawCharacterToContext(
  ctx,
  rawAppearance,
  {
    direction = 'down',
    step = 0, // 0 = idle, 1 = left stride, 2 = idle/mid, 3 = right stride
    isSitting = false,
    scale = 2,
    offsetX = 0,
    offsetY = 0,
  } = {}
) {
  const app = normalizeAppearance(rawAppearance)
  const skin = makeSkinRamp(app.skinHex)
  const hair = makeRamp(app.hairHex)
  const outfit = makeRamp(app.outfitHex)
  const eye = makeRamp(app.eyeHex)

  // Subtle pants tone harmonized with outfit
  const pantsHex =
    app.outfitStyle === 'overalls'
      ? 0x3b5998
      : app.outfitStyle === 'dress'
        ? app.outfitHex
        : app.outfitHex === 0x464b5c
          ? 0x323747
          : 0x454a63
  const pants = makeRamp(pantsHex)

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

  const isMovingStep = step === 1 || step === 3
  const bob = isSitting ? 2 : isMovingStep ? -1 : 0
  const leftSwing = isSitting ? 0 : step === 1 ? -1 : step === 3 ? 1 : 0
  const rightSwing = -leftSwing

  const hy = bob // Head Y offset
  const by = bob // Body Y offset

  // --------------------------------------------------------------------------
  // LAYER 1: Back Accessories (Cape / Backpack visible when facing down/side)
  // --------------------------------------------------------------------------
  if (app.bag === 'cape' && direction !== 'up') {
    px(3, 14 + by, 10, 6, '#5c2838')
    px(4, 15 + by, 8, 5, '#8c384f')
    px(4, 19 + by, 8, 1, '#5c2838')
  }
  if (app.bag === 'backpack' && (direction === 'left' || direction === 'right')) {
    const bx = direction === 'left' ? 11 : 2
    px(bx, 13 + by, 3, 6, DARK_OUTLINE)
    px(bx + (direction === 'left' ? 0 : 1), 14 + by, 2, 4, '#8b5e3c')
    px(bx + (direction === 'left' ? 0 : 1), 14 + by, 2, 1, '#b88356')
  }

  // --------------------------------------------------------------------------
  // LAYER 2: Back Hair (for long hair behind shoulders)
  // --------------------------------------------------------------------------
  if (app.hairStyle === 'wavy-long' || app.hairStyle === 'bob' || app.hairStyle === 'side-swept') {
    const backLen = app.hairStyle === 'wavy-long' ? 16 : 14
    px(2, 8 + hy, 12, backLen - 8, hair.outline)
    px(3, 9 + hy, 10, backLen - 9, hair.deep)
  }

  // --------------------------------------------------------------------------
  // LAYER 3: Legs, Shoes & Torso Outfit
  // --------------------------------------------------------------------------
  const drawLegsAndOutfit = () => {
    // Feet / Legs (crisp chibi feet with clean center gap like modern 16x32 RPG sprites)
    if (isSitting) {
      // Tucked seated legs & little shoes
      px(4, 19 + by, 3, 3, DARK_OUTLINE)
      px(9, 19 + by, 3, 3, DARK_OUTLINE)
      px(5, 19 + by, 2, 2, pants.base)
      px(9, 19 + by, 2, 2, pants.base)
      px(5, 20 + by, 2, 1, '#3c374b')
      px(9, 20 + by, 2, 1, '#3c374b')
      px(6, 18 + by, 4, 2, pants.shade)
    } else if (direction === 'left' || direction === 'right') {
      const f1 = 5 + (step === 1 ? -1 : step === 3 ? 1 : 0)
      const f2 = 8 + (step === 1 ? 1 : step === 3 ? -1 : 0)
      px(5, 18 + by, 6, 2, pants.shade)
      // Back foot
      px(f1, 19 + by, 3, 4, DARK_OUTLINE)
      px(f1 + 1, 19 + by, 1, 2, pants.shade)
      p(f1 + 1, 21 + by, '#3a3548')
      // Front foot
      px(f2, 19 + by, 4, 4, DARK_OUTLINE)
      px(f2 + 1, 19 + by, 2, 2, pants.base)
      px(f2 + 1, 21 + by, 2, 1, '#4c465e')
    } else {
      const ly = 19 + by + (step === 1 ? -1 : 0)
      const ry = 19 + by + (step === 3 ? -1 : 0)
      // Waist / hip band
      px(4, 18 + by, 8, 2, DARK_OUTLINE)
      px(5, 18 + by, 6, 1, pants.base)
      // Left leg + shoe (x: 4..7, clean 2px gap between feet at x: 7..8!)
      px(4, ly, 4, 4, DARK_OUTLINE)
      px(5, ly, 2, 2, pants.base)
      px(5, ly + 2, 2, 1, '#433e54')
      // Right leg + shoe (x: 8..11)
      px(8, ry, 4, 4, DARK_OUTLINE)
      px(9, ry, 2, 2, pants.base)
      px(9, ry + 2, 2, 1, '#433e54')
      // Crisp 2px center separation between shoes at bottom
      ctx.clearRect(
        Math.round(offsetX + 7 * scale),
        Math.round(offsetY + (21 + by) * scale),
        Math.round(2 * scale),
        Math.round(2 * scale)
      )
    }

    // Main Torso Block (narrower profile in side views, 10px wide in front/back)
    const isSide = direction === 'left' || direction === 'right'
    const tx = isSide ? 4 : 3
    const tw = isSide ? 8 : 10

    if (app.outfitStyle === 'dress') {
      px(tx, 13 + by, tw, 7, outfit.outline)
      px(tx + 1, 14 + by, tw - 2, 5, outfit.base)
      px(tx, 17 + by, tw, 3, outfit.outline)
      px(tx + 1, 17 + by, tw - 2, 2, outfit.hi)
      px(tx + 1, 18 + by, tw - 2, 1, outfit.shade)
      px(tx + 2, 15 + by, tw - 4, 1, outfit.shade)
    } else {
      px(tx, 13 + by, tw, 6, outfit.outline)
      px(tx + 1, 14 + by, tw - 2, 4, outfit.base)
      px(tx + 1, 14 + by, tw - 2, 1, outfit.hi)
      px(tx + 1, 17 + by, tw - 2, 1, outfit.shade)
    }

    // Arms & Hands (with swing animation!)
    const handColor =
      app.gloves === 'dark'
        ? '#393b4a'
        : app.gloves === 'white'
          ? '#edf0f5'
          : app.gloves === 'accent'
            ? outfit.hi
            : skin.base

    if (isSide) {
      const armX = direction === 'left' ? 7 : 6
      px(armX, 14 + by + leftSwing, 3, 4, outfit.outline)
      px(armX + 1, 15 + by + leftSwing, 1, 2, outfit.hi)
      p(armX + 1, 17 + by + leftSwing, handColor)
    } else {
      // Left arm
      px(2, 14 + by + leftSwing, 2, 4, outfit.outline)
      p(3, 15 + by + leftSwing, outfit.base)
      p(2, 16 + by + leftSwing, handColor)
      p(3, 16 + by + leftSwing, handColor)
      // Right arm
      px(12, 14 + by + rightSwing, 2, 4, outfit.outline)
      p(12, 15 + by + rightSwing, outfit.base)
      p(12, 16 + by + rightSwing, handColor)
      p(13, 16 + by + rightSwing, handColor)
    }

    // Outfit-specific rich pixel details (front view only so side/back stay clean)
    if (direction === 'down') {
      switch (app.outfitStyle) {
        case 'hoodie': {
          // Hood collar + drawstrings + kangaroo pocket
          px(5, 14 + by, 6, 1, outfit.shade)
          p(6, 15 + by, '#f1f5f9')
          p(9, 15 + by, '#f1f5f9')
          px(5, 16 + by, 6, 2, outfit.shade)
          px(6, 16 + by, 4, 1, outfit.hi)
          break
        }
        case 'scarf-sweater': {
          // Chunky knitted scarf around neck
          px(4, 13 + by, 8, 2, outfit.hi)
          px(5, 14 + by, 6, 1, outfit.shade)
          px(9, 15 + by, 2, 2, outfit.hi)
          px(4, 15 + by, 5, 3, pants.base)
          px(11, 15 + by, 1, 3, pants.base)
          break
        }
        case 'jacket-tee': {
          // Open layered jacket over crisp neutral tee + subtle stripe
          px(6, 14 + by, 4, 4, '#2f3342')
          px(7, 14 + by, 2, 1, '#e2e8f0')
          px(6, 16 + by, 4, 1, '#475569')
          px(4, 14 + by, 2, 4, outfit.base)
          px(10, 14 + by, 2, 4, outfit.base)
          p(5, 15 + by, outfit.hi)
          p(10, 15 + by, outfit.hi)
          break
        }
        case 'blazer': {
          // Crisp white shirt V + crimson tie + suit lapels
          px(6, 14 + by, 4, 2, '#f8fafc')
          px(7, 14 + by, 2, 3, '#c95252')
          p(5, 16 + by, outfit.hi)
          p(10, 16 + by, outfit.hi)
          break
        }
        case 'cardigan': {
          // Soft V-neck cardigan over clean collared blouse
          px(6, 14 + by, 4, 2, '#f8fafc')
          px(7, 16 + by, 2, 2, '#e2e8f0')
          px(4, 14 + by, 2, 4, outfit.base)
          px(10, 14 + by, 2, 4, outfit.base)
          p(5, 15 + by, outfit.hi)
          p(10, 15 + by, outfit.hi)
          p(7, 16 + by, outfit.shade)
          break
        }
        case 'turtleneck': {
          px(5, 13 + by, 6, 2, outfit.shade)
          px(6, 14 + by, 4, 1, outfit.hi)
          p(6, 16 + by, outfit.hi)
          break
        }
        case 'lab-coat': {
          px(4, 14 + by, 8, 5, '#eef2f6')
          px(6, 14 + by, 4, 4, outfit.base)
          px(4, 14 + by, 2, 5, '#f8fafc')
          px(10, 14 + by, 2, 5, '#f8fafc')
          p(10, 16 + by, '#10b981')
          p(11, 16 + by, '#3b82f6')
          break
        }
        case 'overalls': {
          px(4, 14 + by, 8, 2, '#f8fafc')
          px(5, 14 + by, 1, 4, outfit.base)
          px(10, 14 + by, 1, 4, outfit.base)
          px(5, 16 + by, 6, 2, outfit.base)
          p(5, 16 + by, '#fbbf24')
          p(10, 16 + by, '#fbbf24')
          break
        }
        case 'varsity': {
          p(3, 15 + by + leftSwing, '#f1f5f9')
          p(12, 15 + by + rightSwing, '#f1f5f9')
          px(6, 14 + by, 4, 1, '#f1f5f9')
          px(7, 15 + by, 2, 2, '#f8fafc')
          break
        }
        case 'vest': {
          p(3, 15 + by + leftSwing, '#e2e8f0')
          p(12, 15 + by + rightSwing, '#e2e8f0')
          px(5, 14 + by, 6, 4, outfit.base)
          px(7, 14 + by, 2, 4, outfit.shade)
          px(5, 15 + by, 2, 1, outfit.hi)
          px(9, 15 + by, 2, 1, outfit.hi)
          break
        }
        case 'jumpsuit': {
          px(4, 14 + by, 8, 5, outfit.base)
          px(7, 14 + by, 2, 4, outfit.shade)
          px(4, 17 + by, 8, 1, '#3a3548')
          px(7, 17 + by, 2, 1, '#fbbf24')
          break
        }
        default:
          break
      }
    } else if (app.outfitStyle === 'scarf-sweater') {
      px(tx + 1, 13 + by, tw - 2, 2, outfit.hi)
    }

    // Back Cape / Backpack when facing UP
    if (direction === 'up') {
      if (app.bag === 'backpack') {
        px(4, 13 + by, 8, 6, DARK_OUTLINE)
        px(5, 14 + by, 6, 4, '#8b5e3c')
        px(5, 14 + by, 6, 1, '#b88356')
        px(6, 16 + by, 4, 1, '#68442a')
      } else if (app.bag === 'cape') {
        px(3, 13 + by, 10, 8, '#5c2838')
        px(4, 14 + by, 8, 6, '#9f3f59')
        px(5, 14 + by, 6, 1, '#c95c78')
      }
    }
    if (app.bag === 'messenger' && direction !== 'up') {
      // Diagonal satchel strap across torso
      p(5, 14 + by, '#68442a')
      p(6, 15 + by, '#8b5e3c')
      p(7, 16 + by, '#68442a')
      p(8, 17 + by, '#8b5e3c')
      px(9, 17 + by, 3, 2, '#68442a')
      p(10, 17 + by, '#fbbf24')
    }
  }

  drawLegsAndOutfit()

  // --------------------------------------------------------------------------
  // LAYER 4: Rounded Chibi Head & Skin Shading
  // --------------------------------------------------------------------------
  // Outer rounded silhouette (no sharp corner pixels!)
  px(4, 4 + hy, 8, 1, skin.outline)
  px(3, 5 + hy, 10, 8, skin.outline)
  px(2, 6 + hy, 12, 6, skin.outline)
  px(4, 13 + hy, 8, 1, DARK_OUTLINE) // chin line

  // Skin fill
  px(4, 5 + hy, 8, 8, skin.base)
  px(3, 6 + hy, 10, 6, skin.base)
  // Soft forehead highlight & lower chin shadow
  px(5, 6 + hy, 6, 2, skin.hi)
  px(4, 12 + hy, 8, 1, skin.shade)
  // Cute pixel ears on sides
  if (direction === 'down' || direction === 'up') {
    p(2, 10 + hy, skin.shade)
    p(13, 10 + hy, skin.shade)
  }

  // --------------------------------------------------------------------------
  // LAYER 5: Eyes, Blush & Face Extras (when not facing UP)
  // --------------------------------------------------------------------------
  if (direction === 'down') {
    // Subtle cute blush under eyes (signature LimeZu / TinyFloor charm!)
    p(4, 11 + hy, skin.blush)
    p(11, 11 + hy, skin.blush)
    if (app.faceExtra === 'blush') {
      p(3, 11 + hy, skin.blush)
      p(12, 11 + hy, skin.blush)
    }

    // Vertical 1x2 expressive eyes (dark pupil top, colored iris bottom)
    p(5, 9 + hy, '#231f2e')
    p(5, 10 + hy, eye.base)
    p(10, 9 + hy, '#231f2e')
    p(10, 10 + hy, eye.base)

    // Face extras
    if (app.faceExtra === 'freckles') {
      p(4, 10 + hy, skin.shade)
      p(11, 10 + hy, skin.shade)
      p(6, 11 + hy, skin.shade)
      p(9, 11 + hy, skin.shade)
    } else if (app.faceExtra === 'stubble') {
      px(5, 12 + hy, 6, 1, skin.shade)
      p(6, 12 + hy, hair.shade)
      p(9, 12 + hy, hair.shade)
    } else if (app.faceExtra === 'beard') {
      px(4, 11 + hy, 8, 3, hair.outline)
      px(5, 11 + hy, 6, 2, hair.base)
      px(6, 12 + hy, 4, 1, hair.shade)
    } else if (app.faceExtra === 'mustache') {
      px(5, 11 + hy, 6, 1, hair.base)
      p(5, 11 + hy, hair.shade)
      p(10, 11 + hy, hair.shade)
    } else if (app.faceExtra === 'mask') {
      px(4, 10 + hy, 8, 3, '#cbd5e1')
      px(5, 10 + hy, 6, 2, '#f8fafc')
      p(3, 11 + hy, '#94a3b8')
      p(12, 11 + hy, '#94a3b8')
    }
  } else if (direction === 'left') {
    p(5, 9 + hy, '#231f2e')
    p(5, 10 + hy, eye.base)
    p(6, 11 + hy, skin.blush)
    if (app.faceExtra === 'beard') {
      px(3, 11 + hy, 4, 2, hair.base)
    } else if (app.faceExtra === 'mask') {
      px(3, 10 + hy, 4, 3, '#f8fafc')
    }
  } else if (direction === 'right') {
    p(10, 9 + hy, '#231f2e')
    p(10, 10 + hy, eye.base)
    p(9, 11 + hy, skin.blush)
    if (app.faceExtra === 'beard') {
      px(9, 11 + hy, 4, 2, hair.base)
    } else if (app.faceExtra === 'mask') {
      px(9, 10 + hy, 4, 3, '#f8fafc')
    }
  }

  // --------------------------------------------------------------------------
  // LAYER 6: Front / Crown Hair (16 Rich Shaded Hairstyles!)
  // --------------------------------------------------------------------------
  const drawHair = () => {
    if (app.hairStyle === 'none') return

    // Back-of-head full hair cover when facing UP
    if (direction === 'up') {
      px(3, 4 + hy, 10, 8, hair.outline)
      px(2, 5 + hy, 12, 6, hair.outline)
      px(4, 5 + hy, 8, 7, hair.base)
      px(3, 6 + hy, 10, 5, hair.base)
      px(5, 5 + hy, 6, 2, hair.hi)
      px(4, 10 + hy, 8, 2, hair.shade)
      if (app.hairStyle === 'wavy-long' || app.hairStyle === 'bob') {
        const len = app.hairStyle === 'wavy-long' ? 5 : 3
        px(3, 12 + hy, 10, len, hair.outline)
        px(4, 12 + hy, 8, len - 1, hair.shade)
      }
      if (app.hairStyle === 'bun') {
        px(6, 2 + hy, 4, 3, hair.outline)
        px(7, 2 + hy, 2, 2, hair.hi)
      }
      if (app.hairStyle === 'pigtails') {
        px(1, 4 + hy, 3, 4, hair.outline)
        px(2, 5 + hy, 2, 2, hair.base)
        px(12, 4 + hy, 3, 4, hair.outline)
        px(12, 5 + hy, 2, 2, hair.base)
      }
      return
    }

    // Standard base crown (shared foundation for most hairstyles)
    const drawCrown = (topY = 3) => {
      px(4, topY + hy, 8, 1, hair.outline)
      px(3, topY + 1 + hy, 10, 4, hair.outline)
      px(2, topY + 2 + hy, 12, 4, hair.outline)
      px(4, topY + 1 + hy, 8, 4, hair.base)
      px(3, topY + 2 + hy, 10, 3, hair.base)
      px(5, topY + 1 + hy, 5, 1, hair.hi)
      px(4, topY + 2 + hy, 4, 1, hair.hi)
      // Side temple hair
      px(2, 7 + hy, 2, 3, hair.outline)
      p(3, 7 + hy, hair.shade)
      px(12, 7 + hy, 2, 3, hair.outline)
      p(12, 7 + hy, hair.shade)
    }

    switch (app.hairStyle) {
      case 'buzz': {
        px(4, 4 + hy, 8, 3, hair.outline)
        px(3, 5 + hy, 10, 2, hair.outline)
        px(4, 5 + hy, 8, 2, hair.base)
        px(5, 5 + hy, 5, 1, hair.hi)
        break
      }
      case 'short-neat': {
        drawCrown(3)
        px(4, 7 + hy, 8, 1, hair.shade)
        p(6, 8 + hy, skin.shade)
        p(9, 8 + hy, skin.shade)
        break
      }
      case 'quiff': {
        // Tall voluminous pompadour / swept crest
        px(4, 2 + hy, 7, 2, hair.outline)
        drawCrown(3)
        px(5, 2 + hy, 6, 3, hair.base)
        px(5, 2 + hy, 4, 1, hair.hi)
        px(6, 3 + hy, 4, 1, hair.hi)
        px(4, 7 + hy, 8, 1, hair.shade)
        break
      }
      case 'spiky': {
        drawCrown(3)
        // Spikes sticking up & out
        p(4, 2 + hy, hair.outline)
        p(7, 1 + hy, hair.outline)
        p(10, 2 + hy, hair.outline)
        p(5, 2 + hy, hair.hi)
        p(7, 2 + hy, hair.hi)
        p(9, 2 + hy, hair.base)
        p(1, 6 + hy, hair.base)
        p(14, 6 + hy, hair.base)
        // Jagged bangs
        p(5, 8 + hy, hair.shade)
        p(8, 8 + hy, hair.base)
        p(11, 8 + hy, hair.shade)
        break
      }
      case 'messy': {
        // Tousled bedhead (signature hero style in screenshots!)
        drawCrown(3)
        p(5, 2 + hy, hair.outline)
        p(8, 2 + hy, hair.outline)
        p(10, 2 + hy, hair.outline)
        p(6, 2 + hy, hair.hi)
        p(9, 2 + hy, hair.hi)
        p(1, 7 + hy, hair.base)
        p(14, 7 + hy, hair.base)
        // Wispy bangs over forehead (kept above y=9 so eyes stay crisp in all directions!)
        if (direction === 'down') {
          px(4, 7 + hy, 2, 2, hair.shade)
          px(7, 7 + hy, 2, 1, hair.base)
          px(10, 7 + hy, 2, 2, hair.shade)
        } else {
          px(5, 7 + hy, 6, 1, hair.shade)
        }
        break
      }
      case 'parted': {
        drawCrown(3)
        // Center parting exposing forehead triangle
        p(7, 6 + hy, hair.shade)
        p(8, 6 + hy, hair.shade)
        p(7, 7 + hy, skin.shade)
        p(8, 7 + hy, skin.shade)
        px(4, 7 + hy, 3, 2, hair.base)
        px(9, 7 + hy, 3, 2, hair.base)
        break
      }
      case 'side-swept': {
        drawCrown(3)
        // Diagonal swept bangs across forehead
        px(4, 7 + hy, 6, 1, hair.base)
        px(4, 8 + hy, 4, 1, hair.shade)
        px(2, 8 + hy, 2, 5, hair.outline)
        p(3, 9 + hy, hair.base)
        p(3, 11 + hy, hair.shade)
        px(12, 8 + hy, 2, 4, hair.outline)
        p(12, 9 + hy, hair.shade)
        break
      }
      case 'bob': {
        drawCrown(3)
        px(4, 7 + hy, 8, 1, hair.shade)
        // Soft curved side bob framing cheeks
        px(2, 8 + hy, 2, 5, hair.outline)
        px(12, 8 + hy, 2, 5, hair.outline)
        px(3, 8 + hy, 1, 4, hair.base)
        px(12, 8 + hy, 1, 4, hair.base)
        break
      }
      case 'wavy-long': {
        drawCrown(3)
        px(4, 7 + hy, 3, 1, hair.base)
        px(9, 7 + hy, 3, 1, hair.base)
        // Long flowing side locks down onto shoulders
        px(2, 8 + hy, 2, 8, hair.outline)
        px(12, 8 + hy, 2, 8, hair.outline)
        px(3, 8 + hy, 1, 7, hair.base)
        px(12, 8 + hy, 1, 7, hair.base)
        p(3, 10 + hy, hair.hi)
        p(12, 10 + hy, hair.hi)
        break
      }
      case 'curly': {
        // Rounded voluminous curly afro / cloud crown
        px(4, 2 + hy, 8, 1, hair.outline)
        px(3, 3 + hy, 10, 4, hair.outline)
        px(2, 4 + hy, 12, 4, hair.outline)
        px(4, 3 + hy, 8, 4, hair.base)
        px(3, 4 + hy, 10, 3, hair.base)
        // Curly highlight tufts
        p(5, 3 + hy, hair.hi)
        p(8, 3 + hy, hair.hi)
        p(10, 4 + hy, hair.hi)
        p(4, 5 + hy, hair.shade)
        p(7, 5 + hy, hair.shade)
        p(10, 6 + hy, hair.shade)
        break
      }
      case 'bangs': {
        drawCrown(3)
        px(4, 7 + hy, 8, 2, hair.base)
        px(4, 8 + hy, 8, 1, hair.shade)
        p(6, 8 + hy, skin.shade)
        p(10, 8 + hy, skin.shade)
        break
      }
      case 'bun': {
        // Cute top bun
        px(6, 1 + hy, 4, 3, hair.outline)
        px(7, 1 + hy, 2, 2, hair.base)
        p(7, 1 + hy, hair.hi)
        px(6, 3 + hy, 4, 1, outfit.hi) // hair tie ribbon!
        drawCrown(3)
        px(4, 7 + hy, 8, 1, hair.shade)
        break
      }
      case 'undercut': {
        // High fade sides + tall center crest
        px(5, 2 + hy, 6, 5, hair.outline)
        px(6, 2 + hy, 4, 4, hair.base)
        px(6, 2 + hy, 3, 1, hair.hi)
        px(4, 5 + hy, 8, 2, hair.shade)
        break
      }
      case 'pigtails': {
        drawCrown(3)
        px(1, 3 + hy, 3, 4, hair.outline)
        px(2, 4 + hy, 2, 2, hair.base)
        p(2, 4 + hy, hair.hi)
        px(12, 3 + hy, 3, 4, hair.outline)
        px(12, 4 + hy, 2, 2, hair.base)
        p(13, 4 + hy, hair.hi)
        px(4, 7 + hy, 8, 1, hair.shade)
        break
      }
      case 'classic':
      default: {
        drawCrown(3)
        px(4, 6 + hy, 8, 1, hair.shade)
        p(10, 5 + hy, hair.hi)
        p(5, 7 + hy, hair.base)
        break
      }
    }
  }

  drawHair()

  // --------------------------------------------------------------------------
  // LAYER 7: Glasses (Crisp front & side frames)
  // --------------------------------------------------------------------------
  if (app.glasses !== 'none' && direction !== 'up') {
    if (direction === 'down') {
      if (app.glasses === 'round' || app.glasses === 'square') {
        const frame = app.glasses === 'round' ? '#475569' : '#262433'
        px(3, 8 + hy, 4, 3, frame)
        px(9, 8 + hy, 4, 3, frame)
        px(7, 9 + hy, 2, 1, frame)
        px(4, 9 + hy, 2, 1, '#bae6fd')
        px(10, 9 + hy, 2, 1, '#bae6fd')
        p(5, 9 + hy, '#231f2e')
        p(10, 9 + hy, '#231f2e')
      } else if (app.glasses === 'shades') {
        px(3, 8 + hy, 5, 3, '#1e1b2e')
        px(8, 8 + hy, 5, 3, '#1e1b2e')
        p(4, 9 + hy, '#64748b')
        p(9, 9 + hy, '#64748b')
      } else if (app.glasses === 'monocle') {
        px(9, 8 + hy, 3, 3, '#eab308')
        p(10, 9 + hy, '#fef08a')
        p(12, 11 + hy, '#ca8a04')
      } else if (app.glasses === 'visor') {
        px(3, 8 + hy, 10, 3, '#1e293b')
        px(4, 9 + hy, 8, 1, '#38bdf8')
        px(5, 9 + hy, 3, 1, '#bae6fd')
      }
    } else {
      const gx = direction === 'left' ? 3 : 10
      const frame = app.glasses === 'shades' ? '#1e1b2e' : '#334155'
      px(gx, 8 + hy, 3, 3, frame)
      p(gx + 1, 9 + hy, app.glasses === 'visor' ? '#38bdf8' : '#bae6fd')
    }
  }

  // --------------------------------------------------------------------------
  // LAYER 8: Hats & Headgear (11 Distinct Detailed Pixel Hats!)
  // --------------------------------------------------------------------------
  const drawHat = () => {
    switch (app.hat) {
      case 'cap-red':
      case 'cap-blue': {
        const cap = makeRamp(app.hat === 'cap-red' ? 0xd94646 : 0x3b7dd8)
        px(3, 2 + hy, 10, 4, cap.outline)
        px(4, 3 + hy, 8, 2, cap.base)
        px(5, 3 + hy, 4, 1, cap.hi)
        p(7, 3 + hy, '#f8fafc') // cap emblem
        p(8, 3 + hy, '#f8fafc')
        if (direction !== 'up') {
          px(3, 5 + hy, 10, 2, cap.shade)
          px(4, 6 + hy, 8, 1, cap.outline)
        }
        break
      }
      case 'beanie': {
        const b = makeRamp(0x52657a)
        px(3, 2 + hy, 10, 5, b.outline)
        px(4, 3 + hy, 8, 3, b.base)
        px(5, 3 + hy, 6, 1, b.hi)
        px(3, 5 + hy, 10, 2, b.shade) // folded cuff
        p(6, 5 + hy, '#f59e0b') // cozy patch
        p(7, 5 + hy, '#f59e0b')
        break
      }
      case 'fedora': {
        const f = makeRamp(0x9a6b43)
        px(4, 2 + hy, 8, 3, f.outline)
        px(5, 3 + hy, 6, 2, f.base)
        px(2, 5 + hy, 12, 2, f.outline)
        px(3, 5 + hy, 10, 1, f.hi)
        px(4, 4 + hy, 8, 1, '#3b2c35') // ribbon band
        break
      }
      case 'beret': {
        const b = makeRamp(0xb5445c)
        px(3, 2 + hy, 10, 4, b.outline)
        px(4, 3 + hy, 8, 2, b.base)
        px(5, 2 + hy, 6, 1, b.hi)
        p(8, 1 + hy, b.outline) // stem
        break
      }
      case 'headphones': {
        // Studio over-ear headphones
        px(4, 2 + hy, 8, 1, '#334155')
        px(3, 3 + hy, 1, 6, '#334155')
        px(12, 3 + hy, 1, 6, '#334155')
        px(1, 7 + hy, 2, 4, '#1e293b')
        px(13, 7 + hy, 2, 4, '#1e293b')
        p(2, 8 + hy, '#38bdf8')
        p(13, 8 + hy, '#38bdf8')
        break
      }
      case 'chef': {
        px(4, 0 + hy, 8, 5, '#475569')
        px(5, 1 + hy, 6, 4, '#f8fafc')
        px(4, 1 + hy, 8, 2, '#f8fafc')
        px(4, 4 + hy, 8, 2, '#e2e8f0')
        break
      }
      case 'crown': {
        px(4, 2 + hy, 8, 3, '#92400e')
        p(4, 1 + hy, '#fbbf24')
        p(7, 1 + hy, '#fbbf24')
        p(8, 1 + hy, '#fbbf24')
        p(11, 1 + hy, '#fbbf24')
        px(5, 2 + hy, 6, 2, '#fbbf24')
        p(7, 3 + hy, '#ef4444')
        p(8, 3 + hy, '#38bdf8')
        break
      }
      case 'cat-ears': {
        px(3, 2 + hy, 3, 3, DARK_OUTLINE)
        p(4, 3 + hy, '#f472b6')
        px(10, 2 + hy, 3, 3, DARK_OUTLINE)
        p(11, 3 + hy, '#f472b6')
        break
      }
      case 'sprout': {
        // Signature Grove sprout leaf!
        p(7, 2 + hy, '#15803d')
        p(8, 2 + hy, '#15803d')
        px(5, 1 + hy, 3, 2, '#22c55e')
        px(8, 0 + hy, 3, 2, '#4ade80')
        p(6, 1 + hy, '#86efac')
        break
      }
      case 'santa': {
        px(3, 5 + hy, 10, 2, '#f8fafc')
        px(4, 2 + hy, 8, 3, '#dc2626')
        px(6, 1 + hy, 5, 2, '#ef4444')
        px(11, 2 + hy, 2, 2, '#f8fafc')
        break
      }
      default:
        break
    }
  }

  drawHat()
}

export function createRandomAppearance() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
  return {
    skinHex: pick(SKIN_PALETTE.slice(0, 8)).hex,
    eyeHex: pick(EYE_PALETTE).hex,
    hairStyle: pick(HAIR_STYLES.slice(1)).id,
    hairHex: pick(HAIR_PALETTE).hex,
    outfitStyle: pick(OUTFIT_STYLES).id,
    outfitHex: pick(OUTFIT_PALETTE).hex,
    faceExtra: Math.random() < 0.35 ? pick(FACE_EXTRAS.slice(1)).id : 'none',
    glasses: Math.random() < 0.3 ? pick(GLASSES_STYLES.slice(1)).id : 'none',
    hat: Math.random() < 0.3 ? pick(HAT_STYLES.slice(1)).id : 'none',
    gloves: Math.random() < 0.2 ? pick(GLOVES_STYLES.slice(1)).id : 'none',
    bag: Math.random() < 0.25 ? pick(BAG_STYLES.slice(1)).id : 'none',
  }
}
