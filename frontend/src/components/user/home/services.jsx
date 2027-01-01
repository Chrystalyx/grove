import { useRef } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { services } from '@/components/user/landingData'
import { gsap, useGsap } from '@/components/user/animations'
import { Container, DotPattern, PillButton, SectionHeading } from '@/components/user/shared'
import { MacbookSwipper } from '@/components/ui/MacbookProUI'
import { IphoneSwipper } from '@/components/ui/IphoneSwipper'

const SERVICE_BUILD_LISTS = {
  'web-development': [
    { id: 'web-landing-static', idLabel: 'Landing Page Statis', enLabel: 'Static Landing Page' },
    { id: 'web-landing-cms', idLabel: 'Landing Page + CMS', enLabel: 'Landing Page + CMS' },
    { id: 'web-profile-static', idLabel: 'Company Profile Statis (2–5 Halaman)', enLabel: 'Static Company Profile (2–5 Pages)' },
    { id: 'web-profile-cms', idLabel: 'Company Profile + CMS (2–5 Halaman)', enLabel: 'Company Profile + CMS (2–5 Pages)' },
    { id: 'web-corporate-static', idLabel: 'Website Korporat Statis (6–10 Halaman)', enLabel: 'Static Corporate Website (6–10 Pages)' },
    { id: 'web-corporate-cms', idLabel: 'Website Korporat + CMS (6–10 Halaman)', enLabel: 'Corporate Website + CMS (6–10 Pages)' },
    { id: 'web-ecommerce-catalog', idLabel: 'Katalog / Toko Online', enLabel: 'Catalog / Online Store' },
    { id: 'web-system-inventory', idLabel: 'Sistem Inventory & Gudang', enLabel: 'Inventory & Warehouse System' },
    { id: 'web-system-hris', idLabel: 'Sistem HRIS & Manajemen Karyawan', enLabel: 'HRIS & Employee Management' },
    { id: 'web-system-finance', idLabel: 'Sistem Keuangan, Invoice & Arus Kas', enLabel: 'Finance, Invoicing & Cashflow' },
    { id: 'web-system-erp', idLabel: 'Integrated Mini-ERP Suite', enLabel: 'Integrated Mini-ERP Suite' },
    { id: 'web-custom', idLabel: 'Custom Website', enLabel: 'Custom Website' },
  ],
  'mobile-apps': [
    { id: 'mobile-catalog-whatsapp', idLabel: 'Aplikasi Katalog & Order (Alur WhatsApp)', enLabel: 'Catalog & Order App (WhatsApp Flow)' },
    { id: 'mobile-loyalty-member', idLabel: 'Aplikasi Loyalty & Member Digital', enLabel: 'Loyalty & Digital Member App' },
    { id: 'mobile-booking-appointment', idLabel: 'Aplikasi Booking & Antrean', enLabel: 'Booking & Queue App' },
    { id: 'mobile-commerce-checkout', idLabel: 'Aplikasi Mobile Commerce Lengkap', enLabel: 'Full Mobile Commerce App' },
    { id: 'mobile-field-ops-hris', idLabel: 'Aplikasi Operasional Lapangan & Absensi', enLabel: 'Field Operations & Attendance App' },
    { id: 'mobile-marketplace-tracking', idLabel: 'Marketplace Multi-Role & Live Tracking', enLabel: 'Multi-Role Marketplace & Tracking Suite' },
  ],
}

