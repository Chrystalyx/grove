import { ArrowUpRight, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { services } from '@/components/user/landingData'
import { Container, DotPattern, PillButton, SectionHeading } from '@/components/user/shared'
import { MacbookPro } from '@/components/ui/MacbookProUI/MacbookProProps'
import { Iphone16Pro } from '@/components/ui/IphoneUI/Iphone16ProProps'

const SERVICE_BUILD_LISTS = {
  'web-development': {
    id: [
      'Landing page statis',
      'Landing page + CMS',
      'Company profile statis (2–5 halaman)',
      'Company profile + CMS (2–5 halaman)',
      'Website korporat statis (6–10 halaman)',
      'Website korporat + CMS (6–10 halaman)',
    ],
    en: [
      'Static landing page',
      'Landing page + CMS',
      'Static company profile (2–5 pages)',
      'Company profile + CMS (2–5 pages)',
      'Static corporate website (6–10 pages)',
      'Corporate website + CMS (6–10 pages)',
    ],
  },
  'mobile-apps': {
    id: [
      'Aplikasi pemesanan & reservasi (Android & iOS)',
      'Aplikasi toko online & katalog produk',
      'Aplikasi membership & poin loyalitas',
      'Aplikasi operasional tim lapangan & absensi',
      'Aplikasi pantauan bisnis & laporan pemilik',
      'Aplikasi layanan pelanggan & notifikasi real-time',
    ],
    en: [
      'Booking & reservation apps (Android & iOS)',
      'Mobile store & product catalog apps',
      'Membership & loyalty rewards apps',
      'Field team operations & attendance apps',
      'Business monitoring & owner report apps',
      'Customer service & real-time notification apps',
    ],
  },
}

export default function Services() {
  const { t, i18n } = useTranslation()
  const isId = i18n.language?.startsWith('id')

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
            const buildItems =
              SERVICE_BUILD_LISTS[service.id]?.[isId ? 'id' : 'en'] || []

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

                  {/* Clickable Studio Viewport Mockup Container */}
                  <a
                    href={`#${service.anchor}`}
                    onClick={(e) => {
                      e.preventDefault()
                      handleOpenServicePage(service.anchor)
                    }}
                    aria-label={title}
                    className="relative mt-7 flex h-[280px] sm:h-[330px] md:h-[360px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-forest/10 bg-gradient-to-b from-paper via-white to-forest/[0.04] p-4 sm:p-6 transition-all duration-500 group-hover:border-forest/20 group-hover:shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
                  >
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
                  </a>

                  {/* Deliverable / What We Can Build List */}
                  {buildItems.length > 0 && (
                    <div className="mt-6 border-t border-forest/10 pt-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-forest/50">
                        {isId ? 'Yang Bisa Kami Bangun' : 'What We Can Build'}
                      </p>
                      <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2">
                        {buildItems.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs sm:text-[13px] leading-snug text-forest/80"
                          >
                            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-lime-400/35 text-forest">
                              <Check className="size-2.5 stroke-[3]" aria-hidden="true" />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
