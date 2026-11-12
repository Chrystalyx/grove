import { ArrowUpRight, Calculator, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container, RemoteImage } from '@/components/user/shared';
import { unsplash } from './serviceData';
import { navigateToContact } from './serviceHelpers';

const CTA_IMAGE = unsplash('1600880292203-757bb62b4baf', 1000);

export default function ServiceCta({ onNavigateContact, onNavigateEstimate }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id';

  const quickPoints =
    lang === 'id'
      ? [
          'Konsultasi santai dengan bahasa yang mudah dipahami',
          'Pembayaran bertahap 50% DP & 50% setelah selesai',
          'Sistem dan desain 100% menjadi hak milik bisnis Anda',
        ]
      : [
          'Friendly consultation in clear, plain language',
          'Safe 50% upfront & 50% upon completion payment split',
          '100% full ownership of your website or mobile app',
        ];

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
    <section className="relative pt-6 pb-20 sm:pb-28">
      <Container className="max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-forest p-7 text-white sm:p-10 lg:p-14">
          {/* Subtle organic glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-lime-400/15 blur-3xl"
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column (7 cols): Clear Call to Action */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5">
                <span className="h-2 w-2 rounded-full bg-lime-400" />
                <span className="text-xs font-bold tracking-[0.14em] text-lime-300 uppercase">
                  {t('servicePage.ctaFinalEyebrow')}
                </span>
              </div>

              <h2 className="mt-5 font-display text-3xl leading-[1.14] font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {t('servicePage.ctaFinalTitle')}
              </h2>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                {t('servicePage.ctaFinalSubtitle')}
              </p>

              {/* Reassurance Checklist */}
              <div className="mt-6 space-y-2.5">
                {quickPoints.map((pt, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-lime-300" />
                    <span className="text-base text-white/90">{pt}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#contact"
                  onClick={handleContact}
                  className="inline-flex items-center gap-3 rounded-full bg-lime-400 px-7 py-4 text-base font-bold text-forest transition-colors duration-200 hover:bg-lime-300"
                >
                  <span>{t('servicePage.ctaFinalPrimary')}</span>
                  <ArrowUpRight className="h-5 w-5" />
                </a>

                <a
                  href="#estimate"
                  onClick={handleEstimate}
                  className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-6 py-4 text-base font-semibold text-white transition-colors duration-200 hover:bg-white/20"
                >
                  <Calculator className="h-5 w-5 text-lime-300" />
                  <span>{t('servicePage.ctaFinalSecondary')}</span>
                </a>
              </div>
            </div>

            {/* Right Column (5 cols): Open-Source Consultation Visual */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/[0.06] p-3">
                <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl">
                  <RemoteImage
                    src={CTA_IMAGE}
                    alt={t('servicePage.ctaFinalTitle')}
                    width={900}
                    height={619}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/80 via-transparent to-transparent" />
                  <div className="absolute right-4 bottom-4 left-4 rounded-xl border border-white/15 bg-forest/90 p-4 backdrop-blur-md">
                    <p className="text-xs font-bold tracking-wider text-lime-300 uppercase">
                      {lang === 'id' ? 'Diskusi Tanpa Komitmen' : 'Zero-Obligation Discovery'}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-white/90">
                      {lang === 'id'
                        ? 'Cukup ceritakan alur usaha Anda saat ini, tim kami yang akan menerjemahkannya menjadi solusi siap pakai.'
                        : 'Simply share how your business runs today, and our team will translate it into a ready-to-use solution.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
