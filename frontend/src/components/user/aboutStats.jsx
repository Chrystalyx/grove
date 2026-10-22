import { useRef } from 'react'
import { CheckCircle2, ShieldCheck, Zap, Award, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { scrollToSection, useGsap, gsap } from './animations'
import { Container, PillButton, SectionHeading } from './shared'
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

const statIcons = [Award, Zap, ShieldCheck, Users]
const statValues = [
  { value: '12', suffix: '+' },
  { value: '250', suffix: '+' },
  { value: '98', suffix: '%' },
  { value: '40', suffix: '+' },
]

export default function AboutStats() {
  const { t } = useTranslation()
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

  const points = [
    t('about.point1Desc'),
    t('about.point2Desc'),
    t('about.point3Desc'),
  ]

  const stats = [
    { ...statValues[0], label: t('about.stat1'), icon: statIcons[0] },
    { ...statValues[1], label: t('about.stat2'), icon: statIcons[1] },
    { ...statValues[2], label: t('about.stat3'), icon: statIcons[2] },
    { ...statValues[3], label: t('about.stat4'), icon: statIcons[3] },
  ]

  return (
    <section id="about" ref={rootRef} className="bg-white py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow={t('about.eyebrow')}
              title={t('about.title')}
              description={t('about.description')}
            />

            <ul data-stagger className="mt-8 space-y-4">
              {points.map((point) => (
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
                {t('about.cta')}
              </PillButton>
            </div>
          </div>

          <div
            data-stagger
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6"
          >
            {stats.map(({ value, suffix, label, icon: Icon }, i) => (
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
      </Container>
    </section>
  )
}
