import React from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

function PaginationButton({ project, direction }) {
  const { t } = useTranslation()
  const isNext = direction === 'next'
  const fallbackLabel = isNext ? 'Next project' : 'Previous project'

  if (!project) {
    return (
      <div className={`flex min-w-0 ${isNext ? 'justify-end' : 'justify-start'}`}>
        <span className="flex size-9 sm:size-10 cursor-not-allowed items-center justify-center rounded-full border border-dashed border-forest/25 opacity-30">
          {isNext ? <ArrowRight className="size-4 text-forest/40" /> : <ArrowLeft className="size-4 text-forest/40" />}
        </span>
      </div>
    )
  }

  return (
    <div className={`flex min-w-0 ${isNext ? 'justify-end' : 'justify-start'}`}>
      <a
        href={`#project/${project.slug}`}
        aria-label={`${t(isNext ? 'projectPage.next' : 'projectPage.prev', fallbackLabel)}: ${project.title}`}
        className="group flex min-w-0 items-center gap-3 sm:gap-4 transition-colors hover:text-forest"
      >
        {!isNext && (
          <span className="flex size-10 sm:size-11 shrink-0 items-center justify-center rounded-full border border-forest/20 transition-all duration-300 group-hover:bg-forest group-hover:border-forest group-hover:text-white">
            <ArrowLeft className="size-4" />
          </span>
        )}
        <span className="font-user-heading line-clamp-2 max-w-[180px] sm:max-w-[300px] text-sm sm:text-base md:text-lg font-semibold leading-snug text-forest transition-opacity group-hover:opacity-70">
          {project.title}
        </span>
        {isNext && (
          <span className="flex size-10 sm:size-11 shrink-0 items-center justify-center rounded-full border border-forest/20 transition-all duration-300 group-hover:bg-forest group-hover:border-forest group-hover:text-white">
            <ArrowRight className="size-4" />
          </span>
        )}
      </a>
    </div>
  )
}

/**
 * ProjectFooterNav - Veltro Layout
 * Clean border-y pagination bar for previous / next project navigation.
 */
export default function ProjectFooterNav({ prev, next }) {
  return (
    <footer className="animate-fade-in pt-4 sm:pt-8">
      {/* Pagination Navigation */}
      <div className="border-y border-forest/15 py-5 sm:py-6">
        <nav
          id="pagination"
          className="relative grid w-full grid-cols-2 gap-3 sm:gap-6 items-center"
          aria-label="Pagination"
        >
          <PaginationButton project={prev} direction="prev" />
          <PaginationButton project={next} direction="next" />
        </nav>
      </div>
    </footer>
  )
}
