import { ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { services } from '@/components/user/landingData'
import { Container, DotPattern, PillButton, SectionHeading } from '@/components/user/shared'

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
      className="relative overflow-hidden bg-forest py-20 sm:py-32 text-white"
    >
      <DotPattern className="opacity-20 mask-[linear-gradient(to_bottom,black,transparent_75%)]" />

      {/* Ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-36 size-128 rounded-full bg-lime-400/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 bottom-12 size-128 rounded-full bg-emerald-500/10 blur-[130px]"
      />

      <Container className="relative z-10">
        {/* Section Header */}
        <div className="grid items-end gap-8 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            tone="dark"
            eyebrow={t('services.eyebrow', 'What We Do')}
            title={t('services.title', 'Full-Cycle Engineering Tailored to Your Core Products')}
          />
          <div data-reveal data-delay="0.1" className="lg:pl-8">
            <p className="text-base leading-relaxed text-white/70 sm:text-lg">
              {t(
                'services.subtitle',
                'We focus deeply on two core engineering disciplines: high-performance web applications and native-quality mobile products built for long-term scale.',
              )}
            </p>
            <PillButton
              tone="lime"
              className="mt-6"
              onClick={() => { window.location.hash = '#contact' }}
            >
              {t('hero.ctaPrimary', 'Get in Touch')}
            </PillButton>
          </div>
        </div>

        {/* Duo High-Impact Bento Showcase */}
        <div className="mt-14 grid gap-8 lg:grid-cols-2 items-stretch">
          {services.map((service) => {
            const Icon = service.icon
            const title = isId ? service.titleId : service.title
            const badge = isId ? service.badgeId : service.badge
            const tagline = isId ? service.taglineId : service.tagline
            const desc = isId ? service.textId : service.text
            const metricLabel = isId ? service.metric.labelId : service.metric.label

            return (
              <article
                key={service.id}
                id={service.anchor}
                data-reveal
                className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.04] p-7 sm:p-10 backdrop-blur-xl transition-all duration-500 hover:border-lime-400/40 hover:bg-white/[0.07] hover:shadow-2xl hover:shadow-lime-400/10"
              >
                {/* Radial glow on hover inside card */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-lime-400/10 blur-3xl transition-transform duration-700 group-hover:scale-150 group-hover:bg-lime-400/15"
                />

                <div>
                  {/* Top Row: Category Badge + Number */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-lime-300">
                      <span className="size-1.5 rounded-full bg-lime-400 animate-pulse" />
                      {badge}
                    </span>
                    <span className="font-mono text-xl font-bold tabular-nums text-white/25">
                      {service.number}
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="mt-8 flex items-start gap-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-lime-400 ring-1 ring-white/15 transition-all duration-300 group-hover:bg-lime-400 group-hover:text-forest group-hover:scale-105 shadow-md">
                      <Icon className="size-7 stroke-[1.85]" />
                    </span>
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                        {title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm font-medium text-lime-300/90">
                        {tagline}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mt-5 text-sm sm:text-base leading-relaxed text-white/70">
                    {desc}
                  </p>

                  {/* Key Capabilities */}
                  <div className="mt-8 border-t border-white/10 pt-6">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/50">
                      <Sparkles className="size-3.5 text-lime-400" />
                      <span>{t('services.keyCapabilities', 'Key Capabilities')}</span>
                    </h4>

                    <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                      {service.capabilities.map((cap) => {
                        const capTitle = isId ? cap.titleId : cap.title
                        const capDesc = isId ? cap.descId : cap.desc
                        return (
                          <div
                            key={cap.title}
                            className="rounded-2xl border border-white/5 bg-white/[0.02] p-3.5 transition-colors group-hover:border-white/10 group-hover:bg-white/[0.04]"
                          >
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="size-4 shrink-0 text-lime-400" />
                              <h5 className="text-xs sm:text-sm font-semibold text-white/95">
                                {capTitle}
                              </h5>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-white/60">
                              {capDesc}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Tech Stack Ecosystem */}
                  <div className="mt-8 border-t border-white/10 pt-6">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">
                      {t('services.techEcosystem', 'Tech Stack Ecosystem')}
                    </h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {service.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/80 transition-all duration-200 hover:border-lime-400/40 hover:text-white"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Footer & CTA */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                  <div>
                    <span className="font-mono text-2xl font-bold text-lime-400">
                      {service.metric.value}
                    </span>
                    <p className="text-xs text-white/50">{metricLabel}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleConsult(service.anchor)}
                    className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-5 py-2.5 text-xs sm:text-sm font-semibold text-forest transition-all duration-300 hover:bg-lime-300 hover:scale-105 shadow-lg shadow-black/20 cursor-pointer"
                  >
                    <span>
                      {service.id === 'web-development'
                        ? t('services.consultWeb', 'Consult Web Project')
                        : t('services.consultMobile', 'Consult Mobile Project')}
                    </span>
                    <ArrowUpRight className="size-4 stroke-[2.2]" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        {/* Discovery Session Banner */}
        <div
          data-reveal
          className="mt-12 rounded-[2rem] border border-white/10 bg-gradient-to-r from-white/[0.06] via-white/[0.04] to-lime-400/[0.08] p-7 sm:p-9 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lime-300">
              <Sparkles className="size-3.5" />
              <span>Technical Discovery</span>
            </span>
            <h4 className="mt-2 text-lg sm:text-xl font-bold text-white">
              {t(
                'services.ctaBannerTitle',
                'Ready to build your next web or mobile breakthrough?',
              )}
            </h4>
            <p className="mt-1 text-sm text-white/65 leading-relaxed">
              {t(
                'services.ctaBannerSubtitle',
                'Schedule a 30-minute discovery session with our engineering leads to blueprint your product architecture.',
              )}
            </p>
          </div>

          <PillButton
            tone="lime"
            className="shrink-0"
            onClick={() => { window.location.hash = '#contact' }}
          >
            <span>{t('services.ctaBannerButton', 'Start Project Discussion')}</span>
            <ArrowUpRight className="size-4" />
          </PillButton>
        </div>
      </Container>
    </section>
  )
}
