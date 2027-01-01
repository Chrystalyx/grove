import React, { useRef, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import logoGrove from '@/assets/Logo_Grove.png'

const PRESETS = {
  evergreen: {
    paper: '#f3f8f5',
    ink: '#0f2f24',
    muted: '#52665b',
    line: '#d7e5dc',
    heart: '#84cc16',
    tones: ['#f3f8f5', '#d4ecdf', '#a5d7bb', '#69b38a', '#2e7c52', '#17402f', '#0f2f24'],
  },
  glacier: {
    paper: '#f2f6fa',
    ink: '#121b26',
    muted: '#637184',
    line: '#dae3ed',
    heart: '#e5484d',
    tones: ['#f2f6fa', '#d6e6f4', '#a8cae7', '#6b9ecc', '#34679a', '#1a3e66', '#0b2140'],
  },
  dusk: {
    paper: '#f8f4f7',
    ink: '#21151f',
    muted: '#7a6876',
    line: '#ecdfe8',
    heart: '#e5484d',
    tones: ['#f8f4f7', '#efdbe7', '#d9b2cb', '#b1789f', '#7a4975', '#4a2750', '#25102c'],
  },
  sepia: {
    paper: '#f7f2ea',
    ink: '#231a10',
    muted: '#7b6d5c',
    line: '#e9dfcf',
    heart: '#d6452f',
    tones: ['#f7f2ea', '#efdfc6', '#ddbb8d', '#bb8a55', '#8a5a2e', '#5a3518', '#2f1a0b'],
  },
  night: {
    paper: '#091510',
    ink: '#e2eee7',
    muted: '#80998c',
    line: '#183024',
    heart: '#bef264',
    tones: ['#091510', '#0e231b', '#133527', '#1a4e38', '#236e4e', '#329668', '#a3e635'],
  },
}

const DEFAULT_COLUMNS = [
  {
    title: 'Company',
    links: [
      { label: 'Home', href: '#home' },
      { label: 'Services', href: '#services' },
      { label: 'Projects', href: '#projects', badge: 'New' },
      { label: 'Blog', href: '#blog' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Web Development', href: '#services' },
      { label: 'Mobile Apps', href: '#services' },
      { label: 'Website Redesign', href: '#services' },
      { label: 'AI & Automation', href: '#services' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Privacy Policy', href: '#privacy' },
      { label: 'Terms of Service', href: '#terms' },
      { label: 'Admin login', href: '#login' },
    ],
  },
]

const DEFAULT_SOCIALS = [
  { icon: 'instagram', href: 'https://instagram.com' },
  { icon: 'threads', href: 'https://www.threads.net' },
  { icon: 'tiktok', href: 'https://www.tiktok.com' },
]

const SOCIAL_NAMES = {
  x: 'X',
  instagram: 'Instagram',
  threads: 'Threads',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  github: 'GitHub',
  youtube: 'YouTube',
}

const SANS_STACK = '"Lexend", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
const HEADING_STACK = '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'

export function rdfHex(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || '').trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1]
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

export function rdfPack(rgb) {
  return ((255 << 24) | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0]) >>> 0
}

export const RDF_BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64)

export function rdfDither(tone, n, b) {
  const t = tone < 0 ? 0 : tone > 1 ? 1 : tone
  const v = Math.floor(t * (n - 1) + b)
  return v > n - 1 ? n - 1 : v
}

export function rdfHash(x, y, seed) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

export function rdfNoise(x, y, seed) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = rdfHash(xi, yi, seed)
  const b = rdfHash(xi + 1, yi, seed)
  const c = rdfHash(xi, yi + 1, seed)
  const d = rdfHash(xi + 1, yi + 1, seed)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

export function rdfFbm(x, y, seed, octaves) {
  let sum = 0
  let amp = 0.5
  let norm = 0
  for (let o = 0; o < octaves; o++) {
    sum += rdfNoise(x, y, seed + o * 31) * amp
    norm += amp
    x *= 2.03
    y *= 2.03
    amp *= 0.5
  }
  return norm > 0 ? sum / norm : 0
}

