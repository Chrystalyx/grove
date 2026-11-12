import { useRef, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useAnimationFrame } from 'motion/react'
import {
  Logo01,
  Logo02,
  Logo03,
  Logo04,
  Logo05,
  Logo06,
  Logo07,
  Logo08,
} from '@/components/ui/LogoMarquee/logos'
import { Marquee } from '@/components/ui/LogoMarquee/marquee'
import { Container } from '@/components/user/shared'
import useApi from '@/hooks/useApi'
import { websiteContentService } from '@/services/index'

const BEAM_DURATION = 14 // 14 seconds for a calm, graceful perimeter loop

const BEAM_LAYERS = [
  { length: 8.5, color: '#0f2f24', opacity: 0.20 }, // Farthest tail (deep forest)
  { length: 6.5, color: '#17402f', opacity: 0.35 }, // Mid tail (forest soft)
  { length: 4.5, color: '#059669', opacity: 0.55 }, // Body transition (emerald)
  { length: 2.5, color: '#10b981', opacity: 0.80 }, // Front body (bright mint emerald)
  { length: 1.0, color: '#a3e635', opacity: 1.00 }, // Head tip (vibrant brand lime)
]

const DEFAULT_FALLBACK_LOGOS = [Logo01, Logo02, Logo03, Logo04, Logo05, Logo06, Logo07, Logo08]

const TEXT_GRADIENT_STYLE = {
  backgroundImage:
    'linear-gradient(90deg, currentColor 0%, currentColor 36%, #10b981 44%, #a3e635 50%, #10b981 56%, currentColor 64%, currentColor 100%)',
  backgroundSize: '250% 100%',
  backgroundRepeat: 'no-repeat',
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundPosition: '95% center',
}

