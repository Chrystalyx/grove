import { useEffect, useState, useMemo } from 'react'
import { projectService } from '@/services/index'
import useApi from '@/hooks/useApi'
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
  const localProject = getProjectBySlug(slug)

  const { data: apiData } = useApi(
    () => (slug ? projectService.getProjectBySlug(slug) : null),
    { deps: [slug] }
  )

  const project = useMemo(() => {
    // Live database is authoritative single source of truth
    const p = apiData?.data || apiData
    if (!p || !p.title) return localProject || null
    return {
      order: p.orderIndex || 1,
      slug: p.slug,
      title: p.title,
      category: p.category,
      description: p.description || '',
      info: {
        industry: p.industry || 'Technology',
        duration: p.duration || '3 Months',
        services: p.services || 'Engineering',
        client: p.client || 'Enterprise Partner',
      },
      images: [
        p.coverImage || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1800',
        ...(Array.isArray(p.galleryImages) ? p.galleryImages : []),
      ],
      about: {
        challenge: p.challenge || 'Client required modernized cloud infrastructure.',
        solution: p.solution || 'Grove delivered a scalable high-performance architecture.',
        process: Array.isArray(p.process) && p.process.length > 0 ? p.process : ['Discovery', 'Architecture', 'Build', 'Deployment'],
        features: Array.isArray(p.features) && p.features.length > 0 ? p.features : ['Realtime telemetry', 'Automated workflows'],
      },
      gallery: Array.isArray(p.galleryImages) && p.galleryImages.length >= 2
        ? p.galleryImages.slice(0, 2)
        : [
            p.coverImage || 'https://images.unsplash.com/photo-1555421689-d68471e189f2?w=1200',
            'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200',
          ],
      results: Array.isArray(p.results) ? p.results : [],
      tags: Array.isArray(p.tags) && p.tags.length > 0 ? p.tags : ['Engineering', 'Design'],
    }
  }, [localProject, apiData])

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
        {project ? (
          // `key` remounts the whole page content (slider index, animations)
          // whenever the user moves to another project.
          <div key={project.slug} className="space-y-12 sm:space-y-16 lg:space-y-20">
            {/* Veltro Header & Breadcrumb (max-w-7xl) */}
            <Container className="max-w-7xl px-4 sm:px-8 lg:px-10">
              <ProjectsHeader title={project.title} description={project.description} />
            </Container>

            {/* Veltro Expansive Hero Slider (max-w-[1520px] container-hero) */}
            <div className="w-full max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8">
              <ProjectsGallery
                title={project.title}
                images={project.images}
                info={project.info}
              />
            </div>

            {/* Veltro Editorial Body Sections (max-w-7xl) */}
            <Container className="max-w-7xl px-4 sm:px-8 lg:px-10 space-y-20 sm:space-y-24 lg:space-y-28">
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
            </Container>
          </div>
        ) : (
          <Container className="max-w-7xl px-4 sm:px-8 lg:px-10">
            <ProjectNotFound />
          </Container>
        )}
      </main>
    </UserLayout>
  )
}
