import { useRef } from 'react'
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
import { Container } from './shared'

const BEAM_DURATION = 14 // 14 seconds for a calm, graceful perimeter loop

// Multi-layer comet beam segments matching Grove brand palette (Forest Green -> Emerald -> Vibrant Lime)
const BEAM_LAYERS = [
  { length: 8.5, color: '#0f2f24', opacity: 0.20 }, // Farthest tail (deep forest)
  { length: 6.5, color: '#17402f', opacity: 0.35 }, // Mid tail (forest soft)
  { length: 4.5, color: '#059669', opacity: 0.55 }, // Body transition (emerald)
  { length: 2.5, color: '#10b981', opacity: 0.80 }, // Front body (bright mint emerald)
  { length: 1.0, color: '#a3e635', opacity: 1.00 }, // Head tip (vibrant brand lime)
]

export default function LogoCloud({ text }) {
  const { t } = useTranslation()
  const cardRef = useRef(null)
  const textRef = useRef(null)
  const waveSpanRef = useRef(null)
  const startTimeRef = useRef(null)

  // Refs for each comet layer
  const layerRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)]

  useAnimationFrame((time) => {
    if (!(cardRef.current && textRef.current && waveSpanRef.current)) return

    if (startTimeRef.current === null) {
      startTimeRef.current = time
    }

    // headPos: 0 to 100% representing the exact leading tip of the comet head
    const elapsed = ((time - startTimeRef.current) / 1000) % BEAM_DURATION
    const headPos = (elapsed / BEAM_DURATION) * 100

    // Synchronously update all comet layers: each tail begins at (headPos - layer.length)
    BEAM_LAYERS.forEach((layer, i) => {
      const rectEl = layerRefs[i].current
      if (rectEl) {
        const tailPos = headPos - layer.length
        rectEl.style.strokeDashoffset = `${-tailPos}`
      }
    })

    const cardRect = cardRef.current.getBoundingClientRect()
    const textRect = textRef.current.getBoundingClientRect()

    const W = cardRect.width
    const H = cardRect.height
    const perimeter = 2 * (W + H)

    // Boundaries of the text element on the top edge
    const textLeft = Math.max(0, textRect.left - cardRect.left)
    const textRight = Math.min(W, textRect.right - cardRect.left)

    // Perimeter percentages
    const textStartPercent = (textLeft / perimeter) * 100
    const textEndPercent = (textRight / perimeter) * 100

    const span = waveSpanRef.current

    // Perfectly smooth, zero-blink continuous handoff:
    // Before entering: parked at 95% (where wave band is safely out of view to the left)
    // Entering: smoothly glides from 95% down to 5% with smoothstep easing (no jump, no blink)
    // Exiting: stays parked at 5% until the beam is safely on the bottom of the card, then resets to 95%
    if (headPos >= textStartPercent && headPos <= textEndPercent) {
      const rawT =
        (headPos - textStartPercent) / (textEndPercent - textStartPercent)
      // Smoothstep easing for silky, natural wave travel
      const smoothT = rawT * rawT * (3 - 2 * rawT)
      span.style.backgroundPosition = `${95 - smoothT * 90}% center`
    } else if (headPos < textStartPercent) {
      // Parked safely before arrival — identical to t=0 starting position (zero blink/jump)
      span.style.backgroundPosition = '95% center'
    } else if (headPos > textEndPercent && headPos < 50) {
      // Parked safely after departure — identical to t=1 ending position
      span.style.backgroundPosition = '5% center'
    } else {
      // While beam is traversing the bottom half of the card, seamlessly reset to 95%
      span.style.backgroundPosition = '95% center'
    }
  })

  return (
    <section className="relative overflow-hidden bg-white py-12 sm:py-16">
      <Container>
        {/* Wider, clean card seamlessly blending with the pure white background */}
        <div
          ref={cardRef}
          data-reveal
          className="relative mx-auto w-full max-w-6xl rounded-2xl border border-zinc-200/90 bg-white px-4 py-8 shadow-xs sm:px-8 sm:py-10"
        >
          {/* Border Beam Comet (Bright orange head -> violet body -> gradual fading tail) */}
          <div className="pointer-events-none absolute inset-0 z-10 overflow-visible rounded-[inherit]">
            <svg
              className="pointer-events-none absolute inset-0 size-full overflow-visible rounded-[inherit]"
              xmlns="http://www.w3.org/2000/svg"
            >
              {BEAM_LAYERS.map((layer, i) => (
                <rect
                  key={i}
                  ref={layerRefs[i]}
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

          {/* Centered Heading cutting cleanly across the top border at z-20 */}
          <div className="absolute inset-x-0 top-0 z-20 flex -translate-y-1/2 items-center justify-center px-4 sm:px-10">
            <p
              ref={textRef}
              className="bg-white px-4 text-center text-xs font-semibold tracking-tight text-forest/85 select-none sm:text-sm"
            >
              <span
                ref={waveSpanRef}
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, currentColor 0%, currentColor 36%, #10b981 44%, #a3e635 50%, #10b981 56%, currentColor 64%, currentColor 100%)',
                  backgroundSize: '250% 100%',
                  backgroundRepeat: 'no-repeat',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundPosition: '95% center',
                }}
              >
                {text || t('logoCloud.tagline', 'Trusted by selected partners & clients')}
              </span>
            </p>
          </div>

          {/* Marquee Row */}
          <div className="relative z-20 pt-2 sm:pt-3">
            <div className="flex min-w-0 items-center justify-center">
              <Marquee
                className="mask-marquee [--duration:24s] [&_svg]:mr-14"
                slowOnHover
                slowRate={0.2}
              >
                <Logo01 />
                <Logo02 />
                <Logo03 />
                <Logo04 />
                <Logo05 />
                <Logo06 />
                <Logo07 />
                <Logo08 />
              </Marquee>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
