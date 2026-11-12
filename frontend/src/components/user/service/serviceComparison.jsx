import { Globe, ShieldCheck, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container, RemoteImage } from '@/components/user/shared';
import { PLATFORM_MATRIX, PRODUCTION_STANDARDS } from './serviceData';
import { pickLocale } from './serviceHelpers';

export default function ServiceComparison({
  showMatrix,
  showPlatformMatrix = true,
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id';
  const shouldShowMatrix =
    typeof showMatrix === 'boolean' ? showMatrix : showPlatformMatrix;

  return (
    <section className="relative py-16 sm:py-24">
      <Container className="max-w-[1480px] px-5 sm:px-8 lg:px-12">
        {/* Part 1: 3 Visual Guarantees Included in Every Build */}
        <div className="mb-20">
          <div className="mb-10 flex flex-col justify-between gap-6 border-b border-forest/10 pb-7 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-bold tracking-[0.16em] text-forest/70 uppercase">
                {t('servicePage.standardsEyebrow')}
              </span>
              <h2 className="mt-2 font-display text-3xl leading-[1.12] font-bold tracking-tight text-forest sm:text-4xl">
                {t('servicePage.standardsTitle')}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-ink/75 sm:text-lg">
              {t('servicePage.standardsSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRODUCTION_STANDARDS.map((standard) => (
              <div
                key={standard.code}
                className="flex flex-col overflow-hidden rounded-3xl border border-forest/12 bg-paper"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-forest/10">
                  <RemoteImage
                    src={standard.image}
                    alt={pickLocale(standard.title, lang)}
                    width={600}
                    height={338}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/65 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-forest/90 px-3.5 py-1 text-xs font-bold text-lime-300 tabular-nums backdrop-blur-sm">
                    <ShieldCheck className="h-4 w-4" />
                    {standard.code}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <h3 className="font-display text-xl font-bold text-forest sm:text-2xl">
                      {pickLocale(standard.title, lang)}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-ink/80">
                      {pickLocale(standard.description, lang)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part 2: Plain-Language Decision Guide (Web vs Mobile) */}
        {shouldShowMatrix && (
          <div>
            <div className="mb-10 flex flex-col justify-between gap-6 border-b border-forest/10 pb-7 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="text-xs font-bold tracking-[0.16em] text-forest/70 uppercase">
                  {t('servicePage.matrixEyebrow')}
                </span>
                <h2 className="mt-2 font-display text-3xl leading-[1.12] font-bold tracking-tight text-forest sm:text-4xl">
                  {t('servicePage.matrixTitle')}
                </h2>
              </div>
              <p className="max-w-xl text-base leading-relaxed text-ink/75 sm:text-lg">
                {t('servicePage.matrixSubtitle')}
              </p>
            </div>

            <div className="overflow-hidden rounded-3xl border border-forest/15 bg-eggwhite shadow-sm">
              {/* Desktop Header Row */}
              <div className="hidden grid-cols-12 border-b border-forest/15 bg-forest text-white lg:grid">
                <div className="col-span-4 px-7 py-5 text-sm font-bold tracking-wider text-lime-300 uppercase">
                  {lang === 'id' ? 'Hal yang Dibandingkan' : 'What to Compare'}
                </div>
                <div className="col-span-4 flex items-center gap-2.5 border-l border-white/15 px-7 py-5 text-base font-bold">
                  <Globe className="h-5 w-5 text-lime-300" />
                  <span>
                    {lang === 'id'
                      ? 'Website & Sistem Kantor'
                      : 'Website & Office System'}
                  </span>
                </div>
                <div className="col-span-4 flex items-center gap-2.5 border-l border-white/15 px-7 py-5 text-base font-bold">
                  <Smartphone className="h-5 w-5 text-lime-300" />
                  <span>
                    {lang === 'id'
                      ? 'Aplikasi HP (Android & iOS)'
                      : 'Mobile App (Android & iOS)'}
                  </span>
                </div>
              </div>

              {/* Comparison Rows */}
              <div className="divide-y divide-forest/10">
                {PLATFORM_MATRIX.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 lg:grid-cols-12"
                  >
                    <div className="bg-paper/70 px-6 py-5 lg:col-span-4 lg:px-7 lg:py-6">
                      <p className="font-display text-lg font-bold text-forest">
                        {pickLocale(row.aspect, lang)}
                      </p>
                    </div>

                    <div className="border-t border-forest/10 px-6 py-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:px-7 lg:py-6">
                      <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-forest/70 uppercase lg:hidden">
                        <Globe className="h-3.5 w-3.5" />
                        Website
                      </span>
                      <p className="text-base leading-relaxed text-ink/85">
                        {pickLocale(row.web, lang)}
                      </p>
                    </div>

                    <div className="border-t border-forest/10 px-6 py-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:px-7 lg:py-6">
                      <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-forest/70 uppercase lg:hidden">
                        <Smartphone className="h-3.5 w-3.5" />
                        Mobile App
                      </span>
                      <p className="text-base leading-relaxed text-ink/85">
                        {pickLocale(row.mobile, lang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
