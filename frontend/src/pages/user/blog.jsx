import React, { useEffect, useMemo } from 'react'
import { blogService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { DEFAULT_BLOG_POSTS } from '@/components/user/blog/blogPage/blogData'
import { useTranslation } from 'react-i18next'
import 'lenis/dist/lenis.css'
import { startSmoothScroll } from '@/components/user'
import { Container } from '@/components/user/shared'
import UserLayout from '@/components/user/layouts/userLayouts'
import { Blog } from '@/components/user/blog/blogPage'

/**
 * User Blog Page
 * Displays the Grove Blog & Engineering Notes using the reusable Blog120 component
 * wrapped in UserLayout with breadcrumbs, interactive category filters, and pagination.
 */
export default function BlogPage() {
  const { t } = useTranslation()

  // Initialize Lenis smooth scroll and update document title
  useEffect(() => {
    window.scrollTo(0, 0)
    const prevTitle = document.title
    document.title = 'Blog & Insights — Grove'
    const stopScroll = startSmoothScroll()

    return () => {
      stopScroll()
      document.title = prevTitle
    }
  }, [])

  const { data: apiData } = useApi(
    () => blogService.getBlogs({ status: 'published' }),
    { deps: [] }
  )

  const dynamicPosts = useMemo(() => {
    const list = apiData?.data?.blogs || apiData?.blogs
    if (Array.isArray(list) && list.length > 0) {
      return list.map((b) => ({
        id: b.id,
        title: b.title,
        summary: b.summary,
        href: `#blog/${b.slug || b.id}`,
        image: {
          src: b.coverImage || '/hero-building.png',
          alt: b.title,
        },
        category: b.category,
        date: b.createdAt
          ? new Date(b.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })
          : 'Recent',
        readTime: b.readTime || '5 min',
        author: b.authorName,
        avatar: {
          src: b.authorAvatar || 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp',
          alt: b.authorName,
          initials: b.authorName
            ? b.authorName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
            : 'GS',
        },
        cta: 'Read article',
      }))
    }
    return DEFAULT_BLOG_POSTS
  }, [apiData])

  return (
    <UserLayout>
      <main id="blog-section" className="relative min-h-screen bg-white pt-28 pb-20 sm:pt-36 sm:pb-28">
        <Container className="relative">
          {/* Top Breadcrumb & Side Social / "Insights" rail */}
          <div className="relative">
            {/* Desktop Vertical "Journal" Side rail */}
            <aside
              aria-hidden="true"
              className="pointer-events-auto absolute right-0 top-0 hidden flex-col items-center gap-6 lg:flex"
            >
              <div className="flex items-center gap-3 [writing-mode:vertical-rl] text-xs font-semibold uppercase tracking-widest text-forest/70">
                <span>Grove Journal</span>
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
              <span className="font-semibold text-forest">Blog</span>
            </nav>
          </div>
        </Container>

        {/* Reusable Blog Block Component */}
        <Blog
          posts={dynamicPosts}
          eyebrow="Grove Insights & Perspectives"
          heading="Engineering, Design & Digital Craft"
          description="Reflections on building world-class products, scalable cloud architecture, design systems, and team craft from our engineers and designers."
          showSearch={true}
          showPagination={true}
          itemsPerPage={6}
          className="py-6 sm:py-10 lg:py-12"
        />
      </main>
    </UserLayout>
  )
}
