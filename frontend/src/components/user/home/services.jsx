import { ArrowUpRight } from 'lucide-react'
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

  const handleOpenServicePage = (hashTarget) => {
    window.location.hash = `#${hashTarget}`
    window.scrollTo(0, 0)
  }

  return (
    <section
      id="home-services"
      className="relative bg-transparent py-20 sm:py-32"
    >
      {/* Seamless unclipped radial dot grid & soft splashes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 -bottom-24 -z-10"
      >
        <DotPattern
          color="rgba(15,47,36,0.055)"
          size={28}
          className="mask-[radial-gradient(ellipse_75%_60%_at_50%_50%,black_20%,transparent_75%)]"
        />
        <div className="absolute -right-36 top-10 size-128 rounded-full bg-emerald-100/35 blur-[130px]" />
        <div className="absolute -left-36 bottom-10 size-128 rounded-full bg-lime-100/30 blur-[130px]" />
      </div>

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
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <PillButton
                type="button"
                tone="dark"
                onClick={() => handleOpenServicePage('services')}
              >
                {t('services.exploreCatalog', 'Explore Service Catalog')}
              </PillButton>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault()
                  window.location.hash = '#contact'
                  window.scrollTo(0, 0)
                }}
                className="inline-flex h-12 items-center gap-1.5 rounded-full border border-forest/15 bg-paper px-5 text-sm font-semibold text-forest transition-colors hover:border-forest/35 hover:bg-forest/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
              >
                <span>{t('hero.ctaPrimary', 'Get in Touch')}</span>
                <ArrowUpRight className="size-4 text-forest/65" aria-hidden="true" />
              </a>
            </div>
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
                id={`home-${service.anchor}`}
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
                    <span className="font-user-heading text-xl font-bold tabular-nums text-forest/25">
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

                {/* Bottom Footer & CTA (Catalog Page Link + Direct Consult) */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-5">
                  <a
                    href={`#${service.anchor}`}
                    onClick={(e) => {
                      e.preventDefault()
                      handleOpenServicePage(service.anchor)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs sm:text-sm font-semibold text-forest/80 transition-colors hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
                  >
                    <span>
                      {isWeb
                        ? t('services.exploreWeb', 'Web Catalog Details')
                        : t('services.exploreMobile', 'Mobile Catalog Details')}
                    </span>
                    <ArrowUpRight className="size-4 text-forest/65" aria-hidden="true" />
                  </a>

                  <PillButton
                    type="button"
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
      </Container>
    </section>
  )
}
