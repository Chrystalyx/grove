import * as React from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

const CARET_PROPS = [
  'boxSizing', 'width', 'height', 'overflowX', 'overflowY',
  'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize',
  'lineHeight', 'fontFamily', 'textAlign', 'textTransform', 'textIndent',
  'letterSpacing', 'wordSpacing', 'tabSize', 'whiteSpace', 'wordWrap', 'wordBreak',
]

function caretCoords(el, pos) {
  const doc = document.createElement('div')
  const s = doc.style
  const cs = window.getComputedStyle(el)
  s.position = 'absolute'
  s.visibility = 'hidden'
  s.whiteSpace = 'pre-wrap'
  s.wordWrap = 'break-word'
  s.top = '0'
  s.left = '-9999px'
  for (const p of CARET_PROPS) {
    s[p] = cs[p]
  }
  s.height = 'auto'
  s.overflow = 'hidden'
  doc.textContent = el.value.slice(0, pos)
  const marker = document.createElement('span')
  marker.textContent = el.value.slice(pos) || '.'
  doc.appendChild(marker)
  document.body.appendChild(doc)
  const x = marker.offsetLeft
  const y = marker.offsetTop
  document.body.removeChild(doc)
  return { x, y, lineHeight: parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4 }
}

function detectTrigger(text, caret) {
  let i = caret - 1
  while (i >= 0) {
    const ch = text[i]
    if (ch === '@' || ch === '/') {
      const before = i === 0 ? ' ' : text[i - 1]
      if (i === 0 || /\s/.test(before)) {
        const query = text.slice(i + 1, caret)
        if (!/\s/.test(query)) return { type: ch, start: i, query }
      }
      return null
    }
    if (/\s/.test(ch)) return null
    i--
  }
  return null
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function segment(text, mentionForms, commandForms) {
  const forms = [
    ...mentionForms.map((f) => ({ f, kind: 'mention' })),
    ...commandForms.map((f) => ({ f, kind: 'command' })),
  ].sort((a, b) => b.f.length - a.f.length)
  if (forms.length === 0) return [{ text, kind: 'text' }]

  const kindOf = new Map(forms.map((x) => [x.f, x.kind]))
  const re = new RegExp(
    `(${forms.map((x) => escapeRe(x.f)).join('|')})(?=$|[^\\w])`,
    'g',
  )
  const out = []
  let last = 0
  let m
  while ((m = re.exec(text))) {
    const prev = m.index === 0 ? '' : text[m.index - 1]
    if (prev && /\w/.test(prev)) continue
    if (m.index > last) out.push({ text: text.slice(last, m.index), kind: 'text' })
    out.push({ text: m[0], kind: kindOf.get(m[0]) ?? 'mention' })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last), kind: 'text' })
  return out.length ? out : [{ text, kind: 'text' }]
}

const TYPO = 'text-[15px] leading-[1.6] font-normal tracking-normal'

const STYLE = `
@property --compose-a { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
@keyframes compose-spin { to { --compose-a: 360deg; } }
@keyframes compose-pop {
  0%   { box-shadow: 0 0 0 3px rgba(113,113,122,.16); }
  100% { box-shadow: 0 0 0 0 rgba(113,113,122,0); }
}
.compose-ring {
  opacity: 0;
  transition: opacity .5s ease;
  background: conic-gradient(from var(--compose-a),
    rgba(161,161,170,0)   0deg,
    rgba(161,161,170,.42)  60deg,
    rgba(212,212,216,.62) 108deg,
    rgba(161,161,170,0)   168deg,
    rgba(161,161,170,0)   360deg);
}
.compose-root:focus-within .compose-ring {
  opacity: 1;
  animation: compose-spin 5s linear infinite;
}
.compose-pop { animation: compose-pop .5s ease-out; }
.compose-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(161,161,170,.28) transparent;
}
.compose-scroll:hover, .compose-scroll:focus {
  scrollbar-color: rgba(113,113,122,.5) transparent;
}
.compose-scroll::-webkit-scrollbar { width: 11px; height: 11px; }
.compose-scroll::-webkit-scrollbar-track { background: transparent; }
.compose-scroll::-webkit-scrollbar-thumb {
  background: rgba(161,161,170,.28);
  border: 4px solid transparent;
  border-radius: 999px;
  background-clip: padding-box;
  transition: background-color .2s ease;
}
.compose-scroll:hover::-webkit-scrollbar-thumb,
.compose-scroll:focus::-webkit-scrollbar-thumb {
  background: rgba(113,113,122,.5);
  background-clip: padding-box;
}
.compose-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(82,82,91,.65);
  background-clip: padding-box;
}
.dark .compose-scroll {
  scrollbar-color: rgba(228,228,231,.2) transparent;
}
.dark .compose-scroll:hover, .dark .compose-scroll:focus {
  scrollbar-color: rgba(228,228,231,.34) transparent;
}
.dark .compose-scroll::-webkit-scrollbar-thumb {
  background: rgba(228,228,231,.2);
  background-clip: padding-box;
}
.dark .compose-scroll:hover::-webkit-scrollbar-thumb,
.dark .compose-scroll:focus::-webkit-scrollbar-thumb {
  background: rgba(228,228,231,.34);
  background-clip: padding-box;
}
.dark .compose-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(244,244,245,.5);
  background-clip: padding-box;
}
@media (prefers-reduced-motion: reduce) {
  .compose-root:focus-within .compose-ring { animation: none; }
  .compose-pop { animation: none; }
}
`

