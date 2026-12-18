import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PackageCheck,
  RefreshCw,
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
  const detailRef = useRef(null);

  const solutions = pillar.solutions;
  const [tierFilter, setTierFilter] = useState('all');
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

  const filterTabs = useMemo(() => {
    if (pillar.id === 'web') {
      return [
        { value: 'all', label: lang === 'id' ? 'Semua Paket' : 'All Packages', count: solutions.length },
        { value: 'static', label: lang === 'id' ? 'Website Statis' : 'Static Websites', count: solutions.filter((s) => s.tierType === 'static').length },
        { value: 'cms', label: lang === 'id' ? 'Dengan CMS' : 'With CMS', count: solutions.filter((s) => s.tierType === 'cms').length },
      ];
    }
    return [
      { value: 'all', label: lang === 'id' ? 'Semua Aplikasi' : 'All Apps', count: solutions.length },
      { value: 'customer', label: lang === 'id' ? 'Untuk Pelanggan' : 'Customer-Facing', count: solutions.filter((s) => s.tierType === 'customer').length },
      { value: 'internal', label: lang === 'id' ? 'Internal & Manajemen' : 'Internal & Executive', count: solutions.filter((s) => s.tierType === 'internal').length },
    ];
  }, [pillar.id, lang, solutions]);

  const visibleSolutions = useMemo(() => {
    if (tierFilter === 'all') return solutions;
    return solutions.filter((s) => s.tierType === tierFilter);
  }, [solutions, tierFilter]);

  const activeSolution =
    visibleSolutions.find((s) => s.id === selectedId) ||
    solutions.find((s) => s.id === selectedId) ||
    visibleSolutions[0] ||
    solutions[0];

  const handleSelectSolution = (id) => {
    setSelectedId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const otherPillarRoute =
    pillar.id === 'web' ? '#service-mobile' : '#service-web';
  const otherPillarLabel =
    pillar.id === 'web'
      ? t('servicePage.switchToMobile')
      : t('servicePage.switchToWeb');

  const handleConsultPackage = (e, customSubject) => {
    const pkgName = customSubject || pickLocale(activeSolution.name, lang);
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
        <div className="mb-8 flex flex-col justify-between gap-6 border-b border-forest/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="text-xs font-bold tracking-[0.16em] text-forest/70 uppercase">
              {t('servicePage.catalogEyebrow')} · {pickLocale(pillar.title, lang)}
            </span>
            <h2 className="mt-2.5 font-display text-3xl leading-[1.12] font-bold tracking-tight text-forest sm:text-4xl lg:text-5xl">
              {pillar.id === 'web'
                ? lang === 'id'
                  ? '6 Pilihan Paket Website Sesuai Skala Bisnis Anda'
                  : '6 Website Packages Built for Your Stage of Growth'
                : lang === 'id'
                  ? '6 Solusi Aplikasi Mobile untuk Pelanggan & Operasional'
                  : '6 Mobile App Solutions for Customers & Operations'}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink/75 sm:text-lg">
              {pillar.id === 'web'
                ? lang === 'id'
                  ? 'Pilih paket statis yang super ringan atau versi + CMS yang bebas diedit sendiri. Klik salah satu kartu untuk melihat rincian fitur dan hasil yang Anda terima.'
                  : 'Choose a lean static build or a self-editable + CMS package. Click any card below to inspect features, timelines, and deliverables.'
                : lang === 'id'
                  ? 'Semua aplikasi dibangun untuk Android & iPhone dengan tampilan rapi dan dashboard admin web. Klik salah satu pilihan untuk melihat detail lengkapnya.'
                  : 'Every app ships for Android & iPhone with a clean interface and web admin dashboard. Select any option below to explore details.'}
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

        {/* Filter Bar */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const isActive = tierFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setTierFilter(tab.value);
                    const nextList =
                      tab.value === 'all'
                        ? solutions
                        : solutions.filter((s) => s.tierType === tab.value);
                    if (nextList.length > 0 && !nextList.some((s) => s.id === selectedId)) {
                      setSelectedId(nextList[0].id);
                    }
                  }}
                  className={
                    isActive
                      ? 'inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors sm:text-sm'
                      : 'inline-flex cursor-pointer items-center gap-2 rounded-full border border-forest/15 bg-paper px-4 py-2 text-xs font-semibold text-forest/75 transition-colors hover:border-forest/35 hover:text-forest sm:text-sm'
                  }
                >
                  <span>{tab.label}</span>
                  <span
                    className={
                      isActive
                        ? 'rounded-full bg-lime-400 px-2 py-0.5 text-[11px] font-bold text-forest tabular-nums'
                        : 'rounded-full bg-forest/8 px-2 py-0.5 text-[11px] font-bold text-forest/65 tabular-nums'
                    }
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-forest/60 sm:text-sm">
            {lang === 'id'
              ? 'Klik kartu untuk melihat detail paket di bawah'
              : 'Select a card to inspect full package details below'}
          </p>
        </div>

        {/* 6 Visual Product Selector Cards in Clean 3x2 Grid */}
        <div
          role="tablist"
          aria-label={pickLocale(pillar.title, lang)}
          className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleSolutions.map((solution) => {
            const isSelected = solution.id === activeSolution.id;
            const globalIndex = solutions.findIndex((s) => s.id === solution.id);
            return (
              <button
                key={solution.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectSolution(solution.id)}
                className={
                  isSelected
                    ? 'group flex cursor-pointer flex-col overflow-hidden rounded-3xl border-2 border-forest bg-forest text-left text-white shadow-xl shadow-forest/15 transition-all duration-200'
                    : 'group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-forest/12 bg-paper text-left text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/35 hover:bg-eggwhite hover:shadow-md hover:shadow-forest/5'
                }
              >
                {/* Thumbnail Preview */}
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <RemoteImage
                    src={solution.image}
                    alt={pickLocale(solution.name, lang)}
                    width={600}
                    height={338}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute right-3.5 bottom-3 left-3.5 flex items-center justify-between gap-2">
                    <span
                      className={
                        isSelected
                          ? 'rounded-full bg-lime-400 px-3 py-1 text-[11px] font-bold text-forest'
                          : 'rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-forest shadow-xs backdrop-blur-sm'
                      }
                    >
                      {pickLocale(solution.scopeBadge, lang)}
                    </span>
                    <span className="rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-bold text-white/90 tabular-nums backdrop-blur-sm">
                      0{globalIndex + 1}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <h3
                      className={
                        isSelected
                          ? 'font-display text-lg leading-snug font-bold text-white sm:text-xl'
                          : 'font-display text-lg leading-snug font-bold text-forest sm:text-xl'
                      }
                    >
                      {pickLocale(solution.name, lang)}
                    </h3>
                    <p
                      className={
                        isSelected
                          ? 'mt-2 line-clamp-2 text-sm leading-relaxed text-white/80'
                          : 'mt-2 line-clamp-2 text-sm leading-relaxed text-ink/70'
                      }
                    >
                      {pickLocale(solution.tagline, lang)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-3.5 text-xs font-semibold tabular-nums">
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        isSelected ? 'text-lime-300' : 'text-forest/65'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {pickLocale(solution.timeline, lang)}
                    </span>
                    <span className={isSelected ? 'text-white' : 'text-forest'}>
                      {isSelected
                        ? lang === 'id'
                          ? 'Sedang Dibuka'
                          : 'Viewing Now'
                        : lang === 'id'
                          ? 'Lihat Detail →'
                          : 'View Details →'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Solution Expanded Showcase */}
        <div
          ref={detailRef}
          className="scroll-mt-28 overflow-hidden rounded-[2rem] border border-forest/15 bg-eggwhite p-6 shadow-xl shadow-forest/5 sm:p-8 lg:p-12"
        >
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
                  {pickLocale(activeSolution.scopeBadge, lang)}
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

              {/* 4 Scannable Business Features */}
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
              <PillButton href="#contact" onClick={(e) => handleConsultPackage(e)}>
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

        {/* Dedicated Website Redesign Callout on #service-web */}
        {pillar.id === 'web' && (
          <div className="mt-8 flex flex-col justify-between gap-6 rounded-3xl border border-forest/15 bg-forest p-6 text-white shadow-lg sm:p-8 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4 max-w-3xl">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-lime-400 text-forest">
                <RefreshCw className="size-6" />
              </span>
              <div>
                <p className="text-xs font-bold tracking-wider text-lime-300 uppercase">
                  {lang === 'id'
                    ? 'Layanan Redesign & Modernisasi Website'
                    : 'Website Redesign & Modernization'}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                  {lang === 'id'
                    ? 'Sudah Punya Website Lama yang Terasa Berat atau Kurang Meyakinkan?'
                    : 'Already Have an Outdated Website That Feels Slow or Off-Brand?'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80 sm:text-base">
                  {lang === 'id'
                    ? 'Seluruh 6 paket di atas juga tersedia untuk redesign website yang sudah ada—tampilan diperbarui total, lebih cepat di HP, struktur SEO dirapikan, dan URL penting tetap aman.'
                    : 'All 6 packages above are also available as full redesigns for your existing website—modern UI/UX, faster mobile load speed, and cleaner technical SEO without losing rankings.'}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <PillButton
                tone="lime"
                href="#contact"
                onClick={(e) =>
                  handleConsultPackage(
                    e,
                    lang === 'id' ? 'Redesign Website Lama' : 'Existing Website Redesign'
                  )
                }
              >
                {lang === 'id' ? 'Konsultasi Redesign Website' : 'Consult Website Redesign'}
              </PillButton>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
