import { useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { processSteps } from '@/components/user/landingData'
import { gsap, useGsap } from '@/components/user/animations'
import { Container, DotPattern, PillButton, SectionHeading } from '@/components/user/shared'
import { cn } from '@/lib/utils'

export default function Process() {
  const { t } = useTranslation()
  const rootRef = useRef(null)
  const [activeStepIndex, setActiveStepIndex] = useState(0)

  useGsap(
    (scope) => {
      const pinTrigger = scope.querySelector('[data-process-pin-trigger]')
      const cards = gsap.utils.toArray('[data-swipe-card]', scope)
      const progressBar = scope.querySelector('[data-process-progress-bar]')

      if (!pinTrigger || cards.length === 0) return

      // Initial positions:
      // Card 0 is in the center.
      // Cards 1..N start prepared offscreen to the right (xPercent: 110%)
      cards.forEach((card, i) => {
        if (i === 0) {
          gsap.set(card, {
            xPercent: 0,
            opacity: 1,
            scale: 1,
            rotate: 0,
            zIndex: 10,
          })
        } else {
          gsap.set(card, {
            xPercent: 115,
            opacity: 0,
            scale: 0.95,
            rotate: 3,
            zIndex: 10 + i,
          })
        }
      })

      // Pin the section while scrolling through all cards
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinTrigger,
          start: 'top top',
          end: `+=${cards.length * 110}%`,
          pin: true,
          scrub: 0.8, // Tied smoothly with Lenis momentum
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              cards.length - 1,
              Math.floor(self.progress * cards.length),
            )
            setActiveStepIndex(idx)
            if (progressBar) {
              gsap.set(progressBar, { scaleX: self.progress })
            }
          },
        },
      })

      // Sequence: Card[i-1] exits gracefully to the left, Card[i] enters from the right
      for (let i = 1; i < cards.length; i++) {
        const prevCard = cards[i - 1]
        const currentCard = cards[i]

        const label = `step-${i}`

        // Outgoing card slides left with perspective tilt & soft fade
        tl.to(
          prevCard,
          {
            xPercent: -110,
            opacity: 0,
            scale: 0.92,
            rotate: -4,
            duration: 1,
            ease: 'power2.inOut',
          },
          label,
        )

        // Incoming card enters from right with slight spring deceleration
        tl.to(
          currentCard,
          {
            xPercent: 0,
            opacity: 1,
            scale: 1,
            rotate: 0,
            duration: 1,
            ease: 'power3.out',
          },
          label,
        )
      }
    },
    rootRef,
  )

  return (
    <section
      id="process"
      ref={rootRef}
      className="relative bg-transparent"
    >
      {/* Pinned Viewport Container */}
      <div
        data-process-pin-trigger
        className="relative min-h-screen flex flex-col justify-center py-12 lg:py-16 overflow-x-clip"
      >
        {/* Subtle feathered ambient backdrop kept steady inside pinned stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute right-10 top-1/2 -translate-y-1/2 size-112 rounded-full bg-emerald-100/25 blur-[130px]" />
          <DotPattern
            color="rgba(15,47,36,0.05)"
            size={28}
            className="mask-[radial-gradient(ellipse_55%_60%_at_70%_50%,black_15%,transparent_75%)]"
          />
        </div>

        <Container className="relative z-10">
          <div className="grid gap-10 items-center lg:grid-cols-12 lg:gap-14">
            {/* Left 5 Columns: Header & Stepper Indicators */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <SectionHeading
                  eyebrow={t('process.eyebrow')}
                  title={t('process.title')}
                  description={t('process.subtitle')}
                />

                {/* Progress Tracking Bar */}
                <div className="mt-8 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-forest/50 mb-2">
                    <span>{t('process.phasesLabel', 'Delivery Phases')}</span>
                    <span className="font-user-heading text-forest font-semibold">
                      {t('process.phaseOf', {
                        current: activeStepIndex + 1,
                        total: processSteps.length,
                        defaultValue: `Phase ${activeStepIndex + 1} of ${processSteps.length}`,
                      })}
                    </span>
                  </div>

                  {/* Progress Line */}
                  <div className="h-1.5 w-full rounded-full bg-forest/10 overflow-hidden">
                    <div
                      data-process-progress-bar
                      className="h-full w-full bg-forest rounded-full origin-left scale-x-0"
                    />
                  </div>

                  {/* Step Pills List */}
                  <div className="grid grid-cols-2 gap-2 pt-3">
                    {processSteps.map((stepItem, idx) => {
                      const isActive = idx === activeStepIndex
                      const isPast = idx < activeStepIndex
                      return (
                        <div
                          key={stepItem.step}
                          className={cn(
                            'flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 transition-all duration-300 border text-xs font-semibold',
                            isActive
                              ? 'bg-forest text-white border-forest shadow-md shadow-forest/10'
                              : isPast
                                ? 'bg-paper text-forest border-forest/20'
                                : 'bg-paper/60 text-forest/55 border-forest/10',
                          )}
                        >
                          <span
                            className={cn(
                              'grid size-5 place-items-center rounded-full text-[10px] font-bold',
                              isActive
                                ? 'bg-lime-400 text-forest'
                                : isPast
                                  ? 'bg-forest/10 text-forest'
                                  : 'bg-forest/5 text-forest/40',
                            )}
                          >
                            {stepItem.step}
                          </span>
                          <span className="truncate">
                            {t(`process.${stepItem.keyPrefix}Title`, stepItem.title)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-8 hidden sm:block">
                  <PillButton tone="dark" onClick={() => { window.location.hash = '#contact' }}>
                    {t('hero.ctaPrimary')}
                  </PillButton>
                </div>
              </div>
            </div>

            {/* Right 7 Columns: Stage where cards swipe in and out */}
            <div className="relative lg:col-span-7 flex items-center justify-center min-h-[380px] sm:min-h-[440px]">
              {/* Stage Ambient Glow */}
              <div
                aria-hidden="true"
                className="absolute inset-x-2 -bottom-4 top-4 rounded-[2.5rem] bg-forest/5 blur-xl -z-10"
              />

              {/* Cards Deck Container */}
              <div className="relative w-full max-w-xl h-[360px] sm:h-[390px]">
                {processSteps.map((item) => {
                  const Icon = item.icon
                  const localizedTitle = t(`process.${item.keyPrefix}Title`, item.title)
                  const localizedDuration = t(`process.${item.keyPrefix}Duration`, item.duration)
                  const localizedText = t(`process.${item.keyPrefix}Desc`, item.text)
                  const rawChips = t(`process.${item.keyPrefix}Chips`, {
                    returnObjects: true,
                    defaultValue: item.chips,
                  })
                  const localizedChips = Array.isArray(rawChips) ? rawChips : item.chips
                  return (
                    <div
                      key={item.step}
                      data-swipe-card
                      className={cn(
                        'absolute inset-0 rounded-[2.25rem] p-7 sm:p-9 shadow-xl shadow-forest/10 border border-forest/10 flex flex-col justify-between select-none will-change-transform',
                        item.tone,
                      )}
                    >
                      <div>
                        {/* Header of the Card */}
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5">
                            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white shadow-xs text-forest">
                              <Icon className="size-6 stroke-[2]" />
                            </span>
                            <div>
                              <span className="text-xs font-bold uppercase tracking-wider text-forest/50 font-user-heading">
                                {t('process.stepLabel', {
                                  step: item.step,
                                  defaultValue: `Step ${item.step}`,
                                })}
                              </span>
                              <h3 className="text-xl sm:text-2xl font-bold text-forest tracking-tight">
                                {localizedTitle}
                              </h3>
                            </div>
                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-forest shadow-xs">
                            <Clock className="size-3.5 text-forest/70" />
                            {localizedDuration}
                          </span>
                        </div>

                        {/* Description Text */}
                        <p className="mt-6 text-base sm:text-lg leading-relaxed text-forest/80 font-normal">
                          {localizedText}
                        </p>
                      </div>

                      {/* Chips / Deliverables */}
                      <div className="mt-6 pt-4 border-t border-forest/10 flex flex-wrap gap-2">
                        {localizedChips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full bg-white/80 border border-forest/10 px-3.5 py-1.5 text-xs font-semibold text-forest shadow-2xs"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </Container>
      </div>
    </section>
  )
}