export default function LogoCloud({ text }) {
  const { t } = useTranslation()
  const cardRef = useRef(null)
  const textRef = useRef(null)
  const waveSpanRef = useRef(null)
  const startTimeRef = useRef(null)
  const layerRefs = useRef([])
  const isVisibleRef = useRef(true)
  const layoutGeometryRef = useRef({ textStartPercent: 0, textEndPercent: 0 })

  // Fetch dynamic Client & Brand partners from CMS database
  const { data: cmsData } = useApi(
    () => websiteContentService.getContent({ section: 'content-client-brand' }),
    { deps: [] }
  )

  const dynamicBrands = useMemo(() => {
    const sections = cmsData?.data?.sections || cmsData?.sections || {}
    const brandSection = sections['content-client-brand'] || {}
    const rawVal = brandSection['brands_list']?.value

    if (rawVal) {
      try {
        const parsed = JSON.parse(rawVal)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
        }
      } catch {
        // Ignored, falls back
      }
    }
    return []
  }, [cmsData])

  // 1. Cache dimensions and update only on resize (eliminates layout thrashing)
  useEffect(() => {
    const updateGeometry = () => {
      if (!cardRef.current || !textRef.current) return
      const cardRect = cardRef.current.getBoundingClientRect()
      const textRect = textRef.current.getBoundingClientRect()
      const perimeter = 2 * (cardRect.width + cardRect.height)
      if (perimeter === 0) return

      const textLeft = Math.max(0, textRect.left - cardRect.left)
      const textRight = Math.min(cardRect.width, textRect.right - cardRect.left)

      layoutGeometryRef.current = {
        textStartPercent: (textLeft / perimeter) * 100,
        textEndPercent: (textRight / perimeter) * 100,
      }
    }

    updateGeometry()

    const ro = new ResizeObserver(updateGeometry)
    if (cardRef.current) ro.observe(cardRef.current)

    // 2. Pause animation when scrolled off-screen to save CPU & battery
    const io = new IntersectionObserver(([entry]) => {
      isVisibleRef.current = entry.isIntersecting
    })
    if (cardRef.current) io.observe(cardRef.current)

    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  // 3. Animation loop: pure time calculation & style updates without layout reflows
  useAnimationFrame((time) => {
    if (!isVisibleRef.current || !waveSpanRef.current) return

    if (startTimeRef.current === null) {
      startTimeRef.current = time
    }

    const elapsed = ((time - startTimeRef.current) / 1000) % BEAM_DURATION
    const headPos = (elapsed / BEAM_DURATION) * 100

    BEAM_LAYERS.forEach((layer, i) => {
      const rectEl = layerRefs.current[i]
      if (rectEl) {
        rectEl.style.strokeDashoffset = `${-(headPos - layer.length)}`
      }
    })

    const { textStartPercent, textEndPercent } = layoutGeometryRef.current
    const span = waveSpanRef.current

    if (
      headPos >= textStartPercent &&
      headPos <= textEndPercent &&
      textEndPercent > textStartPercent
    ) {
      const rawT = (headPos - textStartPercent) / (textEndPercent - textStartPercent)
      const smoothT = rawT * rawT * (3 - 2 * rawT)
      span.style.backgroundPosition = `${95 - smoothT * 90}% center`
    } else if (headPos > textEndPercent && headPos < 50) {
      span.style.backgroundPosition = '5% center'
    } else {
      span.style.backgroundPosition = '95% center'
    }
  })

  return (
    <section className="relative bg-transparent py-12 sm:py-16">
      <Container className="relative z-10">
        <div
          ref={cardRef}
          data-reveal
          className="relative mx-auto w-full max-w-6xl rounded-2xl border border-zinc-200/90 bg-white px-4 py-8 shadow-xs sm:px-8 sm:py-10"
        >
          {/* Neon Perimeter SVG with dynamic refs */}
          <div className="pointer-events-none absolute inset-0 z-10 overflow-visible rounded-[inherit]">
            <svg
              className="pointer-events-none absolute inset-0 size-full overflow-visible rounded-[inherit]"
              xmlns="http://www.w3.org/2000/svg"
            >
              {BEAM_LAYERS.map((layer, i) => (
                <rect
                  key={i}
                  ref={(el) => {
                    layerRefs.current[i] = el
                  }}
                  width="100%"
                  height="100%"
                  rx="16"
                  fill="none"
                  stroke={layer.color}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity={layer.opacity}
                  pathLength="100"
                  strokeDasharray={`${layer.length} ${100 - layer.length}`}
                  style={{ strokeDashoffset: 0 }}
                />
              ))}
            </svg>
          </div>

          {/* Badge Tagline with Sweep Light */}
          <div className="absolute inset-x-0 top-0 z-20 flex -translate-y-1/2 items-center justify-center px-4 sm:px-10">
            <p
              ref={textRef}
              className="rounded-full bg-eggwhite px-4 text-center text-xs font-semibold tracking-tight text-forest/85 select-none sm:text-sm"
            >
              <span ref={waveSpanRef} style={TEXT_GRADIENT_STYLE}>
                {text || t('logoCloud.tagline', 'Trusted by selected partners & clients')}
              </span>
            </p>
          </div>

          {/* Marquee Logos */}
          <div className="relative z-20 pt-2 sm:pt-3">
            <div className="flex min-w-0 items-center justify-center">
              <Marquee
                className="mask-marquee [--duration:24s] [&_svg]:mr-14"
                slowOnHover
                slowRate={0.2}
              >
                {dynamicBrands.length > 0 ? (
                  dynamicBrands.map((brand) => (
                    <div
                      key={brand.id}
                      className="flex items-center gap-3 mr-16 shrink-0 transition-transform duration-200 hover:scale-105"
                    >
                      {brand.logo ? (
                        <img
                          src={brand.logo}
                          alt={brand.name}
                          className="h-10 sm:h-12 max-w-[160px] object-contain drop-shadow-2xs"
                        />
                      ) : (
                        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-xs sm:text-sm font-semibold text-zinc-800">
                          <span>{brand.name}</span>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  DEFAULT_FALLBACK_LOGOS.map((Logo, idx) => (
                    <Logo key={idx} />
                  ))
                )}
              </Marquee>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
