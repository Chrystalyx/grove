import { CircleCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'

function TextBlock({ title, text }) {
  return (
    <div>
      <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">{title}:</h3>
      <p className="mt-3.5 text-base sm:text-[17px] leading-relaxed text-neutral-600 sm:max-w-xl">
        {text}
      </p>
    </div>
  )
}

function ListBlock({ title, items }) {
  return (
    <div>
      <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">{title}:</h3>
      <ul className="mt-5 space-y-3.5 sm:space-y-4">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-center gap-3 text-base sm:text-[17px] text-neutral-700 font-medium"
          >
            <CircleCheck
              className="size-5 shrink-0 text-neutral-400"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** "About the Project": challenge, solution, process and key features. */
export default function ProjectOverview({ about }) {
  const { t } = useTranslation()

  return (
    <section className="animate-fade-in">
      <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-neutral-900 mb-10 sm:mb-12">
        {t('projectPage.aboutTitle', 'About the Project')}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 lg:gap-x-20 gap-y-12 sm:gap-y-16">
        <TextBlock
          title={t('projectPage.challenge', 'Challenge')}
          text={about.challenge}
        />
        <TextBlock
          title={t('projectPage.solution', 'Our Solution')}
          text={about.solution}
        />
        <ListBlock
          title={t('projectPage.process', 'Design & Development Process')}
          items={about.process}
        />
        <ListBlock
          title={t('projectPage.features', 'Key Features We Designed')}
          items={about.features}
        />
      </div>
    </section>
  )
}
