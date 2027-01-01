import {
  Check,
  Code2,
  Globe,
  KeyRound,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DotPattern } from '@/components/user/shared'
import { PLATFORM_MATRIX, PRODUCTION_STANDARDS } from './serviceData'
import { pickLocale } from './serviceHelpers'

/**
 * Custom UI micro-illustration asset for each of the 3 project guarantees
 * so the section feels tactile and crafted without using noisy stock photos or badges.
 */
function StandardVisual({ code, lang }) {
  const isId = lang === 'id'

  if (code === '01') {
    const items = [
      { icon: Code2, label: isId ? 'Source Code Penuh' : 'Full Source Code' },
      { icon: Globe, label: isId ? 'Domain & Server' : 'Domain & Hosting' },
      { icon: KeyRound, label: isId ? 'Akses Admin Utama' : 'Master Admin Access' },
    ]
    return (
      <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-2xl border border-forest/[0.08] bg-linear-to-br from-paper via-white to-emerald-50/70 p-5">
        <DotPattern
          color="rgba(15,47,36,0.06)"
          size={18}
          className="mask-[radial-gradient(ellipse_75%_75%_at_80%_20%,black_20%,transparent_80%)]"
        />

        <div className="relative z-10 grid w-full grid-cols-3 gap-2.5">
          {items.map(({ icon: ItemIcon, label }) => (
            <div
              key={label}
              className="flex flex-col items-start gap-2 rounded-xl border border-forest/[0.08] bg-white/95 px-3 py-3 shadow-2xs"
            >
              <ItemIcon className="size-4 text-emerald-700" aria-hidden="true" />
              <span className="text-[11px] font-semibold leading-tight text-forest/85">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (code === '02') {
    return (
      <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-2xl border border-forest/[0.08] bg-linear-to-br from-paper via-white to-lime-50/70 p-5">
        <DotPattern
          color="rgba(15,47,36,0.06)"
          size={18}
          className="mask-[radial-gradient(ellipse_75%_75%_at_80%_20%,black_20%,transparent_80%)]"
        />

        {/* Visual 2-Stage Milestone Split Bar */}
        <div className="relative z-10 w-full space-y-3 rounded-xl border border-forest/[0.08] bg-white/95 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-forest">
            <span className="flex items-center gap-1.5">
              <span className="flex size-4 items-center justify-center rounded-full bg-forest text-lime-400">
                <Check className="size-2.5 stroke-[3]" aria-hidden="true" />
              </span>
              {isId ? '50% Mulai Proyek' : '50% Kickoff'}
            </span>
            <span className="flex items-center gap-1.5 text-forest/75">
              <span className="flex size-4 items-center justify-center rounded-full bg-lime-400 text-forest">
                <Check className="size-2.5 stroke-[3]" aria-hidden="true" />
              </span>
              {isId ? '50% Siap Tayang' : '50% Launch'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="h-2.5 rounded-full bg-forest" />
            <div className="h-2.5 rounded-full bg-lime-400" />
          </div>
        </div>
      </div>
    )
  }

  // Default: 03 - Guided Training + 3-Month Bug Warranty
  const steps = isId
    ? ['Serah Terima', 'Training Tim', 'Garansi 3 Bulan']
    : ['Handover', 'Team Training', '3-Month Care']

  return (
    <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-2xl border border-forest/[0.08] bg-linear-to-br from-paper via-white to-emerald-50/70 p-5">
      <DotPattern
        color="rgba(15,47,36,0.06)"
        size={18}
        className="mask-[radial-gradient(ellipse_75%_75%_at_80%_20%,black_20%,transparent_80%)]"
      />

      {/* Mini Post-Launch Care Timeline */}
      <div className="relative z-10 w-full rounded-xl border border-forest/[0.08] bg-white/95 px-4 py-3.5 shadow-2xs">
        <div className="relative flex items-center justify-between">
          <div
            aria-hidden="true"
            className="absolute top-2 right-6 left-6 h-0.5 bg-linear-to-r from-forest via-emerald-500 to-lime-400"
          />
          {steps.map((label, idx) => (
            <div key={label} className="relative z-10 flex flex-col items-center gap-2">
              <span
                className={
                  idx === 2
                    ? 'flex size-4 items-center justify-center rounded-full bg-lime-400 ring-4 ring-lime-400/25'
                    : 'flex size-4 items-center justify-center rounded-full bg-forest'
                }
              >
                <span className="size-1.5 rounded-full bg-white" />
              </span>
              <span className="text-[11px] font-semibold text-forest/85">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ServiceComparison({
  showStandards = true,
  showMatrix,
  showPlatformMatrix = true,
}) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id'
  const shouldShowMatrix =
    typeof showMatrix === 'boolean' ? showMatrix : showPlatformMatrix

  return (
    <section className="relative py-16 pb-24 sm:py-24 sm:pb-32">
      <div className="mx-auto w-full max-w-[92rem] px-5 sm:px-8 lg:px-12">
        {/* Part 1: 3 Core Guarantees with Custom Micro-Illustration Visuals */}
        {showStandards && (
          <div className={shouldShowMatrix ? 'mb-24 sm:mb-28' : ''}>
            <div
              data-srv-reveal
              className="mb-12 flex flex-col justify-between gap-4 border-b border-forest/10 pb-6 lg:flex-row lg:items-end"
            >
              <h2 className="max-w-2xl font-user-heading text-3xl font-bold leading-[1.12] tracking-tight text-forest sm:text-4xl">
                {t('servicePage.standardsTitle')}
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-forest/65 sm:text-base">
                {t('servicePage.standardsSubtitle')}
              </p>
            </div>

            <div
              data-srv-stagger
              className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8"
            >
              {PRODUCTION_STANDARDS.map((standard) => (
                <article
                  key={standard.code}
                  data-srv-item
                  className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-forest/10 bg-white p-5 shadow-lg shadow-forest/[0.03] transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-forest/20 hover:shadow-xl hover:shadow-forest/[0.07] sm:p-6"
                >
                  <StandardVisual code={standard.code} lang={lang} />

                  <div className="mt-6 flex flex-1 flex-col px-1 pb-1">
                    <h3 className="font-user-heading text-xl font-bold leading-snug tracking-tight text-forest sm:text-[1.35rem]">
                      {pickLocale(standard.title, lang)}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-forest/70 sm:text-[15px]">
                      {pickLocale(standard.description, lang)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Part 2: Minimalist Seamless Comparison (Web vs Mobile) */}
        {shouldShowMatrix && (
          <div data-srv-reveal>
            <div className="mb-10 flex flex-col justify-between gap-4 border-b border-forest/10 pb-6 lg:flex-row lg:items-end">
              <h2 className="max-w-2xl font-user-heading text-3xl font-bold leading-[1.12] tracking-tight text-forest sm:text-4xl">
                {t('servicePage.matrixTitle')}
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-forest/65 sm:text-base">
                {t('servicePage.matrixSubtitle')}
              </p>
            </div>

            <div>
              {/* Desktop Column Headings */}
              <div className="hidden grid-cols-12 border-b border-forest/15 pb-4 text-xs font-bold uppercase tracking-wider text-forest/55 lg:grid">
                <div className="col-span-4 pr-6">
                  {lang === 'id' ? 'Aspek Kebutuhan' : 'Aspect'}
                </div>
                <div className="col-span-4 px-6 text-forest">
                  Web Development
                </div>
                <div className="col-span-4 pl-6 text-forest">
                  Mobile Apps
                </div>
              </div>

              {/* Clean Hairline Rows */}
              <div
                data-srv-stagger
                className="divide-y divide-forest/10 border-b border-forest/10"
              >
                {PLATFORM_MATRIX.map((row, idx) => (
                  <div
                    key={idx}
                    data-srv-item
                    className="grid grid-cols-1 gap-4 py-6 lg:grid-cols-12 lg:gap-0 lg:py-7"
                  >
                    <div className="lg:col-span-4 lg:pr-6">
                      <p className="font-user-heading text-base font-bold text-forest sm:text-lg">
                        {pickLocale(row.aspect, lang)}
                      </p>
                    </div>

                    <div className="lg:col-span-4 lg:px-6">
                      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-forest/45 lg:hidden">
                        Web Development
                      </p>
                      <p className="text-sm leading-relaxed text-forest/75 sm:text-base">
                        {pickLocale(row.web, lang)}
                      </p>
                    </div>

                    <div className="lg:col-span-4 lg:pl-6">
                      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-forest/45 lg:hidden">
                        Mobile Apps
                      </p>
                      <p className="text-sm leading-relaxed text-forest/75 sm:text-base">
                        {pickLocale(row.mobile, lang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
