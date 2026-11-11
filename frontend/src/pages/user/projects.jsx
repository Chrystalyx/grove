import React, { useState, useMemo, useEffect } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import 'lenis/dist/lenis.css'
import { startSmoothScroll } from '@/components/user'
import { Container } from '@/components/user/shared'
import UserLayout from '@/components/user/layouts/userLayouts'
import { cn } from '@/lib/utils'
import { projectService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { usePageSeo, SITE_URL } from '@/lib/seo'

// Comprehensive catalog matching the reference design layout & tech tags (unique slugs per project)
const ALL_PROJECTS = [
  {
    id: 1,
    title: 'VisionAI Studio: AI-Based Task Automation Platform',
    category: 'Development',
    tags: ['Python', 'SaaS', 'AWS', 'AI'],
    slug: 'visionai-studio',
    year: '2025',
  },
  {
    id: 2,
    title: 'MediCare Connect: Telehealth & Wellness App',
    category: 'Design',
    tags: ['Flutter', 'UX Design', 'Firebase', 'Healthcare'],
    slug: 'medicare-connect',
    year: '2024',
  },
  {
    id: 3,
    title: 'RouteIQ Logistics: Autonomous Fleet & Cloud Revamp',
    category: 'Development',
    tags: ['Cloud', 'Web App', 'Maps API', 'DevOps'],
    slug: 'routeiq-logistics',
    year: '2024',
  },
  {
    id: 4,
    title: 'Pulse Mobile Banking: Digital Wallet & Payment Suite',
    category: 'Development',
    tags: ['Fintech', 'iOS/Android', 'Biometrics', 'Security'],
    slug: 'pulse-mobile-banking',
    year: '2024',
  },
  {
    id: 5,
    title: 'Shoplane Commerce: Omnichannel Retail & Predictive Analytics',
    category: 'Retail',
    tags: ['Next.js', 'eCommerce', 'Stripe', 'Big Data'],
    slug: 'shoplane-commerce',
    year: '2024',
  },
  {
    id: 6,
    title: 'Finora Dashboard: Institutional Capital & Analytics Portal',
    category: 'Development',
    tags: ['FinTech', 'React', 'Analytics', 'Enterprise'],
    slug: 'finora-dashboard',
    year: '2024',
  },
]

const CATEGORIES = [
  { value: 'All Works', labelKey: 'projectPage.catAll' },
  { value: 'Development', labelKey: 'projectPage.catDevelopment' },
  { value: 'Retail', labelKey: 'projectPage.catRetail' },
  { value: 'Design', labelKey: 'projectPage.catDesign' },
]
const ITEMS_PER_PAGE = 6

export default function ProjectsPage() {
  const { t } = useTranslation()
  const [selectedCategory, setSelectedCategory] = useState('All Works')
  const [currentPage, setCurrentPage] = useState(1)

  const { data: apiData } = useApi(
    () => projectService.getProjects({ status: 'published' }),
    { deps: [] }
  )

  const activeProjectsList = useMemo(() => {
    const list = apiData?.data?.projects || apiData?.blogs || apiData?.projects
    if (Array.isArray(list) && list.length > 0) {
      return list.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        tags: Array.isArray(p.tags) ? p.tags : [],
        slug: p.slug,
        year: p.duration || '2026',
      }))
    }
    return ALL_PROJECTS
  }, [apiData])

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

  const navigateToProject = (slug) => {
    window.location.hash = `#project/${slug}`
  }

  return (
    <UserLayout>
      <main className="relative min-h-screen bg-white pt-28 pb-24 sm:pt-36 sm:pb-32">
        <Container className="relative">
          {/* Top Breadcrumb & Side Social / "Our Works" rail */}
          <div className="relative">
            {/* Desktop Vertical "Our Works" Side rail */}
            <aside
              aria-hidden="true"
              className="pointer-events-auto absolute right-0 top-0 hidden flex-col items-center gap-6 lg:flex"
            >
              <div className="flex items-center gap-3 [writing-mode:vertical-rl] text-xs font-semibold uppercase tracking-widest text-forest/70">
                <span>{t('projectPage.sideRail', 'Our Works')}</span>
                <span className="h-10 w-px bg-forest/20" />
              </div>
              <div className="flex flex-col items-center gap-2.5 pt-2">
                <a
                  href="#contact"
                  aria-label="Contact Grove"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-xs text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <span className="font-user-heading font-bold text-xs">f</span>
                </a>
                <a
                  href="#contact"
                  aria-label="Grove X / Twitter"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-xs text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <span className="font-user-heading font-bold text-[11px]">𝕏</span>
                </a>
                <a
                  href="#contact"
                  aria-label="Grove LinkedIn"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-xs text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <span className="font-user-heading font-semibold text-xs">in</span>
                </a>
              </div>
            </aside>

            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-medium text-forest/60 sm:text-sm"
            >
              <a
                href="#home"
                className="transition-colors hover:text-forest"
              >
                {t('projectPage.home', 'Home')}
              </a>
              <span className="text-forest/35">→</span>
              <span className="font-semibold text-forest">{t('projectPage.projects', 'Projects')}</span>
            </nav>

            {/* Header Content */}
            <div className="mt-8 max-w-4xl lg:pr-24">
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
            className="mt-10 divide-y divide-forest/10 border-y border-forest/10"
          >
            {paginatedProjects.length > 0 ? (
              paginatedProjects.map((project) => (
                <article
                  key={project.id}
                  onClick={() => navigateToProject(project.slug)}
                  className="group flex flex-col justify-between gap-4 py-7 transition-all duration-300 hover:bg-forest/[0.02] sm:flex-row sm:items-center sm:gap-6 sm:py-8 cursor-pointer rounded-xl px-2 sm:px-4 -mx-2 sm:-mx-4"
                >
                  {/* Left: Crawl-friendly Anchor Title */}
                  <div className="min-w-0 sm:max-w-[42%] lg:max-w-[46%]">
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

                  {/* Middle: Tech tags */}
                  <div className="flex flex-wrap items-center gap-2 sm:justify-center">
                    {project.tags.map((tag, tagIndex) => (
                      <span
                        key={tagIndex}
                        className="rounded-full border border-forest/15 bg-white px-3.5 py-1 text-[11px] font-medium text-forest/75 shadow-2xs transition-all duration-200 group-hover:border-forest/35 sm:text-xs"
                      >
                        {tag}
                      </span>
                    ))}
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
      </main>
    </UserLayout>
  )
}
