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
import { usePageSeo, SITE_URL } from '@/lib/seo'

/**
 * User Blog Page
 * Displays the Grove Blog & Engineering Notes using the reusable Blog120 component
 * wrapped in UserLayout with breadcrumbs, interactive category filters, and pagination.
 */
export default function BlogPage() {
  const { t, i18n } = useTranslation()
  const isEn = (i18n.language || 'id').toLowerCase().startsWith('en')

  const { data: apiData } = useApi(
    () => blogService.getBlogs({ status: 'published' }),
    { deps: [] }
  )

  const dynamicPosts = useMemo(() => {
    const list = apiData?.data?.blogs || apiData?.blogs
    if (Array.isArray(list) && list.length > 0) {
      return list.map((b) => {
        const localized = isEn ? b.translations?.en : b.translations?.id
        const displayTitle = localized?.title || b.title
        const displaySummary = localized?.summary || b.summary
        return {
          id: b.id,
          title: displayTitle,
          summary: displaySummary,
          href: `/blog/${encodeURIComponent(b.slug || b.id)}`,
          image: {
            src: b.coverImage || '/hero-building.png',
            alt: displayTitle,
          },
          category: b.category,
          date: b.createdAt
            ? new Date(b.createdAt).toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })
            : 'Recent',
          readTime: b.readTime || '5 min',
          cta: t('blogPage.readArticle', 'Read article'),
        }
      })
    }
    return DEFAULT_BLOG_POSTS
  }, [apiData, t, isEn])

  const blogSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': `${SITE_URL}/blog#blog`,
      name: 'Grove Engineering & Digital Product Blog',
      url: `${SITE_URL}/blog`,
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
    }),
    [],
  )

  usePageSeo({
    titleId: 'Artikel Pembuatan & Redesign Website, Aplikasi Mobile | Blog Grove',
    titleEn: 'Web Development, Website Redesign & Mobile Insights | Grove',
    descriptionId:
      'Baca panduan teknis, redesign UI/UX, serta praktik terbaik pengembangan website dan aplikasi mobile dari tim engineer Grove.',
    descriptionEn:
      'Read engineering articles on custom web development, website redesign, native mobile apps, and digital product design from the Grove team.',
    path: '/blog',
    schema: blogSchema,
  })

  // Initialize Lenis smooth scroll
  useEffect(() => {
    window.scrollTo(0, 0)
    const stopScroll = startSmoothScroll()

    return () => {
      stopScroll()
    }
  }, [])

  return (
    <UserLayout>
      <main id="blog-section" className="relative min-h-screen bg-white pt-28 pb-20 sm:pt-36 sm:pb-28">
        <Container className="relative">
          {/* Side Social / "Journal" rail */}
          <div className="relative">
            {/* Desktop Vertical "Journal" Side rail */}
            <aside
              aria-label="Grove Social Media"
              className="pointer-events-auto absolute right-0 top-0 hidden flex-col items-center gap-6 lg:flex"
            >
              <div className="flex items-center gap-3 [writing-mode:vertical-rl] text-xs font-semibold uppercase tracking-widest text-forest/70">
                <span>{t('blogPage.sideRail', 'Grove Journal')}</span>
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
          </div>
        </Container>

        {/* Reusable Blog Block Component */}
        <Blog
          posts={dynamicPosts}
          eyebrow={t('blogPage.eyebrow', 'Grove Insights & Perspectives')}
          heading={t('blogPage.heading', 'Engineering, Design & Digital Craft')}
          description={t(
            'blogPage.description',
            'Reflections on building world-class products, website redesign, design systems, and team craft from our engineers and designers.',
          )}
          showSearch={true}
          showPagination={true}
          itemsPerPage={6}
          className="py-6 sm:py-10 lg:py-12"
        />
      </main>
    </UserLayout>
  )
}
