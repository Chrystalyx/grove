import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { testimonials as defaultTestimonials } from '@/components/user/landingData'
import useApi from '@/hooks/useApi'
import { websiteContentService } from '@/services/index'
import './testimonials.css'

/**
 * Dual flowing sine-wave SVG matching the Gemini Notebook Testimonials aesthetic,
 * recolored to Grove's brand green palette (forest, emerald, and lime).
 */
function GroveWaveSvg({ mobile = false }) {
  const uid = useId().replace(/:/g, '')
  const primaryId = `groveWavePrimary-${uid}`
  const secondaryId = `groveWaveSecondary-${uid}`

  return (
    <svg
      viewBox={mobile ? '0 0 800 220' : '0 0 1920 520'}
      fill="none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={primaryId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2={mobile ? '800' : '1920'}
          y2="0"
        >
          <stop offset="0%" stopColor="#0f2f24" stopOpacity="0.95" />
          <stop offset="16%" stopColor="#10b981" stopOpacity="0.88" />
          <stop offset="32%" stopColor="#84cc16" stopOpacity="0.35" />
          <stop offset="68%" stopColor="#84cc16" stopOpacity="0.35" />
          <stop offset="84%" stopColor="#10b981" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#0f2f24" stopOpacity="0.95" />
        </linearGradient>

        <linearGradient
          id={secondaryId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2={mobile ? '800' : '1920'}
          y2="0"
        >
          <stop offset="0%" stopColor="#84cc16" stopOpacity="0.85" />
          <stop offset="18%" stopColor="#34d399" stopOpacity="0.72" />
          <stop offset="35%" stopColor="#a7f3d0" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#a7f3d0" stopOpacity="0.28" />
          <stop offset="82%" stopColor="#34d399" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#84cc16" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {mobile ? (
        <>
          <path
            d="M-20 140 C 70 40, 150 200, 240 115 C 330 30, 420 195, 520 105 C 620 15, 710 185, 820 95"
            stroke={`url(#${primaryId})`}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M-20 100 C 90 180, 190 45, 300 135 C 410 215, 510 55, 630 140 C 710 190, 770 85, 820 110"
            stroke={`url(#${secondaryId})`}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          {/* Primary wave: forest -> emerald -> lime */}
          <path
            d="M-30 390 C 45 275, 115 290, 180 375 C 245 460, 305 445, 365 320 C 415 215, 455 245, 505 375 C 545 475, 590 475, 650 320 C 730 130, 1180 130, 1265 200 C 1345 100, 1410 105, 1460 280 C 1505 435, 1555 415, 1615 315 C 1675 215, 1730 330, 1795 390 C 1855 445, 1895 390, 1950 320"
            stroke={`url(#${primaryId})`}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Secondary wave: lime -> mint emerald */}
          <path
            d="M-30 250 C 75 235, 130 305, 200 365 C 280 430, 365 385, 465 325 C 590 250, 1240 245, 1365 290 C 1455 320, 1515 390, 1605 365 C 1695 340, 1795 255, 1950 240"
            stroke={`url(#${secondaryId})`}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}

export default function Testimonials() {
  const { t, i18n } = useTranslation()
  const isId = i18n.language?.startsWith('id')
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)
  const elapsed = useRef(0)

  const { data: cmsData } = useApi(
    () => websiteContentService.getContent({ section: 'content-testimonials' }),
    { deps: [] },
  )

  const items = useMemo(() => {
    const sections = cmsData?.data?.sections || cmsData?.sections || {}
    const rawVal = sections['content-testimonials']?.testimonial_items?.value
    if (rawVal) {
      try {
        const parsed = JSON.parse(rawVal)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
        }
      } catch {
        // fallback to defaults
      }
    }
    return defaultTestimonials
  }, [cmsData])

  const safeActive = active >= items.length ? 0 : active

  useEffect(() => {
    if (
      items.length <= 1 ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return undefined
    }

    const timer = setInterval(() => {
      elapsed.current += 1
      if (elapsed.current >= 100) {
        elapsed.current = 0
        setActive((prev) => (prev + 1) % items.length)
      }
      setProgress(elapsed.current)
    }, 50)

    return () => clearInterval(timer)
  }, [items.length])

  const select = (index) => {
    if (index === safeActive) return
    elapsed.current = 0
    setProgress(0)
    setActive(index)
  }

  return (
    <div id="testimonials" className="testimonials-root">
      <section
        className="testimonials-section"
        aria-label={t('testimonials.ariaLabel', 'Testimonials')}
      >
        <div className="wave-background-mobile" aria-hidden="true">
          <GroveWaveSvg mobile />
        </div>

        <div className="quotes-carousel-container">
          <div className="wave-background" aria-hidden="true">
            <GroveWaveSvg />
          </div>
          <div className="wave-fade-overlay" aria-hidden="true" />

          <p className="testimonials-kicker">
            {t('testimonials.ariaLabel', isId ? 'Testimoni' : 'Testimonials')}
          </p>

          <div className="quote-content">
            {items.map((item, index) => {
              const quoteText = isId ? item.quoteId || item.quote : item.quote
              const roleText = isId ? item.roleId || item.role : item.role

              return (
                <div
                  key={item.id || `${item.name}-${index}`}
                  className={`quote-slide${index === safeActive ? ' active' : ''}`}
                  aria-hidden={index !== safeActive}
                >
                  <div className="quote-container">
                    <h2 className="quote">“{quoteText}”</h2>
                  </div>
                  <div className="author-container">
                    <span className="author-name">{item.name}</span>
                    {roleText && <span className="author-role">{roleText}</span>}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="indicators-container">
            <div
              className="indicators"
              aria-label={t('testimonials.chooseLabel', 'Choose a testimonial')}
            >
              {items.map((item, index) => (
                <button
                  key={item.id || `${item.name}-${index}`}
                  type="button"
                  className={`indicator-dot${index === safeActive ? ' active' : ''}`}
                  aria-label={`Show testimonial from ${item.name}`}
                  aria-pressed={index === safeActive}
                  onClick={() => select(index)}
                  style={{
                    '--autoplay-progress': `${index === safeActive ? progress : 0}%`,
                  }}
                >
                  <span className="progress-bar" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
