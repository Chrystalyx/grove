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
  ProjectsFooterNav,
} from '@/components/user/project/projectsDetails'
import { Container, PillButton } from '@/components/user/shared'
import UserLayout from '@/components/user/layouts/userLayouts'
import { usePageSeo, SITE_URL } from '@/lib/seo'

/** Reads the slug from `#project/<slug>`, `#/project/<slug>`, or `/project/<slug>`. */
function useProjectSlug() {
  const read = () => {
    const hashRaw = (window.location.hash || '').replace(/^#\/?projects?\/?/i, '').split('?')[0]
    const hashClean = decodeURIComponent(hashRaw).trim()
    if (hashClean && !['home', 'projects', 'blog', 'contact', 'admin', 'login'].includes(hashClean.toLowerCase())) {
      return hashClean
    }
    const pathMatch = (window.location.pathname || '').match(/^\/projects?\/([^/?#]+)/i)
    if (pathMatch && pathMatch[1]) {
      return decodeURIComponent(pathMatch[1]).trim()
    }
    return ''
  }
  const [slug, setSlug] = useState(read)

  useEffect(() => {
    const onLocationChange = () => setSlug(read())
    window.addEventListener('hashchange', onLocationChange)
    window.addEventListener('popstate', onLocationChange)
    return () => {
      window.removeEventListener('hashchange', onLocationChange)
      window.removeEventListener('popstate', onLocationChange)
    }
  }, [])

  return slug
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
  const { i18n } = useTranslation()
  const activeLang = String(i18n.language || 'id').toLowerCase().startsWith('en') ? 'en' : 'id'
  const rawSlug = useProjectSlug()

  const { data: listApiData } = useApi(
    () => projectService.getProjects({ status: 'published' }),
    { deps: [] }
  )

  const allProjects = useMemo(() => {
    const list = listApiData?.data?.projects || listApiData?.projects
    return Array.isArray(list) ? list : []
  }, [listApiData])

  const slug = rawSlug || allProjects[0]?.slug || ''

  const { data: apiData, loading: apiLoading } = useApi(
    () => (slug ? projectService.getProjectBySlug(slug) : null),
    { deps: [slug] }
  )

  const project = useMemo(() => {
    const p = apiData?.data || apiData
    if (!p || !p.title) return null
    const tr =
      p.translations && typeof p.translations === 'object'
        ? p.translations[activeLang] || {}
        : {}
    const pick = (key, fallback) => {
      const val = tr[key]
      if (Array.isArray(val) && val.length > 0) return val
      if (typeof val === 'string' && val.trim()) return val
      return p[key] ?? fallback
    }
    const rawGallery = Array.isArray(p.galleryImages) ? p.galleryImages : []
    const deduplicatedImages = Array.from(
      new Set([p.coverImage, ...rawGallery].filter(Boolean))
    )
    const proc = pick('process', [])
    const feats = pick('features', [])
    const tgs = pick('tags', [])
    return {
      order: p.orderIndex || 1,
      slug: p.slug,
      title: p.title,
      category: p.category,
      description: pick('description', ''),
      info: {
        industry: pick('industry', 'Technology'),
        duration: pick('duration', '3 Months'),
        services: pick('services', 'Engineering'),
        client: p.client || 'Enterprise Partner',
      },
      images: deduplicatedImages.length > 0 ? deduplicatedImages : ['/hero-building.png'],
      about: {
        challenge: pick(
          'challenge',
          'Client required a modernized, high-performance digital platform.'
        ),
        solution: pick(
          'solution',
          'Grove delivered a scalable high-performance architecture.'
        ),
        process:
          Array.isArray(proc) && proc.length > 0
            ? proc
            : ['Discovery', 'Architecture', 'Build', 'Deployment'],
        features:
          Array.isArray(feats) && feats.length > 0
            ? feats
            : ['Realtime telemetry', 'Automated workflows'],
      },
      tags: Array.isArray(tgs) ? tgs : [],
    }
  }, [apiData, activeLang])

  const adjacentProjects = useMemo(() => {
    if (!project?.slug || allProjects.length === 0) return { prev: null, next: null }
    const idx = allProjects.findIndex((item) => item.slug === project.slug)
    if (idx === -1) return { prev: null, next: null }
    return {
      prev: idx > 0 ? allProjects[idx - 1] : null,
      next: idx < allProjects.length - 1 ? allProjects[idx + 1] : null,
    }
  }, [project, allProjects])

  const projectSchema = useMemo(() => {
    if (!project) return null
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CreativeWork',
          '@id': `${SITE_URL}/project/${project.slug}#casestudy`,
          name: project.title,
          description: project.description || project.about?.solution,
          url: `${SITE_URL}/project/${project.slug}`,
          image: project.images?.[0],
          creator: {
            '@id': `${SITE_URL}/#organization`,
          },
          keywords: (project.tags || []).join(', '),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${SITE_URL}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Projects',
              item: `${SITE_URL}/projects`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: project.title,
              item: `${SITE_URL}/project/${project.slug}`,
            },
          ],
        },
      ],
    }
  }, [project])

  usePageSeo({
    titleId: project
      ? `${project.title}: Studi Kasus ${project.category || 'Digital'} | Grove`
      : 'Studi Kasus Proyek | Grove',
    titleEn: project
      ? `${project.title}: ${project.category || 'Software'} Case Study | Grove`
      : 'Project Case Study | Grove',
    descriptionId:
      project?.description ||
      project?.about?.solution ||
      'Pelajari bagaimana Grove merancang dan mengembangkan solusi aplikasi web serta mobile berkinerja tinggi.',
    descriptionEn:
      project?.description ||
      project?.about?.solution ||
      'Discover how Grove engineered a scalable web and mobile product solution for measurable business impact.',
    path: project?.slug ? `/project/${project.slug}` : '/projects',
    image: project?.images?.[0],
    noindex: !project,
    schema: projectSchema,
  })

  // Same light theme + smooth scrolling as the landing page.
  useEffect(() => {
    const html = document.documentElement
    const hadDarkMode = html.classList.contains('dark')

    html.classList.remove('dark')
    const stopSmoothScroll = startSmoothScroll()

    return () => {
      stopSmoothScroll()
      if (hadDarkMode) html.classList.add('dark')
    }
  }, [])

  // Every project starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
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

            {/* Veltro Editorial Body Sections (max-w-[1320px] matching Veltro 1296px inner width) */}
            <Container className="max-w-[1320px] px-4 sm:px-6 lg:px-8 space-y-20 sm:space-y-24 lg:space-y-28">
              <ProjectsOverview
                title={project.title}
                category={project.category}
                about={project.about}
              />
              <ProjectsFooterNav
                prev={adjacentProjects.prev}
                next={adjacentProjects.next}
              />
            </Container>
          </div>
        ) : apiLoading ? (
          <Container className="max-w-7xl px-4 sm:px-8 lg:px-10 py-24 text-center text-forest/60">
            Loading project...
          </Container>
        ) : (
          <Container className="max-w-7xl px-4 sm:px-8 lg:px-10">
            <ProjectNotFound />
          </Container>
        )}
      </main>
    </UserLayout>
  )
}
