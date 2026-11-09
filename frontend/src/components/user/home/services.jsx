import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { services } from '@/components/user/landingData'
import { Container, DotPattern, PillButton, SectionHeading } from '@/components/user/shared'
import { MacbookPro } from '@/components/ui/MacbookProUI/MacbookProProps'
import { Iphone16Pro } from '@/components/ui/IphoneUI/Iphone16ProProps'

export default function Services() {
  const { t, i18n } = useTranslation()
  const isId = i18n.language?.startsWith('id')

  const handleConsult = (serviceAnchor) => {
    window.location.hash = '#contact'
    const contactElem = document.getElementById('contact')
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-paper/40 py-20 sm:py-32 border-t border-forest/5"
    >
      {/* Brand dot pattern aligned with other sections */}
      <DotPattern
        color="rgba(15,47,36,0.06)"
        size={26}
        className="mask-[linear-gradient(to_bottom,black,transparent_80%)]"
      />

      {/* Ambient background glows matching Hero & AboutUs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-36 size-128 rounded-full bg-emerald-100/40 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 bottom-12 size-128 rounded-full bg-lime-100/35 blur-[130px]"
      />

      <Container className="relative z-10">
        {/* Section Header */}
        <div className="grid items-end gap-8 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            eyebrow={t('services.eyebrow', 'What We Do')}
            title={t('services.title', 'Full-Cycle Engineering Tailored to Your Core Products')}
          />
          <div data-reveal data-delay="0.1" className="lg:pl-8">
            <p className="text-base leading-relaxed text-forest/70 sm:text-lg">
              {t(
                'services.subtitle',
                'We focus deeply on two core engineering disciplines: high-performance web applications and native-quality mobile products built for long-term scale.',
              )}
            </p>
            <PillButton
              tone="dark"
              className="mt-6"
              onClick={() => { window.location.hash = '#contact' }}
            >
              {t('hero.ctaPrimary', 'Get in Touch')}
            </PillButton>
          </div>
        </div>

        {/* Duo Visual Device Showcase (Clean, Minimalist, No Unnecessary Badges) */}
        <div className="mt-14 grid gap-8 lg:grid-cols-2 items-stretch">
          {services.map((service) => {
            const Icon = service.icon
            const title = isId ? service.titleId : service.title
            const tagline = isId ? service.taglineId : service.tagline
            const isWeb = service.id === 'web-development'

            return (
              <article
                key={service.id}
                id={service.anchor}
                data-reveal
                className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border border-forest/10 bg-white p-7 sm:p-9 shadow-xl shadow-forest/[0.03] transition-all duration-500 hover:border-forest/25 hover:shadow-2xl hover:shadow-forest/10"
              >
                {/* Soft ambient hover glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-lime-100/40 blur-3xl transition-transform duration-700 group-hover:scale-150 group-hover:bg-lime-200/40"
                />

                <div>
                  {/* Top Row: Clean Number Only */}
                  <div className="flex items-center justify-end">
                    <span className="font-mono text-xl font-bold tabular-nums text-forest/25">
                      {service.number}
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="mt-4 flex items-start gap-4">
                    <span className="flex size-12 sm:size-14 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime-400 shadow-md ring-1 ring-forest/15 transition-all duration-300 group-hover:scale-105 group-hover:bg-forest-soft">
                      <Icon className="size-6 sm:size-7 stroke-[1.85]" />
                    </span>
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-forest">
                        {title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm font-medium text-forest/65">
                        {tagline}
                      </p>
                    </div>
                  </div>

                  {/* Compact Tech Stack Tags */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {service.techStack.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-forest/10 bg-forest/5 px-2.5 py-0.5 text-xs font-medium text-forest/75 transition-colors group-hover:border-forest/25 group-hover:bg-forest/10 group-hover:text-forest"
                      >
                        {tech}
                      </span>
                    ))}
                    {service.techStack.length > 5 && (
                      <span className="rounded-full border border-forest/5 bg-forest/[0.02] px-2 py-0.5 text-[11px] font-medium text-forest/40">
                        +{service.techStack.length - 5}
                      </span>
                    )}
                  </div>

                  {/* Studio Viewport Mockup Container (Pure Unobstructed Mockup View) */}
                  <div className="relative mt-7 flex h-[280px] sm:h-[330px] md:h-[360px] w-full items-center justify-center overflow-hidden rounded-2xl border border-forest/10 bg-gradient-to-b from-paper via-white to-forest/[0.04] p-4 sm:p-6 transition-all duration-500 group-hover:border-forest/20 group-hover:shadow-inner">
                    {/* Ambient Glow behind the mockup */}
                    <div className="pointer-events-none absolute inset-x-12 bottom-2 h-28 bg-emerald-200/30 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

                    {isWeb ? (
                      /* Macbook Pro Showcase */
                      <div className="relative z-10 w-full max-w-[440px] sm:max-w-[480px] transition-transform duration-700 ease-out group-hover:scale-[1.03] group-hover:-translate-y-2">
                        <MacbookPro
                          src={
                            service.mockupImage ||
                            'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80'
                          }
                          width="100%"
                          height="auto"
                          viewBox="0 0 650 400"
                          className="w-full h-auto drop-shadow-[0_20px_35px_rgba(15,47,36,0.18)]"
                        />
                      </div>
                    ) : (
                      /* iPhone 16 Pro Showcase */
                      <div className="relative z-10 flex h-[230px] sm:h-[270px] md:h-[295px] items-center justify-center transition-transform duration-700 ease-out group-hover:scale-[1.05] group-hover:-translate-y-2">
                        <Iphone16Pro
                          src={
                            service.mockupImage ||
                            'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
                          }
                          width="100%"
                          height="100%"
                          viewBox="0 0 200 400"
                          className="h-full w-auto drop-shadow-[0_20px_35px_rgba(15,47,36,0.22)]"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Footer & CTA (Clean without metric badge clutter) */}
                <div className="mt-8 flex items-center justify-end border-t border-forest/10 pt-5">
                  <PillButton
                    tone="dark"
                    onClick={() => handleConsult(service.anchor)}
                    className="w-full sm:w-auto text-xs sm:text-sm"
                  >
                    <span>
                      {isWeb
                        ? t('services.consultWeb', 'Consult Web Project')
                        : t('services.consultMobile', 'Consult Mobile Project')}
                    </span>
                  </PillButton>
                </div>
              </article>
            )
          })}
        </div>

        {/* Discovery Session Banner */}
        <div
          data-reveal
          className="mt-12 rounded-[2rem] border border-forest/15 bg-forest text-white p-7 sm:p-9 shadow-2xl shadow-forest/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden"
        >
          <DotPattern
            color="rgba(255,255,255,0.08)"
            size={22}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-lime-400/15 blur-3xl"
          />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lime-300">
              <Sparkles className="size-3.5 text-lime-400" />
              <span>Technical Discovery</span>
            </span>
            <h4 className="mt-2 text-lg sm:text-xl font-bold text-white">
              {t(
                'services.ctaBannerTitle',
                'Ready to build your next web or mobile breakthrough?',
              )}
            </h4>
            <p className="mt-1 text-sm text-white/70 leading-relaxed">
              {t(
                'services.ctaBannerSubtitle',
                'Schedule a 30-minute discovery session with our engineering leads to blueprint your product architecture.',
              )}
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <PillButton
              tone="lime"
              onClick={() => { window.location.hash = '#contact' }}
            >
              <span>{t('services.ctaBannerButton', 'Start Project Discussion')}</span>
            </PillButton>
          </div>
        </div>
      </Container>
    </section>
  )
}
