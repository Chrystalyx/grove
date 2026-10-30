import React, { useState, useMemo, useEffect } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import 'lenis/dist/lenis.css'
import { startSmoothScroll } from '@/components/user'
import { Container } from '@/components/user/shared'
import UserLayout from '@/components/user/layouts/userLayouts'
import { projects as registeredProjects } from '@/data/projects'
import { cn } from '@/lib/utils'
import { projectService } from '@/services/index'
import useApi from '@/hooks/useApi'

// Comprehensive catalog matching the reference design layout & tech tags
const ALL_PROJECTS = [
  {
    id: 1,
    title: 'AI-Based Task Automation Platform',
    category: 'Development',
    tags: ['Python', 'SaaS', 'AWS', 'AI'],
    slug: 'visionai-studio',
    year: '2025',
  },
  {
    id: 2,
    title: 'Health & Wellness App',
    category: 'Design',
    tags: ['Flutter', 'UX Design', 'Firebase'],
    slug: 'medicare-connect',
    year: '2024',
  },
  {
    id: 3,
    title: 'Legacy System Revamp',
    category: 'Development',
    tags: ['Cloud', 'Web App', 'DevOps'],
    slug: 'routeiq-logistics',
    year: '2024',
  },
  {
    id: 4,
    title: 'Digital Wallet & Payment System',
    category: 'Development',
    tags: ['Fintech', 'Security', 'Blockchain'],
    slug: 'pulse-mobile-banking',
    year: '2024',
  },
  {
    id: 5,
    title: 'Predictive Analytics for eCommerce',
    category: 'Retail',
    tags: ['eCommerce', 'Big Data', 'AI'],
    slug: 'shoplane-commerce',
    year: '2023',
  },
  {
    id: 6,
    title: 'Smart Home Control Center',
    category: 'Design',
    tags: ['IoT', 'UX/UI', 'Automation'],
    slug: 'finora-dashboard',
    year: '2023',
  },
  {
    id: 7,
    title: 'Finora Institutional Capital Portal',
    category: 'Development',
    tags: ['FinTech', 'React', 'Analytics', 'Enterprise'],
    slug: 'finora-dashboard',
    year: '2024',
  },
  {
    id: 8,
    title: 'Omnichannel Retail Ecosystem',
    category: 'Retail',
    tags: ['Next.js', 'Stripe', 'GraphQL', 'Cloud'],
    slug: 'shoplane-commerce',
    year: '2024',
  },
  {
    id: 9,
    title: 'Autonomous Route & Fleet Optimizer',
    category: 'Development',
    tags: ['Maps API', 'Fleet AI', 'Node.js', 'DevOps'],
    slug: 'routeiq-logistics',
    year: '2024',
  },
  {
    id: 10,
    title: 'Cross-Border Telehealth Network',
    category: 'Design',
    tags: ['Healthcare', 'WebRTC', 'HIPAA', 'Mobile'],
    slug: 'medicare-connect',
    year: '2023',
  },
  {
    id: 11,
    title: 'Next-Gen Mobile Banking Suite',
    category: 'Development',
    tags: ['Fintech', 'iOS/Android', 'Biometrics', 'Microservices'],
    slug: 'pulse-mobile-banking',
    year: '2024',
  },
  {
    id: 12,
    title: 'Computer Vision Quality Inspection',
    category: 'Development',
    tags: ['Machine Learning', 'Python', 'Edge Computing', 'Robotics'],
    slug: 'visionai-studio',
    year: '2025',
  },
]

const CATEGORIES = ['All Works', 'Development', 'Retail', 'Design']
const ITEMS_PER_PAGE = 6

