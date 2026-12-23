import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Smile,
  Square,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const DEFAULT_MODELS = [
  { value: 'Swift', label: 'Swift', description: 'Fastest replies for quick tasks', level: 1 },
  { value: 'Balanced', label: 'Balanced', description: 'Great quality at good speed', level: 2 },
  { value: 'Deep', label: 'Deep', description: 'Thinks longer on hard problems', level: 3 },
]

function inferModelLevel(modelValue = '') {
  const lower = String(modelValue).toLowerCase()
  if (lower === 'swift' || /flash|low|mini|free|fast/.test(lower)) return 1
  if (lower === 'deep' || /opus|high|thinking|pro/.test(lower)) return 3
  return 2
}

export function LevelBars({ level = 2, className }) {
  return (
    <span aria-hidden className={cn('flex h-3 items-end gap-[2px]', className)}>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(
            'w-[3px] rounded-full',
            i === 1 ? 'h-1.5' : i === 2 ? 'h-2.5' : 'h-3',
            i <= level ? 'bg-zinc-100' : 'bg-zinc-600'
          )}
        />
      ))}
    </span>
  )
}

const EMOJIS = ['👍', '🎉', '🙏', '🔥', '✨', '👀', '🚀', '💡']

const formatSize = (b) =>
  b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`

const isImage = (n) => /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i.test(n)

let idCounter = 0
const nid = (p) => `${p}-${Date.now().toString(36)}-${idCounter++}`

function usePopover() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const down = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    const key = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open])
  return { open, setOpen, ref }
}

const popoverMotion = {
  initial: { opacity: 0, y: 6, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 6, scale: 0.97 },
  transition: { duration: 0.15 },
}

const POPOVER =
  'absolute bottom-full z-40 mb-2 rounded-xl border border-white/12 bg-[#1c1e26] p-1 shadow-2xl shadow-black/60'

const TOOL_BTN =
  'grid h-8 w-8 place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50 cursor-pointer'

/**
 * Reusable ChatComposer component (ported from shadcn/21st.dev pattern to Grove React/Tailwind).
 * Supports controlled live threads (AI employees via 9Router) as well as standalone usage.
 */
export function ChatComposer({
  title = 'Assistant',
  subtitle = '',
  statusLabel = 'Online',
  statusDotClass = 'bg-emerald-400',
  headerLeading = null,
  headerActions = null,
  headerBadges = null,
  noticeBanner = null,
  quickPrompts = [],
  messages: controlledMessages,
  mentions = [],
  models = DEFAULT_MODELS,
  model: controlledModel,
  onModelChange,
  isBusy = false,
  busyLabel = 'Thinking...',
  disabled = false,
  maxLength = 2000,
  placeholder = 'Ask anything, @mention a teammate…',
  emptyState = null,
  renderMessageExtra = null,
  onSend,
  onStop,
  onInputFocusChange,
  className,
}) {
  const [internalMessages, setInternalMessages] = useState([])
  const [attachments, setAttachments] = useState([])
  const [text, setText] = useState('')
  const [caret, setCaret] = useState(0)
  const [internalModel, setInternalModel] = useState(controlledModel || models[0]?.value || 'Balanced')
  const [mentionIndex, setMentionIndex] = useState(0)
  const [mentionDismissed, setMentionDismissed] = useState(false)

  const textareaRef = useRef(null)
  const fileRef = useRef(null)
  const threadRef = useRef(null)
  const { open: emojiOpen, setOpen: setEmojiOpen, ref: emojiRef } = usePopover()
  const { open: modelOpen, setOpen: setModelOpen, ref: modelRef } = usePopover()
  const uid = useId()

  const messages = controlledMessages !== undefined ? controlledMessages : internalMessages
  const activeModelValue = controlledModel !== undefined ? controlledModel : internalModel

  useLayoutEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = '0px'
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`
  }, [text])

  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, isBusy])

  const before = text.slice(0, caret)
  const mentionMatch = /(^|\s)@(\w*)$/.exec(before)
  const mentionQuery = mentionMatch ? mentionMatch[2].toLowerCase() : null
  const mentionOptions =
    mentionQuery !== null
      ? mentions.filter(
          (m) =>
            String(m.handle || '').toLowerCase().startsWith(mentionQuery) ||
            String(m.name || '').toLowerCase().includes(mentionQuery)
        )
      : []
  const mentionOpen = mentionQuery !== null && !mentionDismissed && mentionOptions.length > 0
  const activeMention = Math.min(mentionIndex, Math.max(0, mentionOptions.length - 1))

  const insertAt = (insert, replaceFrom = caret) => {
    const next = (text.slice(0, replaceFrom) + insert + text.slice(caret)).slice(0, maxLength)
    const pos = Math.min(replaceFrom + insert.length, next.length)
    setText(next)
    setCaret(pos)
    requestAnimationFrame(() => {
      const el = textareaRef.current
      if (!el) return
      el.focus()
      el.setSelectionRange(pos, pos)
    })
  }

  const pickMention = (m) => {
    const start = caret - (mentionQuery?.length ?? 0) - 1
    insertAt(`@${m.handle} `, start)
    setMentionIndex(0)
  }

  const send = () => {
    const body = text.trim()
    if ((!body && !attachments.length) || isBusy || disabled) return
    const sentAttachments = attachments
    if (controlledMessages === undefined) {
      setInternalMessages((prev) => [
        ...prev,
        { id: nid('u'), role: 'user', text: body, attachments: sentAttachments },
      ])
    }
    onSend?.({ text: body, attachments: sentAttachments, model: activeModelValue })
    setText('')
    setCaret(0)
    setAttachments([])
  }

  const onKeyDown = (e) => {
    if (mentionOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const d = e.key === 'ArrowDown' ? 1 : -1
        setMentionIndex((activeMention + d + mentionOptions.length) % mentionOptions.length)
        return
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        pickMention(mentionOptions[activeMention])
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setMentionDismissed(true)
        return
      }
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  const selectedModelMeta =
    models.find((m) => m.value === activeModelValue) || {
      value: activeModelValue,
      label: activeModelValue,
      description: '9Router model',
      level: inferModelLevel(activeModelValue),
    }

  const [copiedMessageId, setCopiedMessageId] = useState(null)

  const handleCopyMessage = async (msgId, msgText) => {
    if (!msgText) return
    try {
      await navigator.clipboard.writeText(msgText)
      setCopiedMessageId(msgId)
      setTimeout(() => {
        setCopiedMessageId((prev) => (prev === msgId ? null : prev))
      }, 1500)
    } catch {
      // ignore clipboard errors
    }
  }

  const canSend = (text.trim().length > 0 || attachments.length > 0) && !isBusy && !disabled
  const nearLimit = text.length > maxLength * 0.9

  return (
    <div
      className={cn(
        'select-text flex w-full flex-col rounded-3xl border border-white/12 bg-[#16171d]/96 text-zinc-100 p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.65)] backdrop-blur-xl',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 px-1 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          {headerLeading || (
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-zinc-100">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-zinc-900" />
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-semibold tracking-tight text-white truncate">
                {title}
              </span>
              {headerBadges}
            </div>
            {subtitle && (
              <p className="text-[11px] text-zinc-400 truncate mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                isBusy ? 'animate-pulse bg-amber-400' : statusDotClass
              )}
            />
            {isBusy ? 'Thinking' : statusLabel}
          </span>
          {headerActions}
        </div>
      </div>

      {noticeBanner && <div className="mt-2.5">{noticeBanner}</div>}

      {/* Conversation Thread */}
      <div
        ref={threadRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        className="mt-3 flex-1 min-h-[220px] max-h-[44vh] space-y-3 overflow-y-auto px-1 [scrollbar-width:thin]"
      >
        {messages.length === 0 && !isBusy && emptyState ? (
          emptyState
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className={cn('flex flex-col', m.role === 'user' ? 'items-end' : 'items-start')}
              >
                {m.attachments && m.attachments.length > 0 && (
                  <div className="mb-1 flex flex-wrap justify-end gap-1">
                    {m.attachments.map((a) => (
                      <span
                        key={a.id}
                        className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/6 px-2 py-0.5 text-[11px] text-zinc-300"
                      >
                        <FileText className="h-3 w-3" />
                        {a.name}
                      </span>
                    ))}
                  </div>
                )}

                {m.text && (
                  <div className={cn('group relative max-w-[88%] flex flex-col', m.role === 'user' ? 'items-end' : 'items-start')}>
                    <div
                      className={cn(
                        'w-full select-text cursor-text whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed',
                        m.role === 'user'
                          ? 'rounded-br-md bg-violet-600 text-white shadow-sm'
                          : m.isError
                            ? 'rounded-bl-md border border-rose-500/35 bg-rose-950/40 text-rose-200'
                            : m.stopped
                              ? 'rounded-bl-md border border-dashed border-white/15 text-zinc-400'
                              : 'rounded-bl-md bg-white/[0.08] text-zinc-100 border border-white/[0.06]'
                      )}
                    >
                      {m.text.split(/(@\w+)/g).map((part, i) =>
                        /^@\w+$/.test(part) ? (
                          <span
                            key={i}
                            className={cn(
                              'font-semibold',
                              m.role === 'user' ? 'text-violet-100 underline decoration-violet-300/60' : 'text-sky-300'
                            )}
                          >
                            {part}
                          </span>
                        ) : (
                          part
                        )
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyMessage(m.id, m.text)}
                      className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer select-none"
                      title="Salin teks pesan"
                    >
                      {copiedMessageId === m.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span className="text-emerald-300">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {renderMessageExtra?.(m)}
              </motion.div>
            ))}

            {isBusy && (
              <motion.div
                key="typing"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className="flex items-center gap-2"
              >
                <span
                  className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-white/[0.08] border border-white/[0.06] px-3.5 py-2.5"
                  aria-label="Assistant is typing"
                >
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-violet-400"
                      animate={{ y: [0, -3, 0], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                    />
                  ))}
                  {busyLabel && (
                    <span className="ml-1 text-[11px] text-zinc-400">{busyLabel}</span>
                  )}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Quick Prompts */}
      {quickPrompts.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 px-0.5">
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => {
                setText(qp)
                setCaret(qp.length)
                textareaRef.current?.focus()
              }}
              className="text-left px-2.5 py-1 rounded-xl bg-white/[0.05] hover:bg-violet-500/20 border border-white/10 text-[11px] text-zinc-300 hover:text-violet-100 transition-colors cursor-pointer line-clamp-1 max-w-full"
              title={qp}
            >
              ⚡ {qp}
            </button>
          ))}
        </div>
      )}

      {/* Composer Box */}
      <div
        className={cn(
          'relative mt-2.5 rounded-2xl border border-white/12 bg-white/[0.04] transition-colors',
          'focus-within:border-violet-400/50 focus-within:bg-[#1c1e26] focus-within:ring-4 focus-within:ring-violet-500/10'
        )}
      >
        {/* @Mention Autocomplete Popover */}
        <AnimatePresence>
          {mentionOpen && (
            <motion.ul
              {...popoverMotion}
              id={`${uid}-mentions`}
              role="listbox"
              aria-label="Mention a teammate"
              className={cn(POPOVER, 'left-2 w-60 max-h-48 overflow-y-auto')}
            >
              {mentionOptions.map((m, i) => (
                <li key={m.handle} role="option" aria-selected={i === activeMention}>
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setMentionIndex(i)}
                    onClick={() => pickMention(m)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors cursor-pointer',
                      i === activeMention ? 'bg-white/12' : 'hover:bg-white/8'
                    )}
                  >
                    <span
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: m.color || '#6366f1' }}
                    >
                      {(m.name || m.handle || '?').slice(0, 1).toUpperCase()}
                    </span>
                    <span className="flex-1 truncate text-xs font-medium text-zinc-100">{m.name}</span>
                    <span className="text-[11px] text-zinc-400">@{m.handle}</span>
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        {/* Attachment Chips */}
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-1.5 px-2.5 pt-2.5">
                <AnimatePresence initial={false}>
                  {attachments.map((a) => {
                    const Icon = isImage(a.name) ? ImageIcon : FileText
                    return (
                      <motion.span
                        key={a.id}
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.12 } }}
                        className="flex h-8 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.06] pl-1 pr-1 text-xs"
                      >
                        <span
                          className={cn(
                            'grid h-6 w-6 place-items-center rounded-lg',
                            isImage(a.name)
                              ? 'bg-violet-500/20 text-violet-300'
                              : 'bg-rose-500/20 text-rose-300'
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="max-w-[130px] truncate font-medium text-zinc-100">{a.name}</span>
                        <span className="text-[11px] text-zinc-400">{formatSize(a.size)}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${a.name}`}
                          onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== a.id))}
                          className="grid h-5 w-5 place-items-center rounded-md text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </motion.span>
                    )
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <label htmlFor={`${uid}-input`} className="sr-only">
          Message
        </label>
        <textarea
          ref={textareaRef}
          id={`${uid}-input`}
          rows={1}
          value={text}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-controls={mentionOpen ? `${uid}-mentions` : undefined}
          onFocus={() => onInputFocusChange?.(true)}
          onBlur={() => onInputFocusChange?.(false)}
          onChange={(e) => {
            setText(e.target.value)
            setCaret(e.target.selectionStart)
            setMentionDismissed(false)
          }}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
          onKeyDown={onKeyDown}
          className="block max-h-[128px] min-h-[46px] w-full resize-none bg-transparent px-3.5 pb-1 pt-3 text-sm leading-relaxed text-zinc-50 outline-none placeholder:text-zinc-500"
        />

        {/* Toolbar Row */}
        <div className="flex items-center gap-0.5 px-1.5 pb-1.5">
          <button
            type="button"
            aria-label="Attach files"
            onClick={() => fileRef.current?.click()}
            className={TOOL_BTN}
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const list = Array.from(e.target.files ?? [])
              if (list.length) {
                setAttachments((prev) => [
                  ...prev,
                  ...list.map((f) => ({ id: nid('att'), name: f.name, size: f.size })),
                ])
              }
              e.target.value = ''
              textareaRef.current?.focus()
            }}
          />

          {/* Emoji Picker */}
          <div ref={emojiRef} className="relative">
            <button
              type="button"
              aria-label="Insert emoji"
              aria-expanded={emojiOpen}
              onClick={() => setEmojiOpen((o) => !o)}
              className={cn(TOOL_BTN, emojiOpen && 'bg-white/12 text-white')}
            >
              <Smile className="h-4 w-4" />
            </button>
            <AnimatePresence>
              {emojiOpen && (
                <motion.div
                  {...popoverMotion}
                  className={cn(POPOVER, 'left-0 grid w-[168px] grid-cols-4 gap-0.5')}
                >
                  {EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      aria-label={`Insert ${em}`}
                      onClick={() => {
                        insertAt(em)
                        setEmojiOpen(false)
                      }}
                      className="grid h-9 w-9 place-items-center rounded-lg text-lg transition-transform hover:scale-110 hover:bg-white/10 cursor-pointer"
                    >
                      {em}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* @Mention Shortcut */}
          <button
            type="button"
            aria-label="Mention someone"
            onClick={() => {
              const needsSpace = caret > 0 && !/\s/.test(text[caret - 1] ?? '')
              insertAt(needsSpace ? ' @' : '@')
              setMentionDismissed(false)
            }}
            className={TOOL_BTN}
          >
            <AtSign className="h-4 w-4" />
          </button>

          {/* 9Router Model Selector Popover */}
          <div ref={modelRef} className="relative ml-0.5">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={modelOpen}
              aria-label={`Model: ${selectedModelMeta.label}`}
              onClick={() => setModelOpen((o) => !o)}
              className="flex h-8 max-w-44 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <LevelBars level={selectedModelMeta.level || inferModelLevel(selectedModelMeta.value)} />
              <span className="truncate font-mono text-[11px]">{selectedModelMeta.label}</span>
              <ChevronDown
                className={cn('h-3 w-3 shrink-0 text-zinc-400 transition-transform', modelOpen && 'rotate-180')}
              />
            </button>
            <AnimatePresence>
              {modelOpen && (
                <motion.div
                  {...popoverMotion}
                  role="listbox"
                  aria-label="Choose model"
                  className={cn(POPOVER, '-left-8 w-68 max-h-64 overflow-y-auto')}
                >
                  {models.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      role="option"
                      aria-selected={m.value === activeModelValue}
                      onClick={() => {
                        if (onModelChange) {
                          onModelChange(m.value)
                        } else {
                          setInternalModel(m.value)
                        }
                        setModelOpen(false)
                        textareaRef.current?.focus()
                      }}
                      className="flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      <LevelBars
                        level={m.level || inferModelLevel(m.value)}
                        className="mt-1 shrink-0"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-zinc-100 font-mono">
                          {m.label}
                        </span>
                        {m.description && (
                          <span className="block truncate text-[10.5px] leading-snug text-zinc-400">
                            {m.description}
                          </span>
                        )}
                      </span>
                      {m.value === activeModelValue && (
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <span
            className={cn(
              'ml-auto mr-1.5 text-[11px] tabular-nums transition-colors',
              nearLimit ? 'text-amber-400' : 'text-zinc-500'
            )}
            aria-label={`${text.length} of ${maxLength} characters`}
          >
            {text.length}/{maxLength}
          </span>

          {/* Send / Stop Animated Button */}
          <motion.button
            type="button"
            onClick={isBusy ? onStop : send}
            disabled={!isBusy && !canSend}
            aria-label={isBusy ? 'Stop generating' : 'Send message'}
            whileTap={{ scale: 0.92 }}
            animate={{ borderRadius: isBusy ? 10 : 999 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className={cn(
              'relative grid h-8 w-8 place-items-center overflow-hidden transition-colors cursor-pointer',
              isBusy
                ? 'bg-zinc-100 text-zinc-900'
                : canSend
                  ? 'bg-violet-600 text-white hover:bg-violet-500'
                  : 'cursor-not-allowed bg-white/10 text-zinc-500'
            )}
          >
            {isBusy && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-[inherit] border-2 border-transparent border-t-violet-600"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
              />
            )}
            <AnimatePresence mode="popLayout" initial={false}>
              {isBusy ? (
                <motion.span
                  key="stop"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                >
                  <Square className="h-3 w-3 fill-current" />
                </motion.span>
              ) : (
                <motion.span
                  key="send"
                  initial={{ scale: 0, y: 6 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0, y: -6 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-zinc-500">
        <kbd className="font-sans font-medium text-zinc-400">Enter</kbd> to send ·{' '}
        <kbd className="font-sans font-medium text-zinc-400">Shift + Enter</kbd> for a new line
      </p>
    </div>
  )
}

export default ChatComposer
