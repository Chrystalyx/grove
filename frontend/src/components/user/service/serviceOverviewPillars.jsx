import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { StudioDisplay } from '@/components/ui/MacMockup'
import { IphoneSwipper } from '@/components/ui/IphoneSwipper'
import { SERVICE_MOCKUP_CONFIG, SERVICE_PILLARS } from './serviceData'
import { pickLocale } from './serviceHelpers'

const WEB_STARTING_PRICES = {
  'web-landing-static': { idr: 1500000, usd: 245 },
  'web-landing-cms': { idr: 3000000, usd: 190 },
  'web-profile-static': { idr: 3000000, usd: 190 },
  'web-profile-cms': { idr: 6000000, usd: 375 },
  'web-corporate-static': { idr: 5000000, usd: 315 },
  'web-corporate-cms': { idr: 10000000, usd: 625 },
  'web-ecommerce-catalog': { idr: 7000000, usd: 440 },
  'web-system-inventory': { idr: 12000000, usd: 750 },
  'web-system-hris': { idr: 15000000, usd: 950 },
  'web-system-finance': { idr: 15000000, usd: 950 },
  'web-system-erp': { idr: 35000000, usd: 2200 },
}

const MOBILE_STARTING_PRICES = {
  'mobile-catalog-whatsapp': { idr: 18000000, usd: 1125 },
  'mobile-loyalty-member': { idr: 28000000, usd: 1750 },
  'mobile-booking-appointment': { idr: 38000000, usd: 2375 },
  'mobile-commerce-checkout': { idr: 55000000, usd: 3438 },
  'mobile-field-ops-hris': { idr: 65000000, usd: 4063 },
  'mobile-marketplace-tracking': { idr: 120000000, usd: 7500 },
}

function formatStartFrom(priceObj, lang) {
  if (!priceObj) return null
  if (lang === 'en') {
    return `Start from $${Math.round(priceObj.usd).toLocaleString('en-US')}`
  }
  return `Mulai dari Rp ${Math.round(priceObj.idr).toLocaleString('id-ID')}`
}

export default function ServiceOverviewPillars() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id'
  const pillars = [SERVICE_PILLARS.web, SERVICE_PILLARS.mobile]

  return (
    <section className="relative py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[92rem] px-5 sm:px-8 lg:px-12">
        {/* Clean Minimal Section Header */}
        <div
          data-srv-reveal
          className="mb-16 flex flex-col justify-between gap-4 border-b border-forest/10 pb-8 lg:flex-row lg:items-end"
        >
          <h2 className="max-w-2xl font-user-heading text-3xl font-bold leading-[1.12] tracking-tight text-forest sm:text-4xl lg:text-[2.75rem]">
            {t('servicePage.overviewPillarsTitle')}
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-forest/65 sm:text-base">
            {t('servicePage.overviewPillarsSubtitle')}
          </p>
        </div>

        {/* Seamless Alternating Device Showcases (Web & Mobile) */}
        <div className="space-y-24 lg:space-y-32">
          {pillars.map((pillar, index) => {
            const isWeb = pillar.id === 'web'
            const isReversed = index % 2 === 1
            const ctaLabel = isWeb
              ? t('servicePage.exploreWebPage')
              : t('servicePage.exploreMobilePage')

            return (
              <article
                key={pillar.id}
                data-srv-reveal
                className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16"
              >
                {/* Interactive Device Stage */}
                <div
                  className={cn(
                    'lg:col-span-6',
                    isReversed ? 'lg:order-2' : 'lg:order-1',
                  )}
                >
                  {isWeb ? (
                    <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-[2.25rem] bg-linear-to-b from-paper/90 via-white to-paper/60 px-4 py-10 ring-1 ring-forest/10 sm:min-h-[460px] sm:px-6 lg:px-8">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-12 bottom-4 h-32 rounded-full bg-emerald-200/30 blur-3xl"
                      />
                      <div data-srv-parallax="4" className="relative z-10 flex w-full justify-center">
                        <StudioDisplay
                          size="xl"
                          src={SERVICE_MOCKUP_CONFIG.web.heroStudioDisplay}
                          alt="Web Development Showcase"
                          className="max-w-full"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex min-h-[340px] items-end justify-center overflow-hidden rounded-[2.25rem] bg-linear-to-b from-paper/90 via-white to-paper/60 px-3 pt-8 pb-0 ring-1 ring-forest/10 sm:min-h-[420px]">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-12 bottom-2 h-32 rounded-full bg-lime-200/35 blur-3xl"
                      />
                      <div className="relative z-10 w-full">
                        <IphoneSwipper
                          images={SERVICE_MOCKUP_CONFIG.mobile.swipperSlides}
                          compact
                          className="h-[310px] sm:h-[365px] md:h-[390px] pt-6"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Concise Editorial Copy + Scannable 6-Item Index */}
                <div
                  className={cn(
                    'lg:col-span-6',
                    isReversed ? 'lg:order-1' : 'lg:order-2',
                  )}
                >
                  <h3 className="font-user-heading text-3xl font-bold tracking-tight text-forest sm:text-4xl">
                    {pickLocale(pillar.title, lang)}
                  </h3>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-forest/70 sm:text-lg">
                    {pickLocale(pillar.plainSummary, lang)}
                  </p>

                  {/* Clean Hairline Solution List (Zero Photos, Zero Badges) */}
                  <div
                    data-srv-stagger
                    className="mt-8 divide-y divide-forest/10 border-y border-forest/10"
                  >
                    {pillar.solutions.map((solution, sIdx) => {
                      const priceMap = isWeb ? WEB_STARTING_PRICES : MOBILE_STARTING_PRICES
                      const startPriceLabel = formatStartFrom(priceMap[solution.id], lang)

                      return (
                        <a
                          key={solution.id}
                          href={`${pillar.route}?solution=${solution.id}`}
                          data-srv-item
                          className="group flex items-center justify-between gap-4 py-3.5 transition-colors hover:text-forest"
                        >
                          <div className="flex items-baseline gap-3.5">
                            <span className="text-xs font-semibold text-forest/40 tabular-nums">
                              {String(sIdx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-sm font-semibold text-forest/90 transition-transform duration-200 group-hover:translate-x-1 sm:text-base">
                              {pickLocale(solution.name, lang)}
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-3">
                            <span className="hidden whitespace-nowrap text-xs font-medium text-forest/55 tabular-nums sm:inline">
                              {startPriceLabel || pickLocale(solution.timeline, lang)}
                            </span>
                            <ArrowUpRight className="size-4 text-forest/40 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest" />
                          </div>
                        </a>
                      )
                    })}
                  </div>

                  <div className="mt-8">
                    <a
                      href={pillar.route}
                      className="inline-flex items-center gap-2.5 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-forest-soft hover:scale-[1.02]"
                    >
                      <span>{ctaLabel}</span>
                      <ArrowUpRight className="size-4 text-lime-400" />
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
