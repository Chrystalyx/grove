import { CheckCircle2, Globe, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container, RemoteImage } from '@/components/user/shared';
import { Iphone16Pro } from '@/components/ui/IphoneUI/Iphone16ProProps';
import { MacbookPro } from '@/components/ui/MacbookProUI/MacbookProProps';
import { SERVICE_PILLARS } from './serviceData';
import { pickLocale } from './serviceHelpers';

export default function ServiceSpotlight({ pillar: propPillar, activePillar = 'web' }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id';
  const pillar = propPillar || SERVICE_PILLARS[activePillar] || SERVICE_PILLARS.web;

  const isWeb = pillar.id === 'web';
  const PillarIcon = isWeb ? Globe : Smartphone;

  return (
    <section
      id={`spotlight-${pillar.id}`}
      className="relative scroll-mt-32 py-14 sm:py-20"
    >
      <Container className="max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="overflow-hidden rounded-[2rem] border border-forest/15 bg-paper p-6 sm:p-8 lg:p-12">
          {/* Top Row: Plain-Language Explanation + Device Mockup Preview */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column (6 cols): Clear Business Value */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-1.5 text-xs font-bold tracking-wider text-lime-300 uppercase">
                  <PillarIcon className="h-4 w-4" />
                  {pickLocale(pillar.badge, lang)}
                </span>
                <span className="text-xs font-bold tracking-[0.14em] text-ink/55 uppercase">
                  {t('servicePage.spotlightEyebrow')}
                </span>
              </div>

              <h2 className="mt-4 font-display text-3xl leading-[1.14] font-bold tracking-tight text-forest sm:text-4xl lg:text-[2.65rem]">
                {pickLocale(pillar.subtitle, lang)}
              </h2>

              <p className="mt-4 text-base leading-relaxed text-ink/80 sm:text-lg">
                {pickLocale(pillar.description, lang)}
              </p>

              {/* Simple Plain-Language Summary Callout */}
              <div className="mt-6 rounded-2xl border border-forest/15 bg-eggwhite p-5">
                <p className="text-base leading-relaxed font-medium text-forest">
                  {pickLocale(pillar.plainSummary, lang)}
                </p>
              </div>

              {/* Who Needs This Checklist */}
              <div className="mt-6 space-y-3">
                {pillar.idealForList.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
                    <span className="text-base leading-snug text-ink/85">
                      {pickLocale(item, lang)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column (6 cols): Device Mockup + Context Visual */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-forest/15 bg-eggwhite p-5 sm:p-8">
                {isWeb ? (
                  <div className="mx-auto w-full max-w-[540px]">
                    <MacbookPro
                      src={pillar.mockupImage}
                      url={pillar.mockupUrl}
                      className="w-full"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                    <div className="mx-auto w-full max-w-[210px] sm:col-span-6">
                      <Iphone16Pro
                        src={pillar.mockupImage}
                        className="w-full drop-shadow-xl"
                      />
                    </div>
                    <div className="space-y-4 sm:col-span-6">
                      <div className="overflow-hidden rounded-2xl border border-forest/10">
                        <RemoteImage
                          src={pillar.contextPhoto}
                          alt={pickLocale(pillar.subtitle, lang)}
                          width={600}
                          height={420}
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>
                      <div className="rounded-2xl bg-forest p-4 text-white">
                        <p className="text-xs font-bold tracking-wider text-lime-300 uppercase">
                          {lang === 'id' ? 'Siap Unduh Resmi' : 'Official Store Ready'}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-white/90">
                          {lang === 'id'
                            ? 'Tersedia untuk pengguna Android (Play Store) & iPhone (App Store).'
                            : 'Available for both Android (Play Store) & iPhone (App Store) users.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Row: 3 Visual Cards Showing Concrete Business Benefits */}
          <div className="mt-12 border-t border-forest/10 pt-10">
            <p className="mb-6 text-xs font-bold tracking-[0.15em] text-forest/75 uppercase">
              {t('servicePage.architectureLabel')}
            </p>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {pillar.visualHighlights.map((card, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-forest/12 bg-eggwhite"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-forest/5">
                    <RemoteImage
                      src={card.image}
                      alt={pickLocale(card.title, lang)}
                      width={700}
                      height={394}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-forest text-xs font-bold text-lime-300 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="font-display text-xl font-bold text-forest">
                      {pickLocale(card.title, lang)}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-ink/75">
                      {pickLocale(card.description, lang)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
