import * as React from 'react'
import { cn } from '@/lib/utils'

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
  placeholder = 'Describe your project or requirement…',
  placeholders = [],
  typingSpeed = 42,
  deletingSpeed = 20,
  pauseDuration = 2200,
  maxLength,
  submitLabel = 'Estimate Project',
  loadingLabel = 'Analyzing Scope…',
  footerNote,
  isLoading = false,
  autoFocus = false,
  className,
  'aria-label': ariaLabel = 'Project Requirement Prompt',
}) {
  const taRef = React.useRef(null)

  const [internal, setInternal] = React.useState(defaultValue)
  const text = value ?? internal

  // Typewriter animated placeholder state
  const promptList = React.useMemo(
    () => (Array.isArray(placeholders) && placeholders.length > 0 ? placeholders : [placeholder]),
    [placeholders, placeholder],
  )
  const [promptIndex, setPromptIndex] = React.useState(0)
  const [displayedPlaceholder, setDisplayedPlaceholder] = React.useState('')
  const [isDeleting, setIsDeleting] = React.useState(false)

  React.useEffect(() => {
    setDisplayedPlaceholder('')
    setIsDeleting(false)
    setPromptIndex(0)
  }, [promptList])

  React.useEffect(() => {
    // Pause typewriter when user has typed something
    if (text.length > 0) return

    // Respect prefers-reduced-motion
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplayedPlaceholder(promptList[0] || placeholder)
      return
    }

    const currentFullText = promptList[promptIndex % promptList.length] || ''

    let timeoutId
    if (!isDeleting && displayedPlaceholder.length < currentFullText.length) {
      timeoutId = window.setTimeout(() => {
        setDisplayedPlaceholder(currentFullText.slice(0, displayedPlaceholder.length + 1))
      }, typingSpeed)
    } else if (!isDeleting && displayedPlaceholder.length === currentFullText.length) {
      timeoutId = window.setTimeout(() => {
        if (promptList.length > 1) {
          setIsDeleting(true)
        }
      }, pauseDuration)
    } else if (isDeleting && displayedPlaceholder.length > 0) {
      timeoutId = window.setTimeout(() => {
        setDisplayedPlaceholder(currentFullText.slice(0, displayedPlaceholder.length - 1))
      }, deletingSpeed)
    } else if (isDeleting && displayedPlaceholder.length === 0) {
      setIsDeleting(false)
      setPromptIndex((prev) => (prev + 1) % promptList.length)
    }

    return () => window.clearTimeout(timeoutId)
  }, [
    text,
    displayedPlaceholder,
    isDeleting,
    promptIndex,
    promptList,
    placeholder,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
  ])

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

  const setText = React.useCallback(
    (next) => {
      if (value === undefined) setInternal(next)
      onChange?.(next)
    },
    [value, onChange],
  )

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      if (!isLoading && text.trim()) onSubmit?.(text)
    }
  }

  const submit = () => {
    if (overLimit || isLoading) return
    if (text.trim()) {
      onSubmit?.(text)
    } else {
      taRef.current?.focus()
    }
  }

  const overLimit = maxLength != null && text.length > maxLength

  return (
    <div className={cn('compose-root relative isolate w-full', className)}>
      <style>{STYLE}</style>

      <div className="relative rounded-2xl border border-forest/15 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.04),0_16px_40px_-24px_rgba(24,24,27,0.18)] dark:border-white/10 dark:bg-zinc-900">
        <div className="relative">
          {/* Animated Typewriter Placeholder Overlay */}
          {text.length === 0 && (
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 select-none overflow-hidden px-5 py-4 text-forest dark:text-zinc-100',
                TYPO,
              )}
            >
              <span>{displayedPlaceholder}</span>
              <span className="ml-0.5 inline-block h-[1.1em] w-[1.5px] translate-y-[2px] animate-pulse bg-forest dark:bg-zinc-100" />
            </div>
          )}

          <textarea
            ref={taRef}
            value={text}
            rows={3}
            maxLength={maxLength}
            aria-label={ariaLabel}
            spellCheck
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            className={cn(
              'compose-scroll relative block max-h-64 min-h-[112px] w-full resize-none bg-transparent px-5 py-4 text-forest caret-forest outline-none dark:text-zinc-100 dark:caret-zinc-100',
              TYPO,
            )}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest/8 px-4 py-3 dark:border-white/[0.06]">
          {footerNote ? (
            <div className="flex items-center gap-2 pl-1 text-xs font-medium text-forest/75 dark:text-zinc-400">
              <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>{footerNote}</span>
            </div>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={submit}
              disabled={overLimit}
              aria-busy={isLoading}
              className="group inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-all duration-150 hover:bg-forest-soft active:scale-[0.97] cursor-pointer"
            >
              {isLoading ? (
                <>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="animate-spin text-lime-400"
                    aria-hidden="true"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="opacity-25"
                    />
                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>{loadingLabel}</span>
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true">
                    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{submitLabel}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PromptBox
