import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ScrollTrigger } from '@/components/user/animations'

// SVG vector flags to guarantee crisp and reliable rendering on all OS/devices (including Windows)
function USFlag({ className = 'w-4 h-3' }) {
  return (
    <svg className={className} viewBox="0 0 640 480" aria-hidden="true">
      <g fillRule="evenodd">
        <path fill="#bd3d44" d="M0 0h640v480H0z" />
        <path stroke="#fff" strokeWidth="37" d="M0 55.5h640M0 129h640M0 203h640M0 277h640M0 351h640M0 424.5h640" />
        <path fill="#192f5d" d="M0 0h285v258.5H0z" />
        {/* Stars array simplified vector */}
        <g fill="#fff">
          <circle cx="35" cy="25" r="7" />
          <circle cx="85" cy="25" r="7" />
          <circle cx="135" cy="25" r="7" />
          <circle cx="185" cy="25" r="7" />
          <circle cx="235" cy="25" r="7" />
          <circle cx="60" cy="50" r="7" />
          <circle cx="110" cy="50" r="7" />
          <circle cx="160" cy="50" r="7" />
          <circle cx="210" cy="50" r="7" />
          <circle cx="35" cy="75" r="7" />
          <circle cx="85" cy="75" r="7" />
          <circle cx="135" cy="75" r="7" />
          <circle cx="185" cy="75" r="7" />
          <circle cx="235" cy="75" r="7" />
          <circle cx="60" cy="100" r="7" />
          <circle cx="110" cy="100" r="7" />
          <circle cx="160" cy="100" r="7" />
          <circle cx="210" cy="100" r="7" />
          <circle cx="35" cy="125" r="7" />
          <circle cx="85" cy="125" r="7" />
          <circle cx="135" cy="125" r="7" />
          <circle cx="185" cy="125" r="7" />
          <circle cx="235" cy="125" r="7" />
          <circle cx="60" cy="150" r="7" />
          <circle cx="110" cy="150" r="7" />
          <circle cx="160" cy="150" r="7" />
          <circle cx="210" cy="150" r="7" />
          <circle cx="35" cy="175" r="7" />
          <circle cx="85" cy="175" r="7" />
          <circle cx="135" cy="175" r="7" />
          <circle cx="185" cy="175" r="7" />
          <circle cx="235" cy="175" r="7" />
          <circle cx="60" cy="200" r="7" />
          <circle cx="110" cy="200" r="7" />
          <circle cx="160" cy="200" r="7" />
          <circle cx="210" cy="200" r="7" />
          <circle cx="35" cy="225" r="7" />
          <circle cx="85" cy="225" r="7" />
          <circle cx="135" cy="225" r="7" />
          <circle cx="185" cy="225" r="7" />
          <circle cx="235" cy="225" r="7" />
        </g>
      </g>
    </svg>
  )
}

function IDFlag({ className = 'w-4 h-3' }) {
  return (
    <svg className={className} viewBox="0 0 640 480" aria-hidden="true">
      <path fill="#e11f26" d="M0 0h640v240H0z" />
      <path fill="#ffffff" d="M0 240h640v240H0z" />
    </svg>
  )
}

const supportedLanguages = [
  { code: 'en', label: 'English', FlagComponent: USFlag },
  { code: 'id', label: 'Bahasa Indonesia', FlagComponent: IDFlag },
]

export function LanguageSelectorDropdown({ className, align = 'right' }) {
  const { i18n } = useTranslation()
  const currentCode = i18n.language?.startsWith('id') ? 'id' : 'en'
  const selected = supportedLanguages.find((lang) => lang.code === currentCode) || supportedLanguages[0]

  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (lang) => {
    setOpen(false)
    if (lang.code === currentCode) return
    i18n.changeLanguage(lang.code).then(() => {
      setTimeout(() => {
        ScrollTrigger?.refresh?.()
      }, 100)
    })
  }

  const ActiveFlag = selected.FlagComponent

  return (
    <div className={cn('relative inline-block text-left', className)} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer select-none',
          'bg-white/80 dark:bg-neutral-900/90 backdrop-blur-md shadow-xs',
          'border-forest/15 dark:border-neutral-700',
          'text-forest dark:text-neutral-200',
          'hover:bg-forest/5 dark:hover:bg-neutral-800 transition-all outline-none focus-visible:ring-2 focus-visible:ring-forest/30'
        )}
      >
        <span className="inline-flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/10 shadow-2xs">
          <ActiveFlag className="size-full object-cover scale-140" />
        </span>
        <span className="font-semibold uppercase tracking-wider">{selected.code}</span>
        <ChevronDown className={cn('size-3.5 transition-transform duration-200 text-forest/60 dark:text-neutral-400', open && 'rotate-180')} />
      </button>

      {/* Dropdown Menu */}
      {open && (
        <div
          role="listbox"
          className={cn(
            'absolute top-full mt-2.5 min-w-[175px] rounded-2xl overflow-hidden z-50',
            align === 'right' ? 'right-0' : 'left-0',
            'bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl',
            'shadow-xl shadow-forest/15 border border-forest/10 dark:border-neutral-700 p-1.5',
            'animate-fade-in'
          )}
        >
          {supportedLanguages.map((lang) => {
            const isCurrent = lang.code === currentCode
            const Flag = lang.FlagComponent

            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={isCurrent}
                onClick={() => handleSelect(lang)}
                className={cn(
                  'flex items-center gap-2.5 w-full px-3 py-2 text-xs rounded-xl text-left transition-colors cursor-pointer',
                  isCurrent
                    ? 'font-semibold bg-forest/5 text-forest dark:text-lime-300 dark:bg-neutral-800'
                    : 'text-forest/80 dark:text-neutral-200 hover:bg-forest/5 dark:hover:bg-neutral-800'
                )}
              >
                <span className="inline-flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/10 shadow-2xs">
                  <Flag className="size-full object-cover scale-140" />
                </span>
                <span className="flex-1">{lang.label}</span>
                {isCurrent && (
                  <Check className="size-3.5 text-forest dark:text-lime-400 stroke-[2.5]" />
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default LanguageSelectorDropdown
