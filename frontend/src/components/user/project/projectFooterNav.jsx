import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getProjectHash } from '@/data/projects'

function NavLink({ project, direction }) {
  const { t } = useTranslation()
  if (!project) return <span />

  const isNext = direction === 'next'
  const Icon = isNext ? ArrowRight : ArrowLeft
  const fallbackLabel = isNext ? 'Next project' : 'Previous project'

  return (
    <a
      href={getProjectHash(project.slug)}
      aria-label={`${t(isNext ? 'projectPage.next' : 'projectPage.prev', fallbackLabel)}: ${project.title}`}
      className="group inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-forest transition-colors hover:text-forest/70"
    >
      {!isNext && (
        <Icon className="size-4.5 transition-transform duration-300 group-hover:-translate-x-1" />
      )}
      {isNext && <span>{project.title}</span>}
      {!isNext && <span>{project.title}</span>}
      {isNext && (
        <Icon className="size-4.5 transition-transform duration-300 group-hover:translate-x-1" />
      )}
    </a>
  )
}

/** Tag chips plus previous / next project links. */
export default function ProjectFooterNav({ tags, prev, next }) {
  return (
    <footer className="animate-fade-in pt-4">
      <ul className="flex flex-wrap justify-center gap-3">
        {tags.map((tag) => (
          <li
            key={tag}
            className="rounded-full bg-lime-100/80 border border-lime-300/60 px-5 py-2 text-xs sm:text-sm font-semibold text-forest"
          >
            {tag}
          </li>
        ))}
      </ul>

      <div className="mt-10 flex items-center justify-between border-t border-forest/10 pt-8">
        <NavLink project={prev} direction="prev" />
        <NavLink project={next} direction="next" />
      </div>
    </footer>
  )
}
