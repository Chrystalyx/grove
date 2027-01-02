import React, { useState, useMemo, useEffect, useRef } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import 'lenis/dist/lenis.css'
import { startSmoothScroll } from '@/components/user'
import { Container, RemoteImage } from '@/components/user/shared'
import UserLayout from '@/components/user/layouts/userLayouts'
import { cn } from '@/lib/utils'
import { projectService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { usePageSeo, SITE_URL } from '@/lib/seo'

const CATEGORIES = [
  { value: 'All Works', labelKey: 'projectPage.catAll' },
  { value: 'Development', labelKey: 'projectPage.catDevelopment' },
  { value: 'Retail', labelKey: 'projectPage.catRetail' },
  { value: 'Design', labelKey: 'projectPage.catDesign' },
]
const ITEMS_PER_PAGE = 6

export default function ProjectsPage() {
  const { t, i18n } = useTranslation()
  const activeLang = String(i18n.language || 'id').toLowerCase().startsWith('en') ? 'en' : 'id'
  const [selectedCategory, setSelectedCategory] = useState('All Works')
  const [currentPage, setCurrentPage] = useState(1)
  const [hoveredProject, setHoveredProject] = useState(null)
  const previewRef = useRef(null)
  const targetPosRef = useRef({ x: 0, y: 0 })
  const currentPosRef = useRef({ x: 0, y: 0, rot: 3 })

  const { data: apiData } = useApi(
    () => projectService.getProjects({ status: 'published' }),
    { deps: [] }
  )

  const activeProjectsList = useMemo(() => {
    const list = apiData?.data?.projects || apiData?.projects
    if (Array.isArray(list) && list.length > 0) {
      return list.map((p) => {
        const tr =
          p.translations && typeof p.translations === 'object'
            ? p.translations[activeLang] || {}
            : {}
        return {
          id: p.id,
          title: p.title,
          category: p.category || 'Development',
          slug: p.slug,
          year: tr.duration || p.duration || '2026',
          image:
            p.coverImage ||
            (Array.isArray(p.galleryImages) ? p.galleryImages[0] : null) ||
            '/hero-building.png',
        }
      })
    }
    return []
  }, [apiData, activeLang])

  const projectsSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${SITE_URL}/projects#collection`,
      name: 'Portofolio Proyek Web & Aplikasi Mobile Grove',
      url: `${SITE_URL}/projects`,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: activeProjectsList.map((proj, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: proj.title,
          url: `${SITE_URL}/project/${proj.slug}`,
        })),
      },
    }),
    [activeProjectsList],
  )

  usePageSeo({
    titleId: 'Portofolio Jasa Pembuatan Website & Aplikasi Mobile | Grove',
    titleEn: 'Software & Mobile App Case Studies | Grove',
    descriptionId:
      'Jelajahi studi kasus dan portofolio Grove dalam pembuatan website enterprise, aplikasi mobile iOS & Android, fintech, e-commerce, dan sistem AI.',
    descriptionEn:
      'Explore Grove case studies across fintech, e-commerce, healthcare, logistics, and AI. See how we build scalable web platforms and mobile applications.',
    path: '/projects',
    schema: projectsSchema,
  })

  // Initialize Lenis smooth scroll
  useEffect(() => {
    window.scrollTo(0, 0)
    const stopScroll = startSmoothScroll()
    return () => {
      stopScroll()
    }
  }, [])

  // Filter projects by active category
  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All Works') {
      return activeProjectsList
    }
    return activeProjectsList.filter(
      (item) => item.category.toLowerCase() === selectedCategory.toLowerCase(),
    )
  }, [selectedCategory, activeProjectsList])

  // Reset to first page when category changes
  const handleCategorySelect = (category) => {
    setSelectedCategory(category)
    setCurrentPage(1)
  }

  // Calculate pagination slice
  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / ITEMS_PER_PAGE))
  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    return filteredProjects.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredProjects, currentPage])

  // Smooth 60fps cursor-following animation for the floating project preview image
  useEffect(() => {
    let rafId = 0
    const tick = () => {
      const el = previewRef.current
      if (el) {
        const cur = currentPosRef.current
        const tgt = targetPosRef.current
        const dx = tgt.x - cur.x
        const dy = tgt.y - cur.y
        cur.x += dx * 0.14
        cur.y += dy * 0.14
        const targetRot = Math.max(-8, Math.min(8, dx * 0.15)) + 3
        cur.rot += (targetRot - cur.rot) * 0.12
        el.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${cur.rot.toFixed(2)}deg)`
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const handleRowMouseEnter = (project, e) => {
    const x = e.clientX
    const y = e.clientY
    targetPosRef.current = { x, y }
    if (!hoveredProject) {
      currentPosRef.current = { x, y, rot: 3 }
    }
    setHoveredProject(project)
  }

  const handleListMouseMove = (e) => {
    targetPosRef.current = { x: e.clientX, y: e.clientY }
  }

  const navigateToProject = (slug) => {
    window.location.hash = `#project/${slug}`
  }

  return (
    <UserLayout>
      <main className="relative min-h-screen bg-white pt-28 pb-24 sm:pt-36 sm:pb-32">
        <Container className="relative">
          {/* Side Social / "Our Works" rail */}
          <div className="relative">
            {/* Desktop Vertical "Our Works" Side rail */}
            <aside
              aria-label="Grove Social Media"
              className="pointer-events-auto absolute right-0 top-0 hidden flex-col items-center gap-6 lg:flex"
            >
              <div className="flex items-center gap-3 [writing-mode:vertical-rl] text-xs font-semibold uppercase tracking-widest text-forest/70">
                <span>{t('projectPage.sideRail', 'Our Works')}</span>
                <span className="h-10 w-px bg-forest/20" />
              </div>
              <div className="flex flex-col items-center gap-2.5 pt-2">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Grove Instagram"
                  title="Instagram"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://www.threads.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Grove Threads"
                  title="Threads"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221Z" />
                  </svg>
                </a>
                <a
                  href="https://www.tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Grove TikTok"
                  title="TikTok"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.7a8.18 8.18 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.13z" />
                  </svg>
                </a>
              </div>
            </aside>

            {/* Header Content */}
            <div className="max-w-4xl lg:pr-24">
              <h1 className="text-3xl font-bold tracking-tight text-forest sm:text-5xl lg:text-6xl lg:leading-[1.12]">
                {t('projectPage.title', 'Explore Our Work Across Industries and Mediums')}
              </h1>

              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-forest/70 sm:text-sm">
                {t('projectPage.subtitle', 'Selected Projects (2013-2026)')}
              </p>

              {/* Quote block with accent line */}
              <div className="mt-6 flex items-start gap-4 border-l-2 border-forest/35 py-1 pl-4 sm:pl-5">
                <p className="text-xs text-forest/70 italic sm:text-sm md:text-base leading-relaxed">
                  {t(
                    'projectPage.quote',
                    'Where imagination meets execution, and concepts turn into powerful digital experiences.',
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mt-12 flex flex-wrap items-center gap-2.5 sm:mt-16 sm:gap-3">
            {CATEGORIES.map(({ value, labelKey }) => {
              const isActive = selectedCategory === value
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleCategorySelect(value)}
                  className={cn(
                    'rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer',
                    isActive
                      ? 'bg-lime-400/35 border border-lime-500/80 text-forest font-semibold shadow-xs'
                      : 'border border-forest/15 bg-white text-forest/70 hover:border-forest/40 hover:text-forest hover:bg-forest/5',
                  )}
                >
                  {t(labelKey, value)}
                </button>
              )
            })}
          </div>

          {/* Projects List Rows */}
          <section
            aria-label="Project Listings"
            onMouseMove={handleListMouseMove}
            onMouseLeave={() => setHoveredProject(null)}
            className="mt-10 divide-y divide-forest/10 border-y border-forest/10"
          >
            {paginatedProjects.length > 0 ? (
              paginatedProjects.map((project) => (
                <article
                  key={project.id}
                  onClick={() => navigateToProject(project.slug)}
                  onMouseEnter={(e) => handleRowMouseEnter(project, e)}
                  className="group relative flex flex-col justify-between gap-4 py-7 transition-all duration-300 hover:bg-forest/[0.02] sm:flex-row sm:items-center sm:gap-6 sm:py-8 cursor-pointer rounded-xl px-2 sm:px-4 -mx-2 sm:-mx-4"
                >
                  {/* Left: Crawl-friendly Anchor Title */}
                  <div className="min-w-0 sm:max-w-[55%] lg:max-w-[52%]">
                    <h2 className="text-lg font-bold text-forest transition-colors duration-200 group-hover:text-emerald-700 sm:text-xl md:text-2xl">
                      <a
                        href={`#project/${project.slug}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          navigateToProject(project.slug)
                        }}
                        className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 rounded-md"
                      >
                        {project.title}
                      </a>
                    </h2>
                  </div>

                  {/* Right: Arrow Button */}
                  <div className="flex justify-end sm:w-16">
                    <a
                      href={`#project/${project.slug}`}
                      aria-label={project.title}
                      onClick={(e) => {
                        e.stopPropagation()
                        navigateToProject(project.slug)
                      }}
                      className="flex size-10 items-center justify-center rounded-full border border-forest/20 text-forest transition-all duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-lime-300 group-hover:rotate-45 sm:size-11"
                    >
                      <ArrowUpRight className="size-4.5 sm:size-5 transition-transform" />
                    </a>
                  </div>
                </article>
              ))
            ) : (
              <div className="py-20 text-center">
                <p className="text-forest/60">
                  {t('projectPage.emptyCategory', 'Tidak ada proyek dalam kategori ini.')}
                </p>
              </div>
            )}
          </section>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <nav
              aria-label="Projects pagination"
              className="mt-12 flex items-center justify-center gap-3 sm:mt-16 sm:gap-4"
            >
              {/* Prev Button */}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 rounded-full bg-zinc-700 px-4 py-2 text-xs font-medium text-white transition-all hover:bg-forest disabled:opacity-30 disabled:pointer-events-none sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer shadow-xs"
              >
                <ChevronLeft className="size-4" />
                <span>{t('projectPage.prevPage', 'Prev')}</span>
              </button>

              {/* Page Number Buttons */}
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => {
                  const isCurrent = currentPage === pageNumber
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setCurrentPage(pageNumber)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={cn(
                        'flex size-8 items-center justify-center rounded-full text-xs font-semibold transition-all sm:size-9 sm:text-sm cursor-pointer',
                        isCurrent
                          ? 'bg-lime-400 text-forest shadow-xs'
                          : 'text-forest/70 hover:bg-forest/5 hover:text-forest',
                      )}
                    >
                      {pageNumber}
                    </button>
                  )
                })}
              </div>

              {/* Next Button */}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white transition-all hover:bg-forest-soft disabled:opacity-30 disabled:pointer-events-none sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer shadow-xs"
              >
                <span>{t('projectPage.nextPage', 'Next')}</span>
                <ChevronRight className="size-4" />
              </button>
            </nav>
          )}
        </Container>

        {/* Cursor-Following Floating Project Preview (Desktop/Tablet) */}
        <div
          ref={previewRef}
          aria-hidden="true"
          className={cn(
            'pointer-events-none fixed left-0 top-0 z-50 hidden md:block w-60 lg:w-72 aspect-4/3 overflow-hidden rounded-2xl bg-zinc-100 shadow-2xl ring-1 ring-forest/10 will-change-transform transition-opacity duration-200 ease-out',
            hoveredProject?.image ? 'opacity-100' : 'opacity-0',
          )}
        >
          {hoveredProject?.image && (
            <RemoteImage
              key={hoveredProject.id}
              src={hoveredProject.image}
              alt=""
              priority
              className="size-full object-cover object-center"
            />
          )}
        </div>
      </main>
    </UserLayout>
  )
}
