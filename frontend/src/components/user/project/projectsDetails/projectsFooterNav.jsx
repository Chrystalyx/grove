import React from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getProjectHash } from '@/data/projects'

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
        href={getProjectHash(project.slug)}
        aria-label={`${t(isNext ? 'projectPage.next' : 'projectPage.prev', fallbackLabel)}: ${project.title}`}
        className="group flex min-w-0 items-center gap-2.5 sm:gap-4 transition-colors hover:text-forest"
      >
        {!isNext && (
          <span className="flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-full border border-forest/20 transition-all duration-300 group-hover:bg-forest group-hover:border-forest group-hover:text-white">
            <ArrowLeft className="size-4" />
          </span>
        )}
        <span className="line-clamp-1 max-w-[150px] sm:max-w-[260px] text-xs sm:text-sm md:text-base font-semibold text-forest transition-opacity group-hover:opacity-70">
          {project.title}
        </span>
        {isNext && (
          <span className="flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-full border border-forest/20 transition-all duration-300 group-hover:bg-forest group-hover:border-forest group-hover:text-white">
            <ArrowRight className="size-4" />
          </span>
        )}
      </a>
    </div>
  )
}

/**
 * ProjectFooterNav - Veltro Layout
 * Centered category tag badges and clean border-y pagination bar.
 */
export default function ProjectFooterNav({ tags = [], prev, next }) {
  const defaultTags = ['Python', 'SaaS', 'AWS', 'AI & Automation']
  const tagList = Array.isArray(tags) && tags.length > 0 ? tags : defaultTags

  return (
    <footer className="animate-fade-in pt-8 sm:pt-12">
      {/* Centered Category Tags */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
        {tagList.map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-forest/15 bg-lime-400/20 px-5 py-1.5 text-xs sm:text-sm font-semibold text-forest transition-colors hover:bg-lime-400/35"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Pagination Navigation */}
      <div className="mt-10 sm:mt-14 border-y border-forest/15 py-5 sm:py-6">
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
