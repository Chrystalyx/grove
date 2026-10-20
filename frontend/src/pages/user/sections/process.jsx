import { useRef } from 'react'
import { Clock } from 'lucide-react'
import { processSteps } from '../landingData'
import { gsap, scrollToSection, useGsap } from '../animations'
import { Container, PillButton, SectionHeading } from '../shared'
import { cn } from '@/lib/utils'

export default function Process() {
  const rootRef = useRef(null)

  useGsap(
    (scope) => {
      const list = scope.querySelector('[data-process-list]')

      // Progress line fills as the user scrolls through the timeline
      gsap.fromTo(
        scope.querySelector('[data-process-line]'),
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: list,
            start: 'top 65%',
            end: 'bottom 70%',
            scrub: true,
          },
        },
      )

      gsap.utils.toArray('[data-process-step]', scope).forEach((step) => {
        const dot = step.querySelector('[data-process-dot]')
        const card = step.querySelector('[data-process-card]')

        const tl = gsap.timeline({
          scrollTrigger: { trigger: step, start: 'top 82%', once: true },
        })
        tl.from(dot, {
          scale: 0,
          duration: 0.6,
          ease: 'back.out(2.2)',
        }).from(
          card,
          { opacity: 0, x: 70, duration: 0.9, ease: 'power3.out' },
          '-=0.3',
        )
      })
    },
    rootRef,
  )

  return (
    <section
      id="process"
      ref={rootRef}
      className="relative bg-mist py-20 sm:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <SectionHeading
                eyebrow="How We Work"
                title="From Idea to Launch in Four Clear Steps"
                description="A proven, transparent process that keeps you in control — no black boxes, no surprises, just steady progress you can see every week."
              />
              <div data-reveal data-delay="0.1" className="mt-8">
                <PillButton tone="dark" onClick={() => scrollToSection('contact')}>
                  Book a Discovery Call
                </PillButton>
              </div>
            </div>
          </div>

          <div data-process-list className="relative lg:col-span-7">
            {/* Track + progress line */}
            <div
              aria-hidden="true"
              className="absolute bottom-6 left-5 top-6 w-0.5 rounded-full bg-forest/10"
            />
            <div
              data-process-line
              aria-hidden="true"
              className="absolute bottom-6 left-5 top-6 w-0.5 rounded-full bg-forest"
            />

            <ol className="space-y-6">
              {processSteps.map(
                ({ step, title, duration, icon: Icon, tone, text, chips }) => (
                  <li
                    key={step}
                    data-process-step
                    className="relative pl-16 sm:pl-20"
                  >
                    <span
                      data-process-dot
                      className="absolute left-0 top-7 grid size-11 place-items-center rounded-full bg-forest text-sm font-semibold text-lime-400 ring-8 ring-mist"
                    >
                      {step}
                    </span>

                    <div
                      data-process-card
                      className={cn(
                        'rounded-3xl p-6 shadow-sm shadow-forest/5 sm:p-8',
                        tone,
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="grid size-11 place-items-center rounded-2xl bg-white/70 text-forest">
                            <Icon className="size-5" />
                          </span>
                          <h3 className="text-xl font-semibold text-forest sm:text-2xl">
                            {title}
                          </h3>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-forest">
                          <Clock className="size-3.5" />
                          {duration}
                        </span>
                      </div>

                      <p className="mt-4 leading-relaxed text-forest/75">
                        {text}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full border border-forest/10 bg-white/60 px-3 py-1 text-xs font-medium text-forest"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    </div>
                  </li>
                ),
              )}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  )
}
