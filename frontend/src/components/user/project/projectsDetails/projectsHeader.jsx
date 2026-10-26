import { ArrowLeftRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { scrollToSection } from '@/components/user/animations'

function goHome(sectionId) {
  window.location.hash = '#home'
  if (sectionId) setTimeout(() => scrollToSection(sectionId), 350)
}

/** Breadcrumb, page title and short intro. */
export default function ProjectHeader({ description }) {
  const { t } = useTranslation()

  return (
    <header className="animate-fade-in">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-forest/55">
          <li>
            <button
              type="button"
              onClick={() => goHome()}
              className="cursor-pointer transition-colors hover:text-forest"
            >
              {t('projectPage.home', 'Home')}
            </button>
          </li>
          <ArrowLeftRight className="size-3 text-forest/30" aria-hidden="true" />
          <li>
            <button
              type="button"
              onClick={() => {
                window.location.hash = '#projects'
                window.scrollTo(0, 0)
              }}
              className="cursor-pointer transition-colors hover:text-forest"
            >
              {t('projectPage.projects', 'Projects')}
            </button>
          </li>
          <ArrowLeftRight className="size-3 text-forest/30" aria-hidden="true" />
          <li aria-current="page" className="font-semibold text-forest">
            {t('projectPage.project', 'Project')}
          </li>
        </ol>
      </nav>

      <h1 className="mt-8 max-w-4xl text-3xl font-bold leading-[1.12] tracking-tight text-balance text-forest sm:text-5xl lg:text-[3.25rem]">
        {t('projectPage.title', 'Explore Our Work Across Industries and Mediums')}
      </h1>
      <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-forest/70 sm:ml-4">
        {description}
      </p>
    </header>
  )
}
