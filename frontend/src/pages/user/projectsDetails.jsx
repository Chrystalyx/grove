import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import 'lenis/dist/lenis.css'
import { startSmoothScroll } from '@/components/user'
import {
  ProjectsHeader,
  ProjectsGallery,
  ProjectsOverview,
  ProjectsMedia,
  ProjectsResults,
  ProjectsFooterNav,
} from '@/components/user/project/projectsDetails'
import { Container, PillButton } from '@/components/user/shared'
import {
  DEFAULT_PROJECT_SLUG,
  getAdjacentProjects,
  getProjectBySlug,
} from '@/data/projects'
import UserLayout from '@/components/user/layouts/userLayouts'

/** Reads the slug from `#project/<slug>` or `#/project/<slug>` and follows hash changes. */
function useProjectSlug() {
  const read = () => {
    const raw = (window.location.hash || '').replace(/^#\/?project\/?/i, '').split('?')[0]
    return decodeURIComponent(raw).trim()
  }
  const [slug, setSlug] = useState(read)

  useEffect(() => {
    const onHashChange = () => setSlug(read())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return slug || DEFAULT_PROJECT_SLUG
}

function ProjectNotFound() {
  const { t } = useTranslation()

  return (
    <div className="py-24 text-center">
      <h1 className="text-3xl font-semibold text-forest">
        {t('projectPage.notFoundTitle')}
      </h1>
      <p className="mt-3 text-forest/60">{t('projectPage.notFoundText')}</p>
      <PillButton
        tone="dark"
        className="mt-8"
        onClick={() => {
          window.location.hash = '#home'
        }}
      >
        {t('projectPage.home')}
      </PillButton>
    </div>
  )
}

export default function ProjectsDetailsPage() {
  const slug = useProjectSlug()
  const project = getProjectBySlug(slug)

  // Same light theme + smooth scrolling as the landing page.
  useEffect(() => {
    const html = document.documentElement
    const previousTitle = document.title
    const hadDarkMode = html.classList.contains('dark')

    html.classList.remove('dark')
    const stopSmoothScroll = startSmoothScroll()

    return () => {
      stopSmoothScroll()
      document.title = previousTitle
      if (hadDarkMode) html.classList.add('dark')
    }
  }, [])

  // Every project starts at the top and gets its own document title.
  useEffect(() => {
    window.scrollTo(0, 0)
    if (project) document.title = `${project.title} — Grove`
  }, [project])

  return (
    <UserLayout>
      <main className="bg-white pb-24 pt-36 sm:pt-40 lg:pb-32 lg:pt-44">
        <Container className="max-w-7xl px-4 sm:px-8 lg:px-10">
          {project ? (
            // `key` remounts the whole page content (slider index, animations)
            // whenever the user moves to another project.
            <div key={project.slug} className="space-y-20 sm:space-y-24 lg:space-y-28">
              <div className="space-y-10 sm:space-y-12">
                <ProjectsHeader description={project.description} />
                <ProjectsGallery
                  title={project.title}
                  images={project.images}
                  info={project.info}
                />
              </div>

              <ProjectsOverview
                title={project.title}
                category={project.category}
                about={project.about}
              />
              <ProjectsMedia title={project.title} images={project.gallery} />
              <ProjectsResults results={project.results} />
              <ProjectsFooterNav
                tags={project.tags}
                {...getAdjacentProjects(project.slug)}
              />
            </div>
          ) : (
            <ProjectNotFound />
          )}
        </Container>
      </main>
    </UserLayout>
  )
}
