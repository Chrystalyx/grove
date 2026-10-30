import React, { useEffect, useState, useMemo } from "react"
import { blogService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useTranslation } from "react-i18next"
import "lenis/dist/lenis.css"
import { startSmoothScroll } from "@/components/user"
import UserLayout from '@/components/user/layouts/userLayouts'
import { BlogDetails, getArticleById } from "@/components/user/blog/blogDetails"

/** Reads the article id, slug, or title from the current hash (e.g. #blog - Title or #blog-details) */
function useArticleId() {
  const read = () => {
    const decoded = decodeURIComponent(window.location.hash || "")
    const clean = decoded
      .replace(/^#\/?(blog-details|blog-detail|blog)[\s\-_/]*/i, "")
      .split("?")[0]
      .trim()
    return clean || "default"
  }

  const [id, setId] = useState(read)

  useEffect(() => {
    const onHashChange = () => setId(read())
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  return id
}

/**
 * User BlogDetails Page
 * Displays the full blog post detail matching the reference design layout,
 * wrapped in UserLayout with Lenis smooth scroll and responsive typography.
 */
export default function BlogDetailsPage() {
  const { t } = useTranslation()
  const articleId = useArticleId()
  const localArticle = getArticleById(articleId)

  const { data: apiData } = useApi(
    () => (articleId ? blogService.getBlogBySlug(articleId) : null),
    { deps: [articleId] }
  )

  const article = useMemo(() => {
    // Live database is authoritative single source of truth
    const b = apiData?.data || apiData
    if (!b || !b.title) return localArticle || null
    return {
      id: b.slug || b.id,
      title: b.title,
      date: b.createdAt
        ? new Date(b.createdAt).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })
        : 'Recent',
      readTime: b.readTime || '5 min read',
      author: {
        name: b.authorName || 'Grove Team',
        role: b.authorRole || 'Engineering Studio',
        avatar: b.authorAvatar || 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp',
        initials: b.authorName
          ? b.authorName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
          : 'GS',
      },
      heroImage: {
        src: b.coverImage || '/hero-building.png',
        alt: b.title,
      },
      sections: Array.isArray(b.sections) ? b.sections : [],
    }
  }, [localArticle, apiData])

  // Initialize Lenis smooth scroll and update document title
  useEffect(() => {
    window.scrollTo(0, 0)
    const prevTitle = document.title
    if (article?.title) {
      document.title = `${article.title} — Grove`
    } else {
      document.title = "Blog Article — Grove"
    }

    const stopScroll = startSmoothScroll()

    return () => {
      stopScroll()
      document.title = prevTitle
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
