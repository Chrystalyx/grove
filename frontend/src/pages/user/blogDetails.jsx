import React, { useEffect, useState } from "react"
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
  const article = getArticleById(articleId)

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
