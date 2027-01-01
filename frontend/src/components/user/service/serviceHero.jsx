import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { DotPattern, PillButton } from '@/components/user/shared'
import { StudioDisplay } from '@/components/ui/MacMockup'
import { MacbookPro } from '@/components/ui/MacbookProUI'
import { Iphone16Pro } from '@/components/ui/IphoneUI'
import { IphoneSwipper } from '@/components/ui/IphoneSwipper'
import { SERVICE_MOCKUP_CONFIG } from './serviceData'
import { navigateToContact, pickLocale } from './serviceHelpers'

const PILLAR_SWITCH_ITEMS = [
  { id: 'overview', route: '#services', label: { id: 'Semua Layanan', en: 'All Services' } },
  { id: 'web', route: '#service-web', label: { id: 'Web Development', en: 'Web Development' } },
  { id: 'mobile', route: '#service-mobile', label: { id: 'Mobile Apps', en: 'Mobile Apps' } },
]

export default function ServiceHero({
  mode = 'overview',
  activePillar,
  onNavigateContact,
  onNavigateEstimate,
}) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id'

  const resolvedMode = mode === 'detail' && activePillar ? activePillar : mode

  const heroTitle =
    resolvedMode === 'web'
      ? t('servicePage.webHeroTitle')
      : resolvedMode === 'mobile'
        ? t('servicePage.mobileHeroTitle')
        : t('servicePage.heroTitle')

  const heroSubtitle =
    resolvedMode === 'web'
      ? t('servicePage.webHeroSubtitle')
      : resolvedMode === 'mobile'
        ? t('servicePage.mobileHeroSubtitle')
        : t('servicePage.heroSubtitle')

  const handleContact = (e) => {
    if (onNavigateContact) {
      e.preventDefault()
      onNavigateContact()
      return
    }
    navigateToContact(e)
  }

  const handleEstimate = (e) => {
    if (onNavigateEstimate) {
      e.preventDefault()
      onNavigateEstimate()
    }
  }

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28">
      {/* Seamless Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-20 right-0 size-128 rounded-full bg-lime-100/35 blur-[130px]" />
        <div className="absolute bottom-0 -left-24 size-112 rounded-full bg-emerald-100/30 blur-[130px]" />
        <DotPattern
          color="rgba(15,47,36,0.05)"
          size={28}
          className="mask-[radial-gradient(ellipse_70%_55%_at_65%_40%,black_20%,transparent_75%)]"
        />
      </div>

      <div className="mx-auto w-full max-w-[92rem] px-5 sm:px-8 lg:px-12">
        {/* Minimalist Seamless Route Navigation Tabs (Zero Badges) */}
        <nav
          aria-label="Service categories"
          className="mb-12 flex flex-wrap items-center gap-6 border-b border-forest/10 sm:gap-8"
        >
          {PILLAR_SWITCH_ITEMS.map((item) => {
            const isActive = resolvedMode === item.id
            return (
              <a
                key={item.id}
                href={item.route}
                className={cn(
                  'relative pb-4 text-sm font-semibold tracking-tight transition-colors sm:text-base',
                  isActive
                    ? 'text-forest'
                    : 'text-forest/45 hover:text-forest/80',
                )}
              >
                <span>{pickLocale(item.label, lang)}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-forest"
                  />
                )}
              </a>
            )
          })}
        </nav>

        {/* Widescreen Editorial Hero Grid */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Clean Typography & Direct Actions */}
          <div data-srv-reveal className="lg:col-span-6">
            <h1 className="font-user-heading text-3xl font-bold leading-[1.1] tracking-tight text-forest sm:text-5xl lg:text-[3.4rem]">
              {heroTitle}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-forest/70 sm:text-lg">
              {heroSubtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <PillButton href="#contact" onClick={handleContact}>
                {t('servicePage.ctaConsult')}
              </PillButton>
              <a
                href="#estimate"
                onClick={handleEstimate}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-forest/15 bg-white/80 px-6 text-sm font-semibold text-forest backdrop-blur-xs transition-colors hover:border-forest/35 hover:bg-paper sm:text-base"
              >
                <span>{t('servicePage.ctaEstimate')}</span>
                <ArrowUpRight className="size-4 text-forest/65" />
              </a>
            </div>
          </div>

          {/* Right Column: Purpose-Mapped Device Mockup Stage */}
          <div data-srv-reveal data-delay="0.1" className="lg:col-span-6">
            {resolvedMode === 'web' ? (
              /* Web Development Hero -> MacMockup (StudioDisplay) */
              <div className="relative flex items-center justify-center py-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 bottom-4 h-32 rounded-full bg-emerald-200/35 blur-3xl"
                />
                <div data-srv-parallax="4" className="relative z-10 flex w-full justify-center">
                  <StudioDisplay
                    size="lg"
                    src={SERVICE_MOCKUP_CONFIG.web.heroStudioDisplay}
                    alt={heroTitle}
                    className="w-full max-w-[600px]"
                  />
                </div>
              </div>
            ) : resolvedMode === 'mobile' ? (
              /* Mobile Apps Hero -> IphoneSwipper (3-Phone Stacked Carousel) */
              <div className="relative flex items-end justify-center overflow-hidden border-b border-forest/10 pt-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-12 bottom-0 h-36 rounded-full bg-lime-200/35 blur-3xl"
                />
                <div className="relative z-10 w-full">
                  <IphoneSwipper
                    images={SERVICE_MOCKUP_CONFIG.mobile.swipperSlides}
                    className="h-[440px] sm:h-[510px] md:h-[550px] pt-10"
                  />
                </div>
              </div>
            ) : (
              /* Overview Hero (#services) -> Dual Ecosystem (MacbookPro + Iphone16Pro) */
              <div className="relative mx-auto flex w-full max-w-[640px] items-center justify-center py-4 pb-8 sm:pb-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-8 -z-10 rounded-full bg-linear-to-tr from-emerald-100/45 via-lime-100/35 to-transparent blur-3xl"
                />
                <div data-srv-parallax="3.5" className="w-full pr-10 sm:pr-16">
                  <MacbookPro
                    src={SERVICE_MOCKUP_CONFIG.overview.heroMacbook}
                    width="100%"
                    height="auto"
                    viewBox="0 0 650 400"
                    className="h-auto w-full drop-shadow-[0_24px_45px_rgba(15,47,36,0.16)]"
                  />
                </div>
                <div
                  data-srv-parallax="7"
                  className="absolute right-0 -bottom-1 w-[115px] sm:right-2 sm:w-[148px] md:w-[162px]"
                >
                  <Iphone16Pro
                    src={SERVICE_MOCKUP_CONFIG.overview.heroIphone}
                    width="100%"
                    height="auto"
                    viewBox="0 0 200 400"
                    className="h-auto w-full drop-shadow-[0_22px_40px_rgba(15,47,36,0.26)]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
