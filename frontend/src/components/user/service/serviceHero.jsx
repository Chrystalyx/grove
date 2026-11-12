import {
  ArrowUpRight,
  ChevronRight,
  Globe,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container, PillButton, RemoteImage } from '@/components/user/shared';
import { HERO_SHOWCASE, SERVICE_PILLARS } from './serviceData';
import { navigateToContact, pickLocale } from './serviceHelpers';

const PILLAR_SWITCH_ITEMS = [
  { id: 'overview', route: '#services', icon: Sparkles, label: { id: 'Semua Layanan', en: 'All Services' } },
  { id: 'web', route: '#service-web', icon: Globe, label: { id: 'Website & Sistem Kantor', en: 'Websites & Office Systems' } },
  { id: 'mobile', route: '#service-mobile', icon: Smartphone, label: { id: 'Aplikasi HP (Android & iOS)', en: 'Mobile Apps (Android & iOS)' } },
];

export default function ServiceHero({
  mode = 'overview',
  activePillar,
  onNavigateContact,
  onNavigateEstimate,
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id';

  const resolvedMode =
    mode === 'detail' && activePillar ? activePillar : mode;
  const isOverview = resolvedMode === 'overview';
  const currentPillar = !isOverview ? SERVICE_PILLARS[resolvedMode] : null;
  const showcase = HERO_SHOWCASE[resolvedMode] || HERO_SHOWCASE.overview;

  const heroTitle =
    resolvedMode === 'web'
      ? t('servicePage.webHeroTitle')
      : resolvedMode === 'mobile'
        ? t('servicePage.mobileHeroTitle')
        : t('servicePage.heroTitle');

  const heroSubtitle =
    resolvedMode === 'web'
      ? t('servicePage.webHeroSubtitle')
      : resolvedMode === 'mobile'
        ? t('servicePage.mobileHeroSubtitle')
        : t('servicePage.heroSubtitle');

  const handleContact = (e) => {
    if (onNavigateContact) {
      e.preventDefault();
      onNavigateContact();
      return;
    }
    navigateToContact(e);
  };

  const handleEstimate = (e) => {
    if (onNavigateEstimate) {
      e.preventDefault();
      onNavigateEstimate();
    }
  };

  return (
    <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
      <Container className="max-w-[1480px] px-5 sm:px-8 lg:px-12">
        {/* Top bar: Breadcrumb + Page Switcher Pills */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-forest/10 pb-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink/60"
          >
            <a href="#home" className="transition-colors hover:text-forest">
              {t('servicePage.breadcrumbHome')}
            </a>
            <ChevronRight className="h-4 w-4 text-ink/35" />
            {isOverview ? (
              <span className="font-semibold text-forest">
                {t('servicePage.breadcrumbServices')}
              </span>
            ) : (
              <>
                <a href="#services" className="transition-colors hover:text-forest">
                  {t('servicePage.breadcrumbServices')}
                </a>
                <ChevronRight className="h-4 w-4 text-ink/35" />
                <span className="font-semibold text-forest">
                  {pickLocale(currentPillar.title, lang)}
                </span>
              </>
            )}
          </nav>

          {/* Dedicated Page Navigation Pills */}
          <div className="flex flex-wrap items-center gap-2 rounded-full border border-forest/10 bg-paper p-1.5">
            {PILLAR_SWITCH_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = resolvedMode === item.id;
              return (
                <a
                  key={item.id}
                  href={item.route}
                  className={
                    isActive
                      ? 'inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200'
                      : 'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-ink/75 transition-colors duration-200 hover:bg-forest/5 hover:text-forest'
                  }
                >
                  <Icon className={isActive ? 'h-4 w-4 text-lime-300' : 'h-4 w-4 text-forest/60'} />
                  <span>{pickLocale(item.label, lang)}</span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Wide 12-column editorial layout: Left messaging (7 cols), Right visual showcase (5 cols) */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Clear, high-readability commercial copy */}
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-forest/15 bg-lime-300/25 px-4 py-1.5">
              <span className="h-2 w-2 rounded-full bg-forest" />
              <span className="text-xs font-bold tracking-[0.14em] text-forest uppercase">
                {currentPillar
                  ? pickLocale(currentPillar.badge, lang)
                  : t('servicePage.eyebrow')}
              </span>
            </div>

            <h1 className="font-display text-3xl leading-[1.12] font-bold tracking-tight text-forest sm:text-5xl lg:text-[3.35rem]">
              {heroTitle}
            </h1>

            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink/80 sm:text-xl">
              {heroSubtitle}
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <PillButton href="#contact" onClick={handleContact}>
                {t('servicePage.ctaConsult')}
              </PillButton>
              <a
                href="#estimate"
                onClick={handleEstimate}
                className="inline-flex items-center gap-2.5 rounded-full border border-forest/20 bg-eggwhite px-6 py-3.5 text-base font-semibold text-forest transition-colors duration-200 hover:border-forest hover:bg-paper"
              >
                {t('servicePage.ctaEstimate')}
                <ArrowUpRight className="h-4 w-4 text-forest/70" />
              </a>
            </div>

            {/* Plain-language commercial reassurance strip */}
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-forest/10 bg-paper p-4">
                <p className="text-xs font-bold tracking-wider text-ink/55 uppercase">
                  {t('servicePage.paymentSplitLabel')}
                </p>
                <p className="mt-1.5 font-display text-lg font-bold text-forest tabular-nums">
                  {t('servicePage.paymentSplitValue')}
                </p>
              </div>

              <div className="rounded-2xl border border-forest/10 bg-paper p-4">
                <p className="text-xs font-bold tracking-wider text-ink/55 uppercase">
                  {t('servicePage.ownershipLabel')}
                </p>
                <p className="mt-1.5 font-display text-lg font-bold text-forest">
                  {t('servicePage.ownershipValue')}
                </p>
              </div>

              <div className="rounded-2xl border border-forest/10 bg-paper p-4">
                <p className="text-xs font-bold tracking-wider text-ink/55 uppercase">
                  {currentPillar
                    ? t('servicePage.timelineLabel')
                    : t('servicePage.overviewBadgeLabel')}
                </p>
                <p className="mt-1.5 flex items-center gap-1.5 font-display text-lg font-bold text-forest tabular-nums">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
                  <span>
                    {currentPillar
                      ? resolvedMode === 'web'
                        ? lang === 'id'
                          ? '3 – 8 Minggu'
                          : '3 – 8 Weeks'
                        : lang === 'id'
                          ? '5 – 10 Minggu'
                          : '5 – 10 Weeks'
                      : t('servicePage.overviewBadgeValue')}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Open-Source Photo Showcase filling the right side */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-forest/15 bg-forest p-3 shadow-xl shadow-forest/10 sm:p-4">
              {/* Primary Showcase Photo */}
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl">
                <RemoteImage
                  src={showcase.mainImage}
                  alt={heroTitle}
                  priority
                  width={1200}
                  height={825}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/80 via-forest/15 to-transparent" />

                {/* Floating Stat Badges inside photo */}
                <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-end justify-between gap-3 sm:right-4 sm:bottom-4 sm:left-4">
                  {showcase.stats.map((stat, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/15 bg-forest/90 px-4 py-2.5 text-white backdrop-blur-md"
                    >
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-xl font-bold text-lime-300 tabular-nums sm:text-2xl">
                          {stat.value}
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {pickLocale(stat.unit, lang)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-white/80">
                        {pickLocale(stat.label, lang)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Visual Strip with Secondary Photo + Plain Explanation */}
              <div className="mt-3 grid grid-cols-1 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 sm:grid-cols-12">
                <div className="overflow-hidden rounded-xl sm:col-span-4">
                  <RemoteImage
                    src={showcase.secondaryImage}
                    alt={pickLocale(showcase.caption, lang)}
                    width={450}
                    height={300}
                    className="aspect-[16/10] h-full w-full object-cover"
                  />
                </div>
                <div className="sm:col-span-8">
                  <p className="text-sm leading-relaxed font-medium text-white/90 sm:text-base">
                    {pickLocale(showcase.caption, lang)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