export function rdfSmooth(e0, e1, x) {
  const t = e1 === e0 ? (x < e0 ? 0 : 1) : Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

export function rdfEase(t) {
  const c = t < 0 ? 0 : t > 1 ? 1 : t
  return 1 - Math.pow(1 - c, 3)
}

export function rdfRidgeline(cols, rows, i, layers, seed, margin) {
  const k = layers > 1 ? i / (layers - 1) : 1
  const n = cols + margin * 2
  const out = new Float32Array(n)
  const base = rows * (0.38 + 0.66 * Math.pow(k, 1.4))
  const amp = rows * (0.2 + 0.24 * k)
  const freq = 6 - 3.8 * k
  const flankL = rows * 0.5 * k * k * k * (0.55 + 0.6 * rdfHash(i, 11, seed))
  const flankR = rows * 0.5 * k * k * k * (0.55 + 0.6 * rdfHash(i, 13, seed))
  const ceil = rows * 0.17
  const tilt = (rdfHash(i, 7, seed) - 0.5) * rows * 0.34 * (0.4 + k)
  const s = (seed | 0) * 13 + i * 101
  for (let x = 0; x < n; x++) {
    const u = (x - margin) / cols
    const r1 = 1 - Math.abs(rdfNoise(u * freq + i * 3.7, 0.5, s) * 2 - 1)
    const r2 = 1 - Math.abs(rdfNoise(u * freq * 2.3, 3.5, s + 1) * 2 - 1)
    const f = rdfFbm(u * freq * 4.1, 9.5, s + 2, 3)
    const h = r1 * r1 * 0.62 + r2 * 0.24 + f * 0.14
    const e = Math.min(1.2, Math.abs(u * 2 - 1))
    const y = base - h * amp + tilt * (u - 0.5) * 2 - (u < 0.5 ? flankL : flankR) * e * e * Math.sqrt(e)
    out[x] = y < ceil ? ceil - (ceil - y) * 0.25 : y
  }
  return out
}

export function rdfElevation(crest, rows, layer, layers) {
  const up = rows > 0 ? 1 - Math.min(1, Math.max(0, crest / rows)) : 0
  return Math.round(420 + up * 2600 + (layers - 1 - layer) * 140)
}

const RDF_CSS = `
.rdf-root {
  position: relative; display: flex; flex-direction: column; width: 100%; overflow: hidden; isolation: isolate;
  background: var(--rdf-paper); color: var(--rdf-ink); font-family: var(--rdf-sans);
  -webkit-font-smoothing: antialiased; --rdf-pad: clamp(20px, 3.2vw, 30px);
  border-top-left-radius: clamp(32px, 4vw, 56px);
  border-top-right-radius: clamp(32px, 4vw, 56px);
  border-top: 1px solid var(--rdf-line);
  box-shadow: 0 -12px 36px rgba(15, 47, 36, 0.05);
  margin-top: -36px;
  z-index: 20;
}
.rdf-frame {
  position: relative; display: block;
  width: 100%; max-width: var(--rdf-max); margin: 0 auto; z-index: 2;
}

.rdf-r {
  opacity: 0; transform: translateY(12px); filter: blur(5px);
  transition: opacity .9s cubic-bezier(.2,.7,.1,1), transform 1s cubic-bezier(.2,.7,.1,1), filter .9s ease;
  transition-delay: calc(var(--d, 0) * 1ms);
}
.rdf-in .rdf-r { opacity: 1; transform: none; filter: none; }

.rdf-top {
  position: relative; z-index: 2; display: grid;
  grid-template-columns: minmax(0, 1.9fr) repeat(var(--rdf-n), minmax(0, 1fr));
  gap: 28px; padding: clamp(44px, 6.4vw, 80px) var(--rdf-pad) clamp(30px, 4vw, 52px);
}
.rdf-brand { display: flex; flex-direction: column; align-items: flex-start; gap: 20px; }
.rdf-logo {
  display: inline-flex; align-items: center; gap: 12px; color: var(--rdf-ink); text-decoration: none;
  font-family: var(--rdf-heading); font-size: 24px; font-weight: 600; letter-spacing: -.035em; line-height: 1;
}
.rdf-tag { margin: 0; max-width: 32ch; font-size: 13.5px; line-height: 1.55; color: var(--rdf-muted); text-wrap: pretty; }
.rdf-social { display: flex; gap: 8px; margin: 2px 0 0 -4px; padding: 0; list-style: none; }
.rdf-social a {
  display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9999px;
  color: var(--rdf-muted); border: 1px solid var(--rdf-line);
  transition: color .3s ease, border-color .3s ease, background-color .3s ease, transform .45s cubic-bezier(.2,.7,.1,1);
}
.rdf-social a:hover {
  color: #0f2f24; border-color: #a3e635; background: #bef264;
  transform: translateY(-2px);
}
.rdf-social svg { width: 16px; height: 16px; display: block; }

.rdf-col h3 {
  margin: 4px 0 18px; font: 600 11px/1 var(--rdf-heading); letter-spacing: .12em; text-transform: uppercase; color: var(--rdf-muted);
}
.rdf-col ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.rdf-link {
  position: relative; display: inline-flex; align-items: center; gap: 8px;
  color: var(--rdf-ink); text-decoration: none; font-size: 14px; line-height: 1.35; letter-spacing: -.005em;
  transition: color .3s ease, transform .5s cubic-bezier(.2,.7,.1,1);
}
.rdf-link::before {
  content: ""; position: absolute; left: -12px; top: 50%; width: 7px; height: 1.5px; background: var(--rdf-accent);
  transform: scaleX(0); transform-origin: 0 50%; transition: transform .45s cubic-bezier(.2,.7,.1,1);
}
.rdf-link:hover { color: #0f2f24; transform: translateX(7px); }
.rdf-link:hover::before { transform: scaleX(1); }
.rdf-badge {
  font: 600 9px/1 var(--rdf-sans); letter-spacing: .1em; text-transform: uppercase; padding: 3px 6px; border-radius: 99px;
  color: #0f2f24; background: #bef264;
}
.rdf-link:focus-visible, .rdf-logo:focus-visible, .rdf-social a:focus-visible, .rdf-credit:focus-visible {
  outline: 2px solid var(--rdf-accent); outline-offset: 4px; border-radius: 4px;
}

.rdf-bar {
  position: relative; z-index: 2; display: flex; justify-content: space-between; align-items: center; gap: 16px;
  padding: 0 var(--rdf-pad); font-size: 12px; color: var(--rdf-muted);
}
.rdf-bar p { margin: 0; }
.rdf-credit {
  color: inherit; text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--rdf-muted) 55%, transparent);
  text-underline-offset: 3px; transition: color .3s ease, text-decoration-color .3s ease;
}
.rdf-credit:hover { color: var(--rdf-ink); text-decoration-color: currentColor; }
.rdf-heart { display: inline-block; width: 11px; height: 11px; margin: 0 3px; vertical-align: -1px; color: var(--rdf-heart); }
.rdf-credit:hover .rdf-heart { animation: rdf-beat 1s ease-in-out infinite; }
@keyframes rdf-beat { 0%, 60%, 100% { transform: scale(1); } 15% { transform: scale(1.3); } 32% { transform: scale(.95); } 45% { transform: scale(1.15); } }

.rdf-scene {
  position: relative; z-index: 1; margin-top: -64px; overflow: hidden; width: 100%;
  flex: 1 1 auto; min-height: var(--rdf-scene-min);
}
.rdf-scene canvas {
  position: absolute; left: 0; bottom: 0; display: block; width: 100%; max-width: none;
  image-rendering: pixelated; image-rendering: crisp-edges;
}
.rdf-alt {
  position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none; opacity: 0;
  transition: opacity .35s ease; font: 500 10px/1 var(--rdf-sans); letter-spacing: .08em; color: var(--rdf-ink);
}
.rdf-alt i {
  position: absolute; left: -4px; top: -4px; width: 8px; height: 8px; border-radius: 50%;
  background: var(--rdf-paper); box-shadow: 0 0 0 1.5px var(--rdf-ink);
}
.rdf-alt b { position: absolute; left: -.5px; bottom: 6px; width: 1px; height: 26px; background: var(--rdf-ink); opacity: .55; }
.rdf-alt span {
  position: absolute; left: 0; bottom: 34px; transform: translateX(-50%); white-space: nowrap; padding: 5px 7px 4px;
  border-radius: 5px; background: color-mix(in srgb, var(--rdf-paper) 88%, transparent); box-shadow: 0 0 0 1px var(--rdf-line);
  -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
}
.rdf-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (max-width: 760px) {
  .rdf-top { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); row-gap: 36px; }
  .rdf-brand { grid-column: 1 / -1; }
  .rdf-bar { flex-direction: column; align-items: flex-start; gap: 6px; }
  .rdf-scene { margin-top: -40px; }
}
@media (prefers-reduced-motion: reduce) {
  .rdf-r, .rdf-frame::before, .rdf-frame::after, .rdf-link, .rdf-link::before, .rdf-social a, .rdf-mark rect { transition: none; }
  .rdf-r { filter: none; }
  .rdf-credit:hover .rdf-heart { animation: none; }
}
`

export function RidgelineDitherFooter({
  name = 'GroveLabs',
  brandHref = '#home',
  logo,
  tagline,
  columns = DEFAULT_COLUMNS,
  socials = DEFAULT_SOCIALS,
  copyright,
  credit = { label: 'GroveLabs', href: '#home' },
  preset = 'auto',
  palette,
  seed = 7,
  ridges = 6,
  pixel = 2,
  mist = 0.8,
  drift = 1,
  radius = 130,
  interactive = true,
  altimeter = true,
  maxWidth = '1200px',
  fontFamily = SANS_STACK,
  headingFamily = HEADING_STACK,
  height = '640px',
  sceneMinHeight = '260px',
  className = '',
}) {
  const rootRef = useRef(null)
  const sceneRef = useRef(null)
  const canvasRef = useRef(null)
  const altRef = useRef(null)
  const altTextRef = useRef(null)
  const revealAt = useRef(null)
  const [inView, setInView] = useState(false)
  const [dark, setDark] = useState(false)

  const base = preset === 'auto' ? (dark ? PRESETS.night : PRESETS.evergreen) : PRESETS[preset] || PRESETS.evergreen
  const colors = { ...base, ...(palette || {}) }
  const tones = colors.tones && colors.tones.length >= 2 ? colors.tones : base.tones
  const deep = tones[Math.max(1, tones.length - 2)]
  const layers = Math.max(2, Math.min(9, Math.round(ridges)))

  const opts = useRef({ mist, drift, radius, interactive, altimeter })
  opts.current = { mist, drift, radius, interactive, altimeter }
  const key = [seed, layers, pixel, tones.join(',')].join('|')

  useEffect(() => {
    if (preset !== 'auto') return
    const read = () => {
      const root = rootRef.current
      setDark(document.documentElement.classList.contains('dark') || !!(root && root.closest('.dark')))
    }
    read()
    const mo = new MutationObserver(read)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [preset])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        if (revealAt.current === null) revealAt.current = reduced ? -Infinity : performance.now()
        setInView(true)
        io.disconnect()
      },
      { threshold: 0.15 },
    )
    io.observe(root)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const scene = sceneRef.current
    const canvas = canvasRef.current
    if (!root || !scene || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pal = new Uint32Array(tones.map((t) => rdfPack(rdfHex(t) || [128, 128, 128])))
    const nTones = pal.length

    let p = 2
    let cols = 1
    let rows = 1
    let margin = 2
    let img = null
    let buf = new Uint32Array(0)
    let tops = []
    let pools = []
    let colTop = new Float32Array(0)
    let colSlope = new Float32Array(0)
    let colPool = new Float32Array(0)
    let fog = new Float32Array(0)
    let fw = 1
    let fh = 1
    let ceil = 0
    let fadeTo = 1

    let raf = 0
    let visible = true
    let awake = true
    let lastDraw = 0
    let lastTick = performance.now()
    let tx = 0
    let ty = 0
    let ex = 0
    let ey = 0
    let inside = false
    let clear = 0
    let pt = 0
    let pe = 0
    let windV = 0
    let windX = 0
    let altShown = false
    let altLabel = ''

    const layout = () => {
      const rect = scene.getBoundingClientRect()
      p = Math.max(1, Math.round(pixel))
      cols = Math.max(8, Math.ceil(rect.width / p))
      rows = Math.max(8, Math.ceil(rect.height / p))
      canvas.width = cols
      canvas.height = rows
      canvas.style.width = '100%'
      canvas.style.height = rows * p + 'px'
      img = ctx.createImageData(cols, rows)
      buf = new Uint32Array(img.data.buffer)
      margin = Math.ceil(cols * 0.045) + 3
      ceil = Math.max(rows * 0.17, 92 / p)
      fadeTo = Math.max(rows * 0.3, 128 / p)
      tops = []
      pools = []
      for (let i = 0; i < layers; i++) {
        const t = rdfRidgeline(cols, rows, i, layers, seed, margin)
        for (let x = 0; x < t.length; x++) if (t[x] < ceil) t[x] = ceil - (ceil - t[x]) * 0.2
        const pool = new Float32Array(t.length)
        for (let x = 0; x < t.length; x++) pool[x] = 0.45 + 1.1 * rdfFbm(((x - margin) / cols) * 4, i * 5.3, seed + 9, 2)
        tops.push(t)
        pools.push(pool)
      }
      colTop = new Float32Array(layers * cols)
      colSlope = new Float32Array(layers * cols)
      colPool = new Float32Array(layers * cols)
      fw = (cols >> 1) + 2
      fh = (rows >> 1) + 2
      fog = new Float32Array(fw * fh)
      awake = true
    }

    const draw = (now) => {
      if (!img) return
      const o = opts.current
      const dt = Math.min(64, now - lastTick)
      lastTick = now
      const live = o.interactive && !reduced
      const age = revealAt.current === null ? -1 : now - revealAt.current

      const ease = 1 - Math.pow(0.82, dt / 16.7)
      const slow = 1 - Math.pow(0.93, dt / 16.7)
      ex += (tx - ex) * ease
      ey += (ty - ey) * ease
      clear += ((inside && o.interactive ? 1 : 0) - clear) * slow
      pe += ((live ? pt : 0) - pe) * slow
      windV *= Math.pow(0.965, dt / 16.7)
      windX += (windV * dt) / 1000
      const fogT = (reduced ? 0 : (now / 1000) * 0.045 * Math.max(0, o.drift)) + windX

      const sx = 9 / cols
      const sy = 4.4 / rows
      for (let gy = 0; gy < fh; gy++) {
        const ny = gy * sy
        for (let gx = 0; gx < fw; gx++) {
          const nx = gx * sx + fogT
          const warp = rdfNoise(nx * 0.45 - fogT * 0.6, ny * 0.8, 77) * 0.6
          const v = rdfFbm(nx + warp, ny + warp * 0.4, 31, 3)
          fog[gy * fw + gx] = rdfSmooth(0.3, 0.74, v)
        }
      }

      const rev = new Float32Array(layers)
      const k = new Float32Array(layers)
      const toneBase = new Float32Array(layers)
      const fogDepth = new Float32Array(layers)
      for (let i = 0; i < layers; i++) {
        k[i] = i / (layers - 1)
        rev[i] = age < 0 ? 0 : rdfEase((age - 380 - i * 170) / 1300)
        toneBase[i] = 0.16 + 0.76 * Math.pow(k[i], 1.6)
        fogDepth[i] = rows * (0.08 + 0.42 * k[i])
        const rise = (1 - rev[i]) * rows * 0.09
        const shift = Math.round(pe * (0.25 + k[i]) * 0.75 * (margin - 3))
        const t = tops[i]
        const last = t.length - 1
        for (let x = 0; x < cols; x++) {
          const at = x + margin + shift
          colTop[i * cols + x] = t[at] + rise
          colSlope[i * cols + x] = t[Math.min(last, at + 2)] - t[Math.max(0, at - 2)]
          colPool[i * cols + x] = fogDepth[i] * pools[i][at]
        }
      }
      const lift = age < 0 ? 1 : 1 - rdfEase((age - 900) / 1800)
      const mistK = Math.max(0, Math.min(1, o.mist))
      const r = Math.max(1, o.radius / p)
      const r2 = r * r

      for (let y = 0; y < rows; y++) {
        const fade = rdfSmooth(0, fadeTo, y)
        const frow = (y >> 1) * fw
        const by = (y & 7) * 8
        const dyc = (y - ey) * 1.5
        for (let x = 0; x < cols; x++) {
          let L = -1
          for (let i = layers - 1; i >= 0; i--) {
            if (y >= colTop[i * cols + x]) {
              L = i
              break
            }
          }
          let tone = 0
          let mk = 0.3
          if (L >= 0) {
            const kk = k[L]
            const d = y - colTop[L * cols + x]
            const depth = colPool[L * cols + x]
            const crest = 1 - rdfSmooth(0, depth, d) * (0.88 - 0.45 * kk)
            tone = toneBase[L] * crest
            const sl = colSlope[L * cols + x] * 0.06
            tone += (sl < -0.2 ? -0.2 : sl > 0.2 ? 0.2 : sl) * (1 - rdfSmooth(0, depth * 0.5, d))
            tone += (rdfHash(x + Math.round(colTop[L * cols + x] * 7), d | 0, L) - 0.5) * 0.07 * kk
            tone *= rev[L]
            mk = 0.95 - 0.5 * kk
          } else {
            tone = 0.05 * rdfSmooth(rows * 0.15, rows * 0.6, y)
          }

          let m = fog[frow + (x >> 1)] * mistK * mk
          if (clear > 0.01) {
            const dx = x - ex
            const q = (dx * dx + dyc * dyc) / r2
            if (q < 4) {
              const c = clear * Math.exp(-q)
              m *= 1 - c * 0.92
              if (L >= 0) tone += c * 0.16 * rev[L]
            }
          }
          if (tone > 0.93) tone = 0.93
          m += lift * 0.55
          if (m > 1) m = 1
          tone = (tone * (1 - m) + 0.09 * m * (1 - lift)) * fade

          buf[y * cols + x] = pal[rdfDither(tone, nTones, RDF_BAYER[by + (x & 7)])]
        }
      }
      ctx.putImageData(img, 0, 0)

      const alt = altRef.current
      const label = altTextRef.current
      let show = false
      if (alt && label && o.altimeter && inside && age > 1600) {
        const x = Math.max(0, Math.min(cols - 1, Math.round(ex)))
        for (let i = layers - 1; i >= 0; i--) {
          const crest = colTop[i * cols + x]
          if (ey >= crest - 6) {
            show = true
            alt.style.transform = 'translate(' + (x * p).toFixed(1) + 'px,' + (crest * p).toFixed(1) + 'px)'
            const text = rdfElevation(crest, rows, i, layers).toLocaleString('en-US') + ' m'
            if (text !== altLabel) {
              altLabel = text
              label.textContent = text
            }
            break
          }
        }
      }
      if (alt && show !== altShown) {
        altShown = show
        alt.style.opacity = show ? '1' : '0'
      }

      const settling =
        Math.abs(tx - ex) + Math.abs(ty - ey) > 0.05 ||
        Math.abs((inside && o.interactive ? 1 : 0) - clear) > 0.005 ||
        Math.abs((live ? pt : 0) - pe) > 0.001 ||
        Math.abs(windV) > 0.002
      awake = (age >= 0 && age < 3400) || age < 0 || settling || (!reduced && o.drift > 0)
    }

    const busy = () => {
      const age = revealAt.current === null ? -1 : performance.now() - revealAt.current
      return (age >= 0 && age < 3400) || inside || Math.abs(windV) > 0.002 || Math.abs(pt - pe) > 0.001
    }

    const loop = (now) => {
      raf = 0
      if (!visible) return
      if (revealAt.current === null) {
        raf = requestAnimationFrame(loop)
        return
      }
      if (busy() || now - lastDraw > 32) {
        draw(now)
        lastDraw = now
      }
      if (awake) raf = requestAnimationFrame(loop)
    }
    const wake = () => {
      awake = true
      if (!raf && visible) raf = requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      const o = opts.current
      if (!o.interactive && !o.altimeter) return
      const b = root.getBoundingClientRect()
      pt = b.width > 0 ? ((e.clientX - b.left) / b.width) * 2 - 1 : 0
      const s = scene.getBoundingClientRect()
      const lx = (e.clientX - s.left) / p
      const ly = (e.clientY - s.top) / p
      const was = inside
      inside = lx >= 0 && ly >= 0 && lx < cols && ly < rows
      tx = lx
      ty = ly
      if (inside && !was) {
        ex = tx
        ey = ty
      }
      wake()
    }
    const onLeave = () => {
      pt = 0
      inside = false
      wake()
    }
    const onDown = (e) => {
      if (!opts.current.interactive || reduced || !inside) return
      if (e.target.closest('a,button')) return
      windV += tx < cols / 2 ? 1.4 : -1.4
      wake()
    }

    layout()
    draw(performance.now())
    wake()

    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerleave', onLeave)
    root.addEventListener('pointerdown', onDown)
    const ro = new ResizeObserver(() => {
      layout()
      draw(performance.now())
      wake()
    })
    ro.observe(scene)
    const io = new IntersectionObserver((entries) => {
      visible = entries[0] ? entries[0].isIntersecting : true
      if (visible) {
        lastTick = performance.now()
        wake()
      }
    })
    io.observe(root)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointerdown', onDown)
    }
  }, [key])

  const year = new Date().getFullYear()
  const line = copyright ?? `© ${year} ${name} Technologies. All rights reserved.`

  const handleLinkClick = (e, href) => {
    if (!href) return
    if (href.startsWith('#')) {
      const targetId = href.replace(/^#/, '')

      if (targetId === 'home') {
        if (window.location.hash && window.location.hash !== '#home' && window.location.hash !== '') {
          window.location.hash = '#home'
          window.scrollTo(0, 0)
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
        return
      }

      if (targetId === 'projects') {
        window.location.hash = '#projects'
        window.scrollTo(0, 0)
        return
      }

      if (targetId === 'contact') {
        window.location.hash = '#contact'
        window.scrollTo(0, 0)
        return
      }

      if (targetId === 'service' || targetId === 'services' || targetId === 'service-web' || targetId === 'service-mobile') {
        window.location.hash = `#${targetId}`
        window.scrollTo(0, 0)
        return
      }

      window.location.hash = href
    }
  }

  return (
    <footer
      ref={rootRef}
      className={'rdf-root' + (inView ? ' rdf-in' : '') + (className ? ' ' + className : '')}
      style={{
        minHeight: height,
        '--rdf-scene-min': sceneMinHeight,
        '--rdf-paper': colors.paper,
        '--rdf-ink': colors.ink,
        '--rdf-muted': colors.muted,
        '--rdf-line': colors.line,
        '--rdf-heart': colors.heart,
        '--rdf-deep': deep,
        '--rdf-accent': '#10b981',
        '--rdf-n': columns.length,
        '--rdf-max': maxWidth,
        '--rdf-sans': fontFamily,
        '--rdf-heading': headingFamily,
      }}
    >
      <style>{RDF_CSS}</style>
      <div className="rdf-frame">
        <div className="rdf-top">
          <div className="rdf-brand">
            <a
              className="rdf-logo rdf-r"
              style={{ '--d': 140 }}
              href={brandHref}
              onClick={(e) => handleLinkClick(e, brandHref)}
            >
              {logo ?? (
                <span className="grid size-9 place-items-center rounded-xl bg-white border border-forest/15 p-1.5 shadow-xs">
                  <img src={logoGrove} alt="GroveLabs" className="size-full object-contain" />
                </span>
              )}
              <span>{name}</span>
            </a>
            {tagline !== '' ? (
              <p className="rdf-tag rdf-r" style={{ '--d': 230 }}>
                {tagline ?? 'We design, build, and redesign future-ready websites, mobile apps, and AI products for ambitious teams around the world.'}
              </p>
            ) : null}
            {socials.length ? (
              <ul className="rdf-social">
                {socials.map((s, i) => (
                  <li key={s.icon + i} className="rdf-r" style={{ '--d': 320 + i * 60 }}>
                    <a
                      href={s.href || '#'}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.label || SOCIAL_NAMES[s.icon]}
                    >
                      <SocialIcon icon={s.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {columns.map((col, ci) => (
            <nav className="rdf-col" key={col.title} aria-label={col.title}>
              <h3 className="rdf-r" style={{ '--d': 260 + ci * 110 }}>
                {col.title}
              </h3>
              <ul>
                {col.links.map((l, li) => (
                  <li key={l.label} className="rdf-r" style={{ '--d': 330 + ci * 110 + li * 55 }}>
                    <a
                      className="rdf-link"
                      href={l.href || '#'}
                      onClick={(e) => handleLinkClick(e, l.href)}
                    >
                      {l.label}
                      {l.badge ? <span className="rdf-badge">{l.badge}</span> : null}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="rdf-bar rdf-r" style={{ '--d': 1250 }}>
          <p>{line}</p>
          {credit ? (
            <a
              className="rdf-credit"
              href={credit.href || '#'}
              onClick={(e) => handleLinkClick(e, credit.href)}
            >
              Made with
              <svg className="rdf-heart" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
                />
              </svg>
              <span className="rdf-sr">love</span>
              by {credit.label}
            </a>
          ) : null}
        </div>
      </div>

      <div ref={sceneRef} className="rdf-scene">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div ref={altRef} className="rdf-alt" aria-hidden="true">
          <b />
          <i />
          <span ref={altTextRef} />
        </div>
      </div>
    </footer>
  )
}

function SocialIcon({ icon }) {
  if (icon === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (icon === 'threads') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221Z" />
      </svg>
    )
  }
  if (icon === 'tiktok') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.7a8.18 8.18 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.13z" />
      </svg>
    )
  }
  if (icon === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="3" y="9" width="3.6" height="12" />
        <circle cx="4.8" cy="4.8" r="2.1" />
        <path d="M10 9h3.4v1.7c.6-1 1.9-2 3.9-2 3.3 0 4.3 2.1 4.3 5.3V21h-3.6v-6.2c0-1.5-.3-2.9-2.1-2.9s-2.3 1.3-2.3 2.8V21H10z" />
      </svg>
    )
  }
  if (icon === 'github') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.4 9.4 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.1 10.1 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
      </svg>
    )
  }
  if (icon === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 4.9 12 4.9 12 4.9s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.9C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.9c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.9c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.1V8.9l5.2 3.1L10 15.1z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.33l4.37 5.78L17.75 3zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2z" />
    </svg>
  )
}

export default function Footer() {
  const { t, i18n } = useTranslation()
  const isId = i18n.language?.startsWith('id')

  const columns = [
    {
      title: t('footer.colExplore', isId ? 'Navigasi' : 'Company'),
      links: [
        { label: t('nav.home', isId ? 'Beranda' : 'Home'), href: '#home' },
        { label: t('nav.services', isId ? 'Layanan' : 'Services'), href: '#services' },
        { label: t('nav.projects', isId ? 'Proyek' : 'Projects'), href: '#projects', badge: 'New' },
        { label: t('nav.blog', 'Blog'), href: '#blog' },
        { label: t('nav.contact', isId ? 'Hubungi Kami' : 'Contact'), href: '#contact' },
      ],
    },
    {
      title: t('footer.colServices', isId ? 'Layanan' : 'Services'),
      links: [
        { label: 'Web Development', href: '#service-web' },
        { label: 'Mobile Apps', href: '#service-mobile' },
      ],
    },
    {
      title: t('footer.colResources', isId ? 'Bantuan' : 'Resources'),
      links: [
        { label: 'Privacy Policy', href: '#privacy' },
        { label: 'Terms of Service', href: '#terms' },
        { label: 'Admin login', href: '#login' },
      ],
    },
  ]

  return (
    <RidgelineDitherFooter
      name="GroveLabs"
      brandHref="#home"
      tagline={t('footer.tagline', 'We design, build, and redesign future-ready websites, mobile apps, and AI products for ambitious teams around the world.')}
      columns={columns}
      preset="evergreen"
      maxWidth="1240px"
      height="660px"
    />
  )
}
