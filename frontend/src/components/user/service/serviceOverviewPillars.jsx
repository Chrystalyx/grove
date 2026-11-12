import { ArrowUpRight, CheckCircle2, Clock, Globe, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container, RemoteImage } from '@/components/user/shared';
import { SERVICE_PILLARS } from './serviceData';
import { pickLocale } from './serviceHelpers';

export default function ServiceOverviewPillars() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id';
  const pillars = [SERVICE_PILLARS.web, SERVICE_PILLARS.mobile];

  return (
    <section className="relative py-16 sm:py-24">
      <Container className="max-w-[1480px] px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-forest/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="text-xs font-bold tracking-[0.16em] text-forest/70 uppercase">
              {t('servicePage.overviewPillarsEyebrow')}
            </span>
            <h2 className="mt-2.5 font-display text-3xl leading-[1.12] font-bold tracking-tight text-forest sm:text-4xl lg:text-5xl">
              {t('servicePage.overviewPillarsTitle')}
            </h2>
          </div>
          <p className="max-w-xl text-base leading-relaxed text-ink/75 sm:text-lg">
            {t('servicePage.overviewPillarsSubtitle')}
          </p>
        </div>

        {/* Two Wide Visual Pillar Showcases */}
        <div className="space-y-12">
          {pillars.map((pillar) => {
            const isWeb = pillar.id === 'web';
            const Icon = isWeb ? Globe : Smartphone;
            const ctaLabel = isWeb
              ? t('servicePage.exploreWebPage')
              : t('servicePage.exploreMobilePage');

            return (
              <article
                key={pillar.id}
                className="overflow-hidden rounded-[2rem] border border-forest/15 bg-paper p-6 sm:p-8 lg:p-10"
              >
                {/* Top Row: Pillar Identity + Hero Visual Banner */}
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                  <div className="lg:col-span-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-1.5 text-xs font-bold tracking-wider text-lime-300 uppercase">
                        <Icon className="h-4 w-4" />
                        {pickLocale(pillar.badge, lang)}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-3xl font-bold tracking-tight text-forest sm:text-4xl">
                      {pickLocale(pillar.title, lang)}
                    </h3>
                    <p className="mt-2 font-display text-lg font-semibold text-forest/80 sm:text-xl">
                      {pickLocale(pillar.subtitle, lang)}
                    </p>
                    <p className="mt-4 text-base leading-relaxed text-ink/80 sm:text-lg">
                      {pickLocale(pillar.description, lang)}
                    </p>

                    {/* Who is this for checklist */}
                    <div className="mt-6 space-y-2.5">
                      {pillar.idealForList.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
                          <span className="text-base leading-snug text-ink/85">
                            {pickLocale(item, lang)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <a
                        href={pillar.route}
                        className="inline-flex items-center gap-3 rounded-full bg-forest px-7 py-4 text-base font-semibold text-white transition-colors duration-200 hover:bg-forest-mid"
                      >
                        <span>{ctaLabel}</span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime-400 text-forest">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </a>
                    </div>
                  </div>

                  {/* Right Side: Large Open-Source Visual Preview */}
                  <div className="lg:col-span-6">
                    <a
                      href={pillar.route}
                      className="group relative block overflow-hidden rounded-3xl border border-forest/15 bg-eggwhite p-3 shadow-lg shadow-forest/5"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                        <RemoteImage
                          src={pillar.heroImage}
                          alt={pickLocale(pillar.title, lang)}
                          width={1200}
                          height={750}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/20 to-transparent" />
                        <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-4">
                          <p className="max-w-md text-sm leading-relaxed font-medium text-white sm:text-base">
                            {pickLocale(pillar.plainSummary, lang)}
                          </p>
                          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime-400 text-forest transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            <ArrowUpRight className="h-5 w-5" />
                          </span>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>

                {/* Bottom Row: 4 Photo-Backed Product Cards inside this Pillar */}
                <div className="mt-10 border-t border-forest/10 pt-8">
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-sm font-bold tracking-wider text-forest uppercase">
                      {t('servicePage.solutionsIncludedLabel')} ({pillar.solutions.length})
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {pillar.solutions.map((solution) => (
                      <a
                        key={solution.id}
                        href={`${pillar.route}?solution=${solution.id}`}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-forest/10 bg-eggwhite transition-colors duration-200 hover:border-forest/35"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-forest/5">
                          <RemoteImage
                            src={solution.image}
                            alt={pickLocale(solution.name, lang)}
                            width={600}
                            height={375}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute top-3 left-3 rounded-full bg-forest/90 px-3 py-1 text-xs font-bold text-lime-300 backdrop-blur-sm">
                            {solution.code}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <h4 className="font-display text-lg leading-snug font-bold text-forest group-hover:text-forest-mid">
                              {pickLocale(solution.name, lang)}
                            </h4>
                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/75">
                              {pickLocale(solution.tagline, lang)}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-forest/10 pt-3 text-xs font-semibold text-forest/75 tabular-nums">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-forest/60" />
                              {pickLocale(solution.timeline, lang)}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-forest">
                              {lang === 'id' ? 'Lihat Detail' : 'View Details'}
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
