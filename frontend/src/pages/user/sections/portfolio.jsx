import { ArrowUpRight } from 'lucide-react'
import { projects } from '../landingData'
import { scrollToSection } from '../animations'
import { Container, PillButton, RemoteImage, SectionHeading } from '../shared'
import { cn } from '@/lib/utils'

function ProjectCard({ project }) {
  return (
    <article
      data-reveal
      className={cn(
        'group relative cursor-pointer overflow-hidden rounded-4xl bg-forest',
        project.ratio,
      )}
    >
      <div className="absolute inset-0 overflow-hidden">
        <RemoteImage
          data-parallax="5"
          src={project.image}
          alt={`${project.title} — ${project.category}`}
          className="size-full scale-115 transition-[filter] duration-700 group-hover:brightness-110"
        />
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-forest/85 via-forest/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100"
      />

      <span className="absolute right-5 top-5 grid size-11 -translate-y-1 scale-75 place-items-center rounded-full bg-lime-400 text-forest opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100">
        <ArrowUpRight className="size-5" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
        <span className="inline-block rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
          {project.category}
        </span>
        <h3 className="mt-3 text-xl font-semibold text-white sm:text-2xl">
          {project.title}
        </h3>
      </div>
    </article>
  )
}

export default function Portfolio() {
  const columns = [0, 1].map((column) =>
    projects.filter((project) => project.column === column),
  )

  return (
    <section id="projects" className="bg-paper py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Case Studies"
            title="Selected Work That Speaks for Itself"
            description="A glimpse at products we have designed, built and scaled with ambitious teams across fintech, commerce, health and logistics."
          />
          <div data-reveal data-delay="0.1">
            <PillButton tone="outline" onClick={() => scrollToSection('contact')}>
              Start Your Project
            </PillButton>
          </div>
        </div>

        <div className="mt-14 grid gap-5 sm:gap-6 md:grid-cols-2">
          {columns.map((items, index) => (
            <div
              key={index}
              className={cn(
                'flex flex-col gap-5 sm:gap-6',
                index === 1 && 'md:mt-20',
              )}
            >
              {items.map((project) => (
                <ProjectCard key={project.title} project={project} />
              ))}
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
