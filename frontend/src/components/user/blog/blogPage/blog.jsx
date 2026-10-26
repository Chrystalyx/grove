import React, { useState, useMemo } from "react"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Container } from "@/components/user/shared"
import BlogHeader from "./blogHeader"
import BlogGrid from "./blogGrid"
import BlogPagination from "./blogPagination"
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_BLOG_CONFIG,
} from "./blogData"

const MAX_POSTS_DEFAULT = 6

/**
 * Reusable Blog Block Component (adapted from shadcnblocks.com block #120)
 *
 * Displays two rows of three blog post cards with full-width covers, linked titles,
 * author and date, two-line summaries, and read more links under a centered heading.
 *
 * Reusable and customizable with search, pagination, and Grove design tokens.
 */
export function Blog({
  heading = DEFAULT_BLOG_CONFIG.heading,
  description = DEFAULT_BLOG_CONFIG.description,
  eyebrow = "Insights & Knowledge",
  posts = DEFAULT_BLOG_POSTS,
  showPagination = true,
  showSearch = false,
  itemsPerPage = MAX_POSTS_DEFAULT,
  maxPosts,
  className,
  onPostClick,
}) {
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  // Filter posts by search term
  const filteredPosts = useMemo(() => {
    let result = posts || []

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        (post) =>
          post.title?.toLowerCase().includes(q) ||
          post.summary?.toLowerCase().includes(q) ||
          post.author?.toLowerCase().includes(q)
      )
    }

    return result
  }, [posts, searchQuery])

  // Handle search input
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value)
    setCurrentPage(1)
  }

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / itemsPerPage))

  const paginatedPosts = useMemo(() => {
    // If pagination is disabled and maxPosts is specified, slice up to maxPosts
    if (!showPagination && maxPosts) {
      return filteredPosts.slice(0, maxPosts)
    }

    // If pagination is active, slice according to page
    if (showPagination) {
      const start = (currentPage - 1) * itemsPerPage
      return filteredPosts.slice(start, start + itemsPerPage)
    }

    return filteredPosts.slice(0, itemsPerPage)
  }, [filteredPosts, currentPage, itemsPerPage, showPagination, maxPosts])

  return (
    <section className={cn("py-16 sm:py-24 lg:py-32", className)}>
      <Container>
        <div className="flex flex-col items-center gap-10 sm:gap-14">
          {/* Section Header */}
          <BlogHeader
            eyebrow={eyebrow}
            heading={heading}
            description={description}
            align="center"
          />

          {/* Optional Search Bar */}
          {showSearch && (
            <div className="flex w-full flex-col items-center">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search articles by keyword..."
                  className="w-full rounded-full border border-forest/15 bg-white py-2.5 pl-10 pr-4 text-xs text-forest placeholder:text-forest/40 shadow-2xs transition-all focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-lime-400 sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-xs text-forest/50 hover:text-forest"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Blog Cards Grid */}
          <BlogGrid
            posts={paginatedPosts}
            onCardClick={onPostClick}
            emptyMessage={
              searchQuery
                ? `No articles found matching "${searchQuery}".`
                : "No articles available."
            }
          />

          {/* Pagination Controls */}
          {showPagination && totalPages > 1 && (
            <div className="mt-4 w-full">
              <BlogPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  setCurrentPage(page)
                  // Smooth scroll up to top of blog section on page change
                  const sectionEl = document.querySelector("#blog-section")
                  if (sectionEl) {
                    sectionEl.scrollIntoView({ behavior: "smooth" })
                  }
                }}
              />
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}

export { Blog as Blog120 }
export default Blog
