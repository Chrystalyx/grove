import React from 'react'
import { useTranslation } from 'react-i18next'
import { DotPattern, PillButton } from '@/components/user/shared'

/** Renders `**highlight**` markers as bold text. */
function RichText({ text }) {
  if (typeof text !== 'string') return text
  return text.split('**').map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-forest">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

/**
 * ProjectResults - Veltro Layout
 * Results & Impact bullet highlights on the left (col-span-7) and
 * high-impact CTA card on the right (col-span-5).
 */
export default function ProjectResults({ results = [] }) {
  const { t } = useTranslation()

  const defaultResults = [
    'Reduced manual workload **by 65%** within the first **3 months**',
    'Increased system uptime and operational accuracy **to 99.8%**',
    'Integrated with **15+ third-party tools** for seamless real-time workflows',
    'Empowered engineering team to focus on **high-value strategic initiatives**',
  ]

  const items = Array.isArray(results) && results.length > 0 ? results : defaultResults

  return (
    <section className="mt-12 sm:mt-16 grid animate-fade-in items-center gap-10 md:mt-20 lg:grid-cols-12 lg:gap-12">
      {/* Left Column: Results List */}
      <div className="lg:col-span-7">
        <h2 className="mb-6 text-3xl font-bold tracking-tight text-forest sm:text-4xl md:mb-10">
          {t('projectPage.resultsTitle', 'Results & Impact')}
        </h2>
        <ul className="space-y-4 sm:space-y-5">
          {items.map((result, idx) => (
            <li key={idx} className="flex items-start gap-3.5">
              <span
                aria-hidden="true"
                className="mt-2.5 size-2 shrink-0 rounded-full bg-forest"
              />
              <span className="text-base leading-relaxed text-forest/75 md:text-xl">
                <RichText text={result} />
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Right Column: CTA Banner Card */}
      <div className="relative overflow-hidden rounded-2xl md:rounded-3xl bg-forest px-6 py-10 sm:px-10 sm:py-14 text-center shadow-2xl lg:col-span-5">
        <DotPattern color="rgba(255,255,255,0.08)" size={22} />
        <div className="relative z-10 flex flex-col items-center justify-center">
          <h3 className="mx-auto max-w-sm text-2xl font-bold leading-snug text-white sm:text-3xl">
            {t('projectPage.ctaTitle', 'Partnerships That Grow Stronger After Every Project')}
          </h3>
          <div className="mt-8">
            <PillButton
              tone="lime"
              className="h-12 px-8 text-sm font-semibold shadow-lg hover:scale-105 transition-transform"
              onClick={() => {
                window.location.hash = '#contact'
              }}
            >
              {t('projectPage.ctaButton', "Let's Start a Project")}
            </PillButton>
          </div>
        </div>
      </div>
    </section>
  )
}
