import { useTranslation } from 'react-i18next'
import { DotPattern, PillButton } from '@/components/user/shared'

/** Renders `**highlight**` markers as bold text. */
function RichText({ text }) {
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

/** Results list on the left and the call-to-action card on the right. */
export default function ProjectResults({ results }) {
  const { t } = useTranslation()

  return (
    <section className="grid animate-fade-in items-center gap-12 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-forest">
          {t('projectPage.resultsTitle', 'Results & Impact')}
        </h2>
        <ul className="mt-8 space-y-4 sm:space-y-5">
          {results.map((result) => (
            <li
              key={result}
              className="flex gap-3.5 text-base sm:text-lg leading-relaxed text-forest/75"
            >
              <span
                aria-hidden="true"
                className="mt-3 size-2 shrink-0 rounded-full bg-forest"
              />
              <span>
                <RichText text={result} />
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative overflow-hidden rounded-3xl sm:rounded-[2.5rem] bg-forest px-8 py-12 sm:px-10 sm:py-14 text-center shadow-2xl lg:col-span-5">
        <DotPattern color="rgba(255,255,255,0.08)" size={22} />
        <div className="relative">
          <h3 className="mx-auto max-w-sm text-2xl sm:text-3xl font-bold leading-snug text-balance text-white">
            {t('projectPage.ctaTitle', 'Partnerships That Grow Stronger After Every Project')}
          </h3>
          <PillButton
            tone="lime"
            className="mt-8 h-12 pl-6 pr-2 text-sm font-semibold"
            onClick={() => {
              window.location.hash = '#contact'
            }}
          >
            {t('projectPage.ctaButton', "Let's Start a Project")}
          </PillButton>
        </div>
      </div>
    </section>
  )
}
