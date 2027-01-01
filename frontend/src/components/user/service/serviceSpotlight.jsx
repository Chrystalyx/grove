import { useTranslation } from 'react-i18next'
import { SafariMockup } from '@/components/ui/SafariMockup'
import { IphoneSwipper } from '@/components/ui/IphoneSwipper'
import { SERVICE_MOCKUP_CONFIG, SERVICE_PILLARS } from './serviceData'
import { pickLocale } from './serviceHelpers'

export default function ServiceSpotlight({ pillar: propPillar, activePillar = 'web' }) {
  const { i18n } = useTranslation()
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id'
  const pillar = propPillar || SERVICE_PILLARS[activePillar] || SERVICE_PILLARS.web
  const isWeb = pillar.id === 'web'

  return (
    <section
      id={`spotlight-${pillar.id}`}
      className="relative scroll-mt-28 py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[92rem] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Mockup Stage (Web: SafariMockup | Mobile: IphoneMockup) */}
          <div data-srv-reveal className="lg:col-span-7">
            {isWeb ? (
              <div className="relative mx-auto w-full py-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-10 -z-10 rounded-full bg-emerald-100/40 blur-3xl"
                />
                {/* Desktop Browser Mockup (SafariMockup) */}
                <div data-srv-parallax="3" className="w-full">
                  <SafariMockup
                    image={SERVICE_MOCKUP_CONFIG.web.spotlightSafari}
                    url={SERVICE_MOCKUP_CONFIG.web.spotlightSafariUrl}
                    alt={pickLocale(pillar.subtitle, lang)}
                    className="shadow-xl shadow-forest/[0.08]"
                  />
                </div>
              </div>
            ) : (
              <div className="relative flex min-h-[340px] items-end justify-center overflow-hidden rounded-[2.25rem] bg-linear-to-b from-paper/90 via-white to-paper/50 px-3 pt-8 pb-0 ring-1 ring-forest/10 sm:min-h-[430px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-12 rounded-full bg-lime-100/45 blur-3xl"
                />
                <div data-srv-parallax="3.5" className="relative z-10 w-full">
                  <IphoneSwipper
                    images={SERVICE_MOCKUP_CONFIG.mobile.spotlightCarousel}
                    compact
                    className="h-[320px] sm:h-[380px] md:h-[410px] pt-6"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Concise Editorial Value Points (Zero Photos, Zero Badges) */}
          <div data-srv-reveal data-delay="0.08" className="lg:col-span-5">
            <h2 className="font-user-heading text-2xl font-bold leading-[1.15] tracking-tight text-forest sm:text-3xl lg:text-4xl">
              {pickLocale(pillar.subtitle, lang)}
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-forest/70 sm:text-base">
              {pickLocale(pillar.plainSummary, lang)}
            </p>

            <div
              data-srv-stagger
              className="mt-8 divide-y divide-forest/10 border-t border-forest/10"
            >
              {pillar.visualHighlights.map((item, idx) => (
                <div key={idx} data-srv-item className="py-5">
                  <div className="flex items-baseline gap-3.5">
                    <span className="text-xs font-semibold text-forest/40 tabular-nums">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="font-user-heading text-lg font-bold text-forest sm:text-xl">
                        {pickLocale(item.title, lang)}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-forest/65">
                        {pickLocale(item.description, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
