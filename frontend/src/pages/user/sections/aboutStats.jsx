import { useRef } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { aboutPoints, aboutStats, features } from '../landingData'
import { scrollToSection, useGsap, gsap } from '../animations'
import { Container, PillButton, SectionHeading } from '../shared'
import { cn } from '@/lib/utils'

const statTones = [
  'bg-forest text-white',
  'bg-lime-200 text-forest',
  'bg-mist text-forest',
  'bg-paper text-forest ring-1 ring-forest/10',
]

const iconTones = [
  'bg-lime-400 text-forest',
  'bg-forest text-lime-300',
  'bg-white text-forest',
  'bg-lime-200 text-forest',
]

export default function AboutStats() {
  const rootRef = useRef(null)

  // subtle hover-less float for the stat cards once revealed
  useGsap(
    () => {
      gsap.to('[data-about=float]', {
        y: -8,
        duration: 3,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        stagger: { each: 0.5 },
      })
    },
    rootRef,
  )

  return (
    <section id="about" ref={rootRef} className="bg-white py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow="About Grove"
              title="Your Trusted Partner in Digital Transformation"
              description="For over a decade we have helped startups and enterprises turn complex ideas into reliable, beautiful digital products. We pair senior engineers with sharp designers and strategists so every release moves a number that matters."
            />

            <ul data-stagger className="mt-8 space-y-4">
              {aboutPoints.map((point) => (
                <li
                  key={point}
                  data-stagger-item
                  className="flex items-start gap-3 text-forest/80"
                >
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 fill-lime-400 text-forest" />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>

            <div data-reveal data-delay="0.1" className="mt-10">
              <PillButton tone="dark" onClick={() => scrollToSection('services')}>
                Discover Our Services
              </PillButton>
            </div>
          </div>

          <div
            data-stagger
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6"
          >
            {aboutStats.map(({ value, suffix, label, icon: Icon }, i) => (
              <div
                key={label}
                data-stagger-item
                className="sm:even:mt-10"
              >
                <div
                  data-about="float"
                  className={cn(
                    'rounded-3xl p-6 sm:p-8',
                    statTones[i],
                  )}
                >
                  <span
                    className={cn(
                      'grid size-12 place-items-center rounded-2xl',
                      iconTones[i],
                    )}
                  >
                    <Icon className="size-6" />
                  </span>
                  <p
                    data-count={value}
                    data-suffix={suffix}
                    className="mt-8 text-5xl font-semibold tracking-tight sm:text-6xl"
                  >
                    {value}
                    {suffix}
                  </p>
                  <p
                    className={cn(
                      'mt-2 text-sm font-medium',
                      i === 0 ? 'text-white/65' : 'text-forest/65',
                    )}
                  >
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          data-stagger
          className="mt-20 grid gap-8 border-t border-forest/10 pt-12 sm:grid-cols-2 lg:grid-cols-4"
        >
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} data-stagger-item className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-lime-100 text-forest">
                <Icon className="size-6" />
              </span>
              <div>
                <h3 className="font-semibold text-forest">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-forest/60">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