export function PromptBox({
  value,
  defaultValue = '',
  onChange,
  onSubmit,
  onCommand,
  mentions = [],
  commands = [],
  placeholder = 'Describe your project or requirement… press @ for tech, / for scopes',
  maxLength,
  submitLabel = 'Estimate Project',
  autoFocus = false,
  className,
  'aria-label': ariaLabel = 'Project Requirement Prompt',
}) {
  const uid = React.useId().replace(/[:]/g, '')
  const reduce = useReducedMotion()
  const taRef = React.useRef(null)
  const backdropRef = React.useRef(null)
  const pendingCaret = React.useRef(null)
  const flashTimer = React.useRef(null)

  const [internal, setInternal] = React.useState(defaultValue)
  const text = value ?? internal

  React.useEffect(() => {
    if (autoFocus) {
      const ta = taRef.current
      if (ta) {
        const end = ta.value.length
        ta.focus()
        ta.setSelectionRange(end, end)
      }
    }
  }, [autoFocus])

  const [trigger, setTrigger] = React.useState(null)
  const [menu, setMenu] = React.useState({ x: 0, top: 0, bottom: 0, flip: false })
  const [active, setActive] = React.useState(0)
  const [flash, setFlash] = React.useState(null)

  const mentionForms = React.useMemo(() => mentions.map((m) => '@' + m.label), [mentions])
  const commandForms = React.useMemo(() => commands.map((c) => '/' + c.label), [commands])
  const segs = React.useMemo(
    () => segment(text, mentionForms, commandForms),
    [text, mentionForms, commandForms],
  )
  const popIndex = React.useMemo(() => {
    if (!flash) return -1
    return segs.findIndex((s) => s.kind !== 'text' && s.text.trim() === flash)
  }, [segs, flash])

  const results = React.useMemo(() => {
    if (!trigger) return []
    const q = trigger.query.toLowerCase()
    if (trigger.type === '@')
      return mentions.filter((m) => m.label.toLowerCase().includes(q)).slice(0, 6)
    return commands.filter((c) => c.label.toLowerCase().includes(q)).slice(0, 6)
  }, [trigger, mentions, commands])

  const setText = React.useCallback(
    (next) => {
      if (value === undefined) setInternal(next)
      onChange?.(next)
    },
    [value, onChange],
  )

  const refreshTrigger = React.useCallback(() => {
    const ta = taRef.current
    if (!ta) return
    const caret = ta.selectionStart ?? 0
    const t = detectTrigger(ta.value, caret)
    setTrigger(t)
    if (t) {
      const c = caretCoords(ta, caret)
      const caretLineTop = c.y - ta.scrollTop
      const rect = ta.getBoundingClientRect()
      const lineBottomVp = rect.top + caretLineTop + c.lineHeight
      const flip = window.innerHeight - lineBottomVp < 252 && caretLineTop > 120
      setMenu({
        x: c.x - ta.scrollLeft,
        top: caretLineTop + c.lineHeight + 6,
        bottom: ta.offsetHeight - caretLineTop + 6,
        flip,
      })
      setActive(0)
    }
  }, [])

  React.useLayoutEffect(() => {
    if (pendingCaret.current != null && taRef.current) {
      const pos = pendingCaret.current
      pendingCaret.current = null
      taRef.current.focus()
      taRef.current.setSelectionRange(pos, pos)
      refreshTrigger()
    }
  }, [text, refreshTrigger])

  React.useEffect(() => () => { if (flashTimer.current) window.clearTimeout(flashTimer.current) }, [])

  const insert = React.useCallback(
    (choice) => {
      const ta = taRef.current
      if (!ta || !trigger) return
      const caret = ta.selectionStart ?? 0
      const token = (trigger.type === '@' ? '@' : '/') + choice.label
      const next = ta.value.slice(0, trigger.start) + token + ' ' + ta.value.slice(caret)
      pendingCaret.current = trigger.start + token.length + 1
      setText(next)
      setTrigger(null)
      setFlash(token)
      if (flashTimer.current) window.clearTimeout(flashTimer.current)
      flashTimer.current = window.setTimeout(() => setFlash(null), 480)
      if (trigger.type === '/') onCommand?.(choice)
    },
    [trigger, setText, onCommand],
  )

  const NAV_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape']
  const onKeyUp = (e) => {
    if (trigger && results.length && NAV_KEYS.includes(e.key)) return
    refreshTrigger()
  }

  const onKeyDown = (e) => {
    if (trigger && results.length) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % results.length); return }
      if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + results.length) % results.length); return }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); insert(results[active]); return }
      if (e.key === 'Escape') { e.preventDefault(); setTrigger(null); return }
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      if (text.trim()) onSubmit?.(text)
    }
  }

  const submit = () => {
    if (text.trim()) onSubmit?.(text)
  }

  const overLimit = maxLength != null && text.length > maxLength

  return (
    <div className={cn('compose-root relative isolate w-full', className)}>
      <style>{STYLE}</style>

      <div aria-hidden className="compose-ring pointer-events-none absolute -inset-[2px] -z-10 rounded-[20px] blur-[2px]" />

      <div className="relative rounded-2xl border border-forest/15 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.04),0_16px_40px_-24px_rgba(24,24,27,0.18)] dark:border-white/10 dark:bg-zinc-900">
        <div className="relative">
          <div
            ref={backdropRef}
            aria-hidden
            className={cn('pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap break-words px-5 py-4 text-transparent', TYPO)}
          >
            {segs.map((s, i) => {
              if (s.kind === 'text') return <span key={i}>{s.text}</span>
              return (
                <span
                  key={i}
                  className={cn(
                    'box-decoration-clone rounded-[6px] px-1 py-[2px] font-medium bg-forest/10 text-transparent dark:bg-white/[0.14]',
                    i === popIndex ? 'compose-pop' : '',
                  )}
                >
                  {s.text}
                </span>
              )
            })}
            {'\n'}
          </div>

          <textarea
            ref={taRef}
            value={text}
            rows={3}
            maxLength={maxLength}
            placeholder={placeholder}
            aria-label={ariaLabel}
            role="combobox"
            aria-expanded={!!(trigger && results.length)}
            aria-controls={`${uid}-list`}
            aria-activedescendant={trigger && results.length ? `${uid}-opt-${active}` : undefined}
            spellCheck
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
            onClick={refreshTrigger}
            onScroll={(e) => {
              if (backdropRef.current) {
                backdropRef.current.scrollTop = e.currentTarget.scrollTop
                backdropRef.current.scrollLeft = e.currentTarget.scrollLeft
              }
            }}
            onBlur={() => setTimeout(() => setTrigger(null), 140)}
            className={cn(
              'compose-scroll relative block max-h-64 min-h-[112px] w-full resize-none bg-transparent px-5 py-4 text-forest caret-forest outline-none placeholder:text-forest/35 dark:text-zinc-100 dark:caret-zinc-100 dark:placeholder:text-zinc-500',
              TYPO,
            )}
          />

          <AnimatePresence>
            {trigger && results.length > 0 && (
              <motion.ul
                key="picker"
                id={`${uid}-list`}
                role="listbox"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: menu.flip ? 6 : -6, scale: 0.97 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: menu.flip ? 4 : -4, scale: 0.98 }}
                transition={reduce ? { duration: 0.12 } : { type: 'spring', stiffness: 620, damping: 36, mass: 0.6 }}
                className="compose-scroll absolute z-30 max-h-[236px] w-[250px] overflow-auto rounded-xl border border-forest/15 bg-white/95 p-1.5 shadow-[0_10px_36px_-10px_rgba(24,24,27,0.25)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-800/95"
                style={{
                  left: Math.max(8, menu.x),
                  transformOrigin: menu.flip ? 'bottom left' : 'top left',
                  ...(menu.flip ? { bottom: menu.bottom } : { top: menu.top }),
                }}
              >
                {results.map((r, i) => {
                  const isMention = trigger.type === '@'
                  const on = i === active
                  return (
                    <li key={r.id} role="option" id={`${uid}-opt-${i}`} aria-selected={on} className="relative">
                      {on && (
                        <motion.div
                          layoutId={`${uid}-hl`}
                          className="absolute inset-0 rounded-lg bg-forest/5 dark:bg-white/[0.08]"
                          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 650, damping: 40, mass: 0.5 }}
                        />
                      )}
                      <button
                        type="button"
                        tabIndex={-1}
                        onMouseEnter={() => setActive(i)}
                        onMouseDown={(e) => { e.preventDefault(); insert(r) }}
                        className="relative z-10 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left cursor-pointer"
                      >
                        {isMention ? (
                          <>
                            <Avatar mention={r} />
                            <span className="min-w-0 flex-1 leading-tight">
                              <span className="block truncate text-[13px] font-semibold text-forest dark:text-zinc-100">{r.label}</span>
                              {r.sublabel && <span className="block truncate text-[11px] text-forest/50 dark:text-zinc-500">{r.sublabel}</span>}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-[8px] bg-forest/5 text-forest shadow-xs ring-1 ring-inset ring-forest/10 dark:from-white/[0.09] dark:to-white/[0.04] dark:text-zinc-200 dark:ring-white/10 [&>svg]:h-4 [&>svg]:w-4">
                              {r.icon ?? <span className="font-mono text-[13px] font-medium">/</span>}
                            </span>
                            <span className="min-w-0 flex-1 leading-tight">
                              <span className="block truncate text-[13px] font-semibold text-forest dark:text-zinc-100">{r.label}</span>
                              {r.hint && <span className="block truncate text-[11px] text-forest/50 dark:text-zinc-500">{r.hint}</span>}
                            </span>
                          </>
                        )}
                        <span className={cn('flex-none transition-opacity text-forest/60', on ? 'opacity-100' : 'opacity-0')}>
                          <Kbd>↵</Kbd>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-forest/8 px-4 py-3 dark:border-white/[0.06]">
          <div className="flex items-center gap-1.5 text-[11px] text-forest/50 dark:text-zinc-500">
            <Kbd>@</Kbd><span>tech & stack</span>
            <span className="mx-0.5 text-forest/30 dark:text-zinc-600">·</span>
            <Kbd>/</Kbd><span>scope & type</span>
          </div>
          <div className="flex items-center gap-3">
            {maxLength != null && text.length > 0 && <CounterRing value={text.length} max={maxLength} />}
            <button
              type="button"
              onClick={submit}
              disabled={!text.trim() || overLimit}
              className="group inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-all duration-150 hover:bg-forest/90 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden>
                <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{submitLabel}</span>
              <span className="ml-0.5 hidden items-center gap-0.5 opacity-60 sm:inline-flex">
                <Kbd tone="invert">⌘</Kbd><Kbd tone="invert">↵</Kbd>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CounterRing({ value, max }) {
  const pct = Math.min(1, value / max)
  const r = 7
  const circ = 2 * Math.PI * r
  const over = value > max
  const near = value >= max * 0.8
  const color = over ? '#ef4444' : near ? '#f59e0b' : '#0f2f24'
  const remaining = max - value
  return (
    <span className="flex items-center gap-1.5">
      {value / max >= 0.86 && (
        <span className="tabular-nums text-[11px] font-medium" style={{ color }}>
          {remaining}
        </span>
      )}
      <svg width="18" height="18" viewBox="0 0 18 18" className="-rotate-90">
        <circle cx="9" cy="9" r={r} fill="none" strokeWidth="2" className="stroke-zinc-200 dark:stroke-white/10" />
        <circle
          cx="9" cy="9" r={r} fill="none" strokeWidth="2" stroke={color} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
          style={{ transition: 'stroke-dashoffset .25s ease, stroke .25s ease' }}
        />
      </svg>
    </span>
  )
}

function Avatar({ mention }) {
  if (mention.avatar) {
    return (
      <img
        src={mention.avatar}
        alt=""
        aria-hidden
        className="size-6 flex-none rounded-full object-cover ring-1 ring-black/10 dark:ring-white/10"
      />
    )
  }
  const parts = mention.label.trim().split(/\s+/)
  const initials = (parts.length === 1 ? parts[0].slice(0, 2) : parts.slice(0, 2).map((w) => w[0]).join('')).toUpperCase()
  return (
    <span className="flex size-6 flex-none items-center justify-center rounded-full bg-forest/10 text-[10px] font-semibold text-forest ring-1 ring-black/5 dark:bg-white/10 dark:text-zinc-300">
      {initials}
    </span>
  )
}

function Kbd({ children, tone }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-4 min-w-4 items-center justify-center rounded border px-1 font-sans text-[10px] leading-none',
        tone === 'invert'
          ? 'border-white/25 text-white/90'
          : 'border-forest/15 bg-forest/5 text-forest/70 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400',
      )}
    >
      {children}
    </kbd>
  )
}

export default PromptBox