export default function Services() {
  const { t, i18n } = useTranslation()
  const isId = i18n.language?.startsWith('id')
  const sectionRef = useRef(null)

  // Cinematic GSAP ScrollTrigger animations synced with Lenis
  useGsap((scope) => {
    const cards = gsap.utils.toArray('[data-service-card]', scope)

    cards.forEach((card) => {
      gsap.from(card, {
        y: 64,
        scale: 0.96,
        opacity: 0,
        duration: 1.05,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 86%',
          once: true,
        },
      })

      const stage = card.querySelector('[data-service-stage]')
      if (stage) {
        gsap.fromTo(
          stage,
          { yPercent: -3.5 },
          {
            yPercent: 3.5,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.15,
            },
          },
        )
      }

      const items = card.querySelectorAll('[data-service-item]')
      if (items.length) {
        gsap.from(items, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.055,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 76%',
            once: true,
          },
        })
      }
    })
  }, sectionRef)

  const handleOpenServicePage = (hashTarget, skipScrollTop = false) => {
    window.location.hash = `#${hashTarget}`
    if (!skipScrollTop) {
      window.scrollTo(0, 0)
    }
  }

  return (
    <section
      id="home-services"
      ref={sectionRef}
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

      {/* Section Header */}
      <Container className="relative z-10">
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
      </Container>

      {/* Widescreen Alternating Bento Showcase (breaks out wider than navbar max-w-7xl) */}
      <div className="relative z-10 mx-auto mt-14 w-full max-w-[96rem] px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="flex flex-col gap-8 lg:gap-12">
          {services.map((service, index) => {
            const Icon = service.icon
            const title = isId ? service.titleId : service.title
            const tagline = isId ? service.taglineId : service.tagline
            const summary = isId ? service.textId : service.text
            const isWeb = service.id === 'web-development'
            const isReversed = index % 2 === 1
            const buildItems = SERVICE_BUILD_LISTS[service.id] || []
            const detailCta = isWeb
              ? t('services.exploreWeb', isId ? 'Detail Katalog Web' : 'Web Catalog Details')
              : t('services.exploreMobile', isId ? 'Detail Katalog Mobile' : 'Mobile Catalog Details')

            return (
              <article
                key={service.id}
                id={`home-${service.anchor}`}
                data-service-card
                className="group relative grid items-center overflow-hidden rounded-[2.5rem] border border-forest/10 bg-white shadow-xl shadow-forest/[0.03] transition-all duration-500 hover:border-forest/20 hover:shadow-2xl hover:shadow-forest/[0.08] lg:grid-cols-12"
              >
                {/* Soft ambient glow */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute -top-28 size-96 rounded-full bg-lime-100/40 blur-3xl transition-transform duration-700 group-hover:scale-125 group-hover:bg-lime-200/40',
                    isReversed ? '-left-28' : '-right-28',
                  )}
                />

                {/* Device Showcase Column */}
                <div
                  className={cn(
                    'relative z-10 flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10 xl:p-12',
                    isReversed ? 'lg:order-2' : 'lg:order-1',
                  )}
                >
                  {/* Icon & Title */}
                  <div className="flex items-start gap-4">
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

                  {/* Interactive Swipper Viewport (Parallax Scrubbed) */}
                  {isWeb ? (
                    <div className="relative mt-6 flex h-[300px] sm:h-[350px] lg:h-[390px] w-full items-center justify-center overflow-hidden rounded-3xl border border-forest/10 bg-gradient-to-b from-paper via-white to-forest/[0.04] px-3 sm:px-6 transition-all duration-500 group-hover:border-forest/20">
                      <div className="pointer-events-none absolute inset-x-12 bottom-2 h-28 bg-emerald-200/30 blur-3xl" />
                      <div data-service-stage className="relative z-10 w-full">
                        <MacbookSwipper />
                      </div>
                    </div>
                  ) : (
                    <div className="relative mt-6 flex h-[300px] sm:h-[350px] lg:h-[390px] w-full items-end justify-center overflow-hidden rounded-3xl border border-forest/10 bg-gradient-to-b from-paper via-white to-forest/[0.04] px-2 pt-0 pb-0 transition-all duration-500 group-hover:border-forest/20">
                      <div className="pointer-events-none absolute inset-x-12 bottom-2 h-28 bg-emerald-200/30 blur-3xl" />
                      <div data-service-stage className="relative z-10 w-full">
                        <IphoneSwipper compact />
                      </div>
                    </div>
                  )}
                </div>

                {/* Editorial Info & Deliverables Column (No center divider line, no redundant badge) */}
                <div
                  className={cn(
                    'relative z-10 flex h-full flex-col justify-between p-6 pt-2 sm:p-8 sm:pt-2 lg:col-span-6 lg:p-10 xl:p-12',
                    isReversed ? 'lg:order-1 lg:pr-6 xl:pr-8' : 'lg:order-2 lg:pl-6 xl:pl-8',
                  )}
                >
                  <div>
                    <h4 className="font-user-heading text-2xl sm:text-3xl lg:text-[2rem] font-bold tracking-tight text-forest">
                      {isId ? 'Yang Bisa Kami Bangun' : 'What We Can Build'}
                    </h4>
                    {!isWeb && (
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-forest/70">
                        {summary}
                      </p>
                    )}

                    {/* Clickable Deliverables Grid -> direct to package detail & mockup */}
                    {buildItems.length > 0 && (
                      <ul
                        className={cn(
                          'grid grid-cols-1 sm:grid-cols-2',
                          isWeb
                            ? 'mt-5 gap-2.5'
                            : 'mt-7 gap-3 sm:gap-3.5',
                        )}
                      >
                        {buildItems.map((item) => {
                          const label = isId ? item.idLabel : item.enLabel
                          const targetHash = `${service.anchor}?solution=${item.id}`
                          return (
                            <li key={item.id} data-service-item>
                              <a
                                href={`#${targetHash}`}
                                onClick={(e) => {
                                  e.preventDefault()
                                  handleOpenServicePage(targetHash, true)
                                }}
                                className={cn(
                                  'group/item flex h-full w-full items-center justify-between gap-2 rounded-2xl border border-forest/[0.08] bg-paper/75 font-medium leading-snug text-forest/85 transition-[background-color,border-color,color,box-shadow] duration-200 hover:border-forest/25 hover:bg-white hover:text-forest hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/35',
                                  isWeb
                                    ? 'px-3.5 py-2.5 text-[13px]'
                                    : 'items-start px-4 py-3.5 text-sm',
                                )}
                              >
                                <span
                                  className={cn(
                                    'flex min-w-0 gap-2.5',
                                    isWeb ? 'items-center' : 'items-start gap-3',
                                  )}
                                >
                                  <span
                                    className={cn(
                                      'flex size-5 shrink-0 items-center justify-center rounded-full bg-lime-400/45 text-forest transition-colors group-hover/item:bg-lime-400',
                                      !isWeb && 'mt-0.5',
                                    )}
                                  >
                                    <Check className="size-3 stroke-[3]" aria-hidden="true" />
                                  </span>
                                  <span>{label}</span>
                                </span>
                                <ArrowUpRight
                                  className="size-3.5 shrink-0 text-forest/30 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:text-forest"
                                  aria-hidden="true"
                                />
                              </a>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>

                  {/* Action CTA */}
                  <div className="mt-8 flex justify-end pt-2">
                    <a
                      href={`#${service.anchor}`}
                      onClick={(e) => {
                        e.preventDefault()
                        handleOpenServicePage(service.anchor)
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:bg-forest-soft hover:scale-[1.02]"
                    >
                      <span>{detailCta}</span>
                      <ArrowUpRight className="size-4 text-lime-400" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
