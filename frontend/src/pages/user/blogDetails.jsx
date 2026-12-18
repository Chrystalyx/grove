import React, { useEffect, useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { blogService } from '@/services/index'
import useApi from '@/hooks/useApi'
import "lenis/dist/lenis.css"
import { startSmoothScroll } from "@/components/user"
import UserLayout from '@/components/user/layouts/userLayouts'
import { BlogDetails, getArticleById } from "@/components/user/blog/blogDetails"
import { usePageSeo, SITE_URL } from '@/lib/seo'

/** Reads the article id, slug, or title from the current hash or pathname */
function useArticleId() {
  const read = () => {
    const decodedHash = decodeURIComponent(window.location.hash || "")
    const cleanHash = decodedHash
      .replace(/^#\/?(blog-details|blog-detail|blog)[\s\-_/]*/i, "")
      .split("?")[0]
      .trim()
    if (cleanHash && !["home", "projects", "blog", "contact"].includes(cleanHash.toLowerCase())) {
      return cleanHash
    }
    const pathMatch = (window.location.pathname || "").match(/^\/blog\/([^/?#]+)/i)
    if (pathMatch && pathMatch[1]) {
      return decodeURIComponent(pathMatch[1]).trim()
    }
    return "default"
  }

  const [id, setId] = useState(read)

  useEffect(() => {
    const onLocationChange = () => setId(read())
    window.addEventListener("hashchange", onLocationChange)
    window.addEventListener("popstate", onLocationChange)
    return () => {
      window.removeEventListener("hashchange", onLocationChange)
      window.removeEventListener("popstate", onLocationChange)
    }
  }, [])

  return id
}

/**
 * User BlogDetails Page
 * Displays the full blog post detail matching the reference design layout,
 * wrapped in UserLayout with Lenis smooth scroll and responsive typography.
 */
export default function BlogDetailsPage() {
  const { i18n } = useTranslation()
  const isEn = (i18n.language || 'id').toLowerCase().startsWith('en')
  const articleId = useArticleId()
  const localArticle = getArticleById(articleId)

  const { data: apiData, loading: apiLoading } = useApi(
    () => (articleId && articleId !== 'default' ? blogService.getBlogBySlug(articleId) : null),
    { deps: [articleId] }
  )

  const article = useMemo(() => {
    // Live database is authoritative single source of truth
    const b = apiData?.data || apiData
    if (!b || !b.title) {
      if (apiLoading && articleId && articleId !== 'default') return null
      return articleId === 'default' ? localArticle || null : null
    }
    const localized = isEn ? b.translations?.en : b.translations?.id
    const displayTitle = localized?.title || b.title
    const displaySummary = localized?.summary || b.summary || ''
    const displaySections =
      Array.isArray(localized?.sections) && localized.sections.length > 0
        ? localized.sections
        : Array.isArray(b.sections)
          ? b.sections
          : []
    return {
      id: b.slug || b.id,
      title: displayTitle,
      summary: displaySummary,
      date: b.createdAt
        ? new Date(b.createdAt).toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })
        : 'Recent',
      isoDate: b.createdAt || new Date().toISOString(),
      readTime: b.readTime || '5 min read',
      heroImage: {
        src: b.coverImage || '/hero-building.png',
        alt: displayTitle,
      },
      sections: displaySections,
    }
  }, [localArticle, apiData, apiLoading, articleId, isEn])

  const articleSlug = article?.id || articleId || 'default'

  const articleSchema = useMemo(() => {
    if (!article?.title) return null
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          '@id': `${SITE_URL}/blog/${articleSlug}#article`,
          headline: article.title,
          description:
            article.summary ||
            article.sections?.[0]?.paragraphs?.[0] ||
            `${article.title} - Artikel teknis dari tim rekayasa perangkat lunak Grove.`,
          image: article.heroImage?.src?.startsWith('http')
            ? article.heroImage.src
            : `${SITE_URL}${article.heroImage?.src || '/hero-building.png'}`,
          author: {
            '@type': 'Person',
            name: article.author?.name || 'Grove Engineering Team',
          },
          publisher: {
            '@id': `${SITE_URL}/#organization`,
          },
          mainEntityOfPage: `${SITE_URL}/blog/${articleSlug}`,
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
              name: 'Blog',
              item: `${SITE_URL}/blog`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: article.title,
              item: `${SITE_URL}/blog/${articleSlug}`,
            },
          ],
        },
      ],
    }
  }, [article, articleSlug])

  usePageSeo({
    titleId: article?.title ? `${article.title} | Grove` : 'Artikel Blog | Grove',
    titleEn: article?.title ? `${article.title} | Grove` : 'Blog Article | Grove',
    descriptionId:
      article?.summary ||
      article?.sections?.[0]?.paragraphs?.[0] ||
      'Artikel seputar pengembangan website, redesign website, dan aplikasi mobile oleh tim Grove.',
    descriptionEn:
      article?.summary ||
      article?.sections?.[0]?.paragraphs?.[0] ||
      'Engineering insights on web development, website redesign, and mobile applications by Grove.',
    path: `/blog/${articleSlug}`,
    image: article?.heroImage?.src,
    type: 'article',
    schema: articleSchema,
  })

  // Initialize Lenis smooth scroll
  useEffect(() => {
    window.scrollTo(0, 0)
    const stopScroll = startSmoothScroll()

    return () => {
      stopScroll()
    }
  }, [article])

  return (
    <UserLayout>
      <main className="min-h-screen bg-white pt-28 pb-16 sm:pt-36 sm:pb-24 dark:bg-zinc-950">
        <BlogDetails article={article} />
      </main>
    </UserLayout>
  )
}
