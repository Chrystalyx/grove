import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PackageCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container, PillButton, RemoteImage } from '@/components/user/shared';
import { SERVICE_PILLARS } from './serviceData';
import {
  navigateToContact,
  pickLocale,
  resolveSolutionFromHash,
} from './serviceHelpers';

export default function ServiceCatalog({
  pillar: propPillar,
  activePillar = 'web',
  onNavigateContact,
  onNavigateEstimate,
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id';
  const pillar = propPillar || SERVICE_PILLARS[activePillar] || SERVICE_PILLARS.web;

  const solutions = pillar.solutions;
  const [selectedId, setSelectedId] = useState(() =>
    resolveSolutionFromHash(solutions)
  );

  useEffect(() => {
    const onHashChange = () => {
      const requested = resolveSolutionFromHash(solutions);
      if (requested) {
        setSelectedId(requested);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [solutions]);

  const activeSolution =
    solutions.find((s) => s.id === selectedId) || solutions[0];

  const otherPillarRoute =
    pillar.id === 'web' ? '#service-mobile' : '#service-web';
  const otherPillarLabel =
    pillar.id === 'web'
      ? t('servicePage.switchToMobile')
      : t('servicePage.switchToWeb');

  const handleConsultPackage = (e) => {
    const pkgName = pickLocale(activeSolution.name, lang);
    if (onNavigateContact) {
      e.preventDefault();
      try {
        sessionStorage.setItem('grove_selected_service', pkgName);
      } catch {
        // ignore storage errors
      }
      onNavigateContact();
      return;
    }
    navigateToContact(e, pkgName);
  };

  const handleEstimatePackage = (e) => {
    if (onNavigateEstimate) {
      e.preventDefault();
      onNavigateEstimate();
    }
  };

  return (
    <section
      id="service-catalog"
      className="relative scroll-mt-28 py-16 sm:py-24"
    >
      <Container className="max-w-[1480px] px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-forest/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="text-xs font-bold tracking-[0.16em] text-forest/70 uppercase">
              {t('servicePage.catalogEyebrow')} · {pickLocale(pillar.title, lang)}
            </span>
            <h2 className="mt-2.5 font-display text-3xl leading-[1.12] font-bold tracking-tight text-forest sm:text-4xl lg:text-5xl">
              {t('servicePage.catalogTitle')}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink/75 sm:text-lg">
              {t('servicePage.catalogSubtitle')}
            </p>
          </div>

          <a
            href={otherPillarRoute}
            className="inline-flex items-center gap-2 self-start rounded-full border border-forest/20 bg-paper px-5 py-3 text-sm font-semibold text-forest transition-colors duration-200 hover:border-forest hover:bg-forest hover:text-white lg:self-auto"
          >
            <span>{otherPillarLabel}</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* 4 Visual Product Selector Cards across the full width */}
        <div
          role="tablist"
          aria-label={pickLocale(pillar.title, lang)}
          className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {solutions.map((solution, idx) => {
            const isSelected = solution.id === activeSolution.id;
            return (
              <button
                key={solution.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(solution.id)}
                className={
                  isSelected
                    ? 'group flex flex-col overflow-hidden rounded-2xl border-2 border-forest bg-forest text-left text-white shadow-lg shadow-forest/15 transition-colors duration-200'
                    : 'group flex flex-col overflow-hidden rounded-2xl border border-forest/12 bg-paper text-left text-ink transition-colors duration-200 hover:border-forest/35 hover:bg-eggwhite'
                }
              >
                {/* Thumbnail Preview */}
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <RemoteImage
                    src={solution.image}
                    alt={pickLocale(solution.name, lang)}
                    width={500}
                    height={281}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span
                    className={
                      isSelected
                        ? 'absolute top-3 left-3 rounded-full bg-lime-400 px-3 py-1 text-xs font-bold text-forest tabular-nums'
                        : 'absolute top-3 left-3 rounded-full bg-forest/85 px-3 py-1 text-xs font-bold text-white tabular-nums backdrop-blur-sm'
                    }
                  >
                    0{idx + 1} · {solution.code}
                  </span>
                </div>

                {/* Card Title & Timeline */}
                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <p
                      className={
                        isSelected
                          ? 'font-display text-lg leading-snug font-bold text-white'
                          : 'font-display text-lg leading-snug font-bold text-forest'
                      }
                    >
                      {pickLocale(solution.name, lang)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-current/10 pt-3 text-xs font-semibold tabular-nums">
                    <span className={isSelected ? 'text-lime-300' : 'text-ink/65'}>
                      {pickLocale(solution.timeline, lang)}
                    </span>
                    <span className={isSelected ? 'text-white' : 'text-forest'}>
                      {isSelected
                        ? lang === 'id'
                          ? 'Sedang Dibuka'
                          : 'Viewing Now'
                        : lang === 'id'
                          ? 'Klik Detail →'
                          : 'View Details →'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Solution Expanded Showcase (Wide 12-Column Visual + Plain Language Detail) */}
        <div className="overflow-hidden rounded-[2rem] border border-forest/15 bg-eggwhite p-6 shadow-xl shadow-forest/5 sm:p-8 lg:p-12">
          {/* Top Showcase Grid: Left Visual Gallery (5 cols) + Right Plain Overview (7 cols) */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left: Visual Product Preview Photos */}
            <div className="space-y-4 lg:col-span-5">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-forest/10">
                <RemoteImage
                  src={activeSolution.image}
                  alt={pickLocale(activeSolution.name, lang)}
                  width={900}
                  height={619}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/80 via-transparent to-transparent" />
                <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-lime-400 px-3.5 py-1 text-xs font-bold text-forest">
                    {pickLocale(activeSolution.startingTier, lang)}
                  </span>
                  <span className="rounded-full bg-forest/90 px-3.5 py-1 text-xs font-semibold text-white tabular-nums">
                    {pickLocale(activeSolution.timeline, lang)}
                  </span>
                </div>
              </div>

              {/* Secondary Visual Context Card */}
              <div className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-forest/10 bg-paper p-4 sm:grid-cols-12">
                <div className="overflow-hidden rounded-xl sm:col-span-5">
                  <RemoteImage
                    src={activeSolution.secondaryImage}
                    alt={pickLocale(activeSolution.tagline, lang)}
                    width={400}
                    height={270}
                    className="aspect-[16/11] w-full object-cover"
                  />
                </div>
                <div className="sm:col-span-7">
                  <p className="text-xs font-bold tracking-wider text-forest/70 uppercase">
                    {lang === 'id' ? 'Cara Kerja Singkat' : 'How It Works in Practice'}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/85 sm:text-base">
                    {pickLocale(activeSolution.outcomeSummary, lang)}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Plain-Language Summary, Who It's For & 4 Key Highlights */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-1 text-xs font-bold tracking-wider text-lime-300 uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  {activeSolution.code}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-paper px-3.5 py-1 text-xs font-semibold text-forest tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-forest/70" />
                  {t('servicePage.timelineLabel')}: {pickLocale(activeSolution.timeline, lang)}
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl leading-tight font-bold text-forest sm:text-3xl lg:text-4xl">
                {pickLocale(activeSolution.name, lang)}
              </h3>

              <p className="mt-3 text-lg leading-relaxed text-ink/80 sm:text-xl">
                {pickLocale(activeSolution.tagline, lang)}
              </p>

              {/* Ideal For Banner */}
              <div className="mt-6 flex items-start gap-3.5 rounded-2xl border border-forest/12 bg-paper p-4 sm:p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest text-lime-300">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wider text-forest/70 uppercase">
                    {t('servicePage.bestForLabel')}
                  </p>
                  <p className="mt-1 text-base leading-relaxed font-medium text-forest">
                    {pickLocale(activeSolution.bestFor, lang)}
                  </p>
                </div>
              </div>

              {/* 4 Scannable Business Features in Large Readable Text */}
              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activeSolution.highlights.map((feat, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-forest/10 bg-paper/70 p-5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime-400 text-xs font-bold text-forest tabular-nums">
                        {idx + 1}
                      </span>
                      <h4 className="font-display text-lg font-bold text-forest">
                        {pickLocale(feat.title, lang)}
                      </h4>
                    </div>
                    <p className="mt-2 text-base leading-relaxed text-ink/80">
                      {pickLocale(feat.desc, lang)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Bar: Deliverables + Direct Action Buttons */}
          <div className="mt-10 flex flex-col justify-between gap-6 rounded-2xl border border-forest/15 bg-paper p-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-forest uppercase">
                <PackageCheck className="h-4 w-4 text-emerald-700" />
                <span>{t('servicePage.deliverablesLabel')}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {activeSolution.deliverables.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 rounded-xl border border-forest/12 bg-eggwhite px-4 py-2 text-sm font-medium text-forest sm:text-base"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    {pickLocale(item, lang)}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3.5">
              <PillButton href="#contact" onClick={handleConsultPackage}>
                {t('servicePage.consultPackageCta')}
              </PillButton>
              <a
                href="#estimate"
                onClick={handleEstimatePackage}
                className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-eggwhite px-5 py-3.5 text-base font-semibold text-forest transition-colors duration-200 hover:border-forest hover:bg-forest hover:text-white"
              >
                <span>{t('servicePage.estimatePackageCta')}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