export default function ProjectsPage() {
  const { t, i18n } = useTranslation()
  const [selectedCategory, setSelectedCategory] = useState('All Works')
  const [currentPage, setCurrentPage] = useState(1)

  // Initialize Lenis smooth scroll and update document title
  useEffect(() => {
    window.scrollTo(0, 0)
    const prevTitle = document.title
    document.title = 'Explore Our Work Across Industries — Grove'
    const stopScroll = startSmoothScroll()

    return () => {
      stopScroll()
      document.title = prevTitle
    }
  }, [])

  const { data: apiData } = useApi(
    () => projectService.getProjects({ status: 'published' }),
    { deps: [] }
  )

  const activeProjectsList = useMemo(() => {
    const list = apiData?.data?.projects || apiData?.projects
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
                <span>Our Works</span>
                <span className="h-10 w-px bg-forest/20" />
              </div>
              <div className="flex flex-col items-center gap-2.5 pt-2">
                <a
                  href="#home"
                  aria-label="Grove Facebook"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-xs text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <span className="font-serif font-bold text-xs">f</span>
                </a>
                <a
                  href="#home"
                  aria-label="Grove X / Twitter"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-xs text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <span className="font-sans font-bold text-[11px]">𝕏</span>
                </a>
                <a
                  href="#home"
                  aria-label="Grove Instagram"
                  className="flex size-8 items-center justify-center rounded-full border border-forest/15 text-xs text-forest/70 transition-all hover:border-forest hover:bg-forest hover:text-lime-300"
                >
                  <span className="font-serif text-xs">in</span>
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
                Home
              </a>
              <span className="text-forest/35">→</span>
              <span className="font-semibold text-forest">Projects</span>
            </nav>

            {/* Header Content */}
            <div className="mt-8 max-w-4xl lg:pr-24">
              <h1 className="text-3xl font-bold tracking-tight text-forest sm:text-5xl lg:text-6xl lg:leading-[1.12]">
                Explore Our Work Across
                <br />
                Industries and Mediums
              </h1>

              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-forest/70 sm:text-sm">
                Selected Projects (2013-2026)
              </p>

              {/* Quote block with accent line */}
              <div className="mt-6 flex items-start gap-4 border-l-2 border-forest/35 py-1 pl-4 sm:pl-5">
                <p className="text-xs text-forest/70 italic sm:text-sm md:text-base leading-relaxed">
                  Where imagination meets execution, and concepts turn into powerful experiences.
                </p>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mt-12 flex flex-wrap items-center gap-2.5 sm:mt-16 sm:gap-3">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategorySelect(category)}
                  className={cn(
                    'rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer',
                    isActive
                      ? 'bg-lime-400/35 border border-lime-500/80 text-forest font-semibold shadow-xs'
                      : 'border border-forest/15 bg-white text-forest/70 hover:border-forest/40 hover:text-forest hover:bg-forest/5',
                  )}
                >
                  {category}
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
                  onKeyDown={(e) => e.key === 'Enter' && navigateToProject(project.slug)}
                  tabIndex={0}
                  role="button"
                  className="group flex flex-col justify-between gap-4 py-7 transition-all duration-300 hover:bg-forest/[0.02] sm:flex-row sm:items-center sm:gap-6 sm:py-8 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 rounded-xl px-2 sm:px-4 -mx-2 sm:-mx-4"
                >
                  {/* Left: Title */}
                  <div className="min-w-0 sm:max-w-[42%] lg:max-w-[46%]">
                    <h2 className="text-lg font-bold text-forest transition-colors duration-200 group-hover:text-emerald-700 sm:text-xl md:text-2xl">
                      {project.title}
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
                    <span
                      aria-hidden="true"
                      className="flex size-10 items-center justify-center rounded-full border border-forest/20 text-forest transition-all duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-lime-300 group-hover:rotate-45 sm:size-11"
                    >
                      <ArrowUpRight className="size-4.5 sm:size-5 transition-transform" />
                    </span>
                  </div>
                </article>
              ))
            ) : (
              <div className="py-20 text-center">
                <p className="text-forest/60">Tidak ada proyek dalam kategori ini.</p>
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
                <span>Prev</span>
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
                <span>Next</span>
                <ChevronRight className="size-4" />
              </button>
            </nav>
          )}
        </Container>
      </main>
    </UserLayout>
  )
}
