import React from "react"
import { cn } from "@/lib/utils"
import BlogCard from "./blogCard"

/**
 * Reusable BlogGrid component
 * Arranges blog post cards into a 3-column responsive grid (2 rows of 3 on 6-post pages)
 * matching the Blog 120 specification.
 */
export default function BlogGrid({
  posts = [],
  className,
  onCardClick,
  emptyMessage = "No blog posts found matching your criteria.",
}) {
  if (!posts || posts.length === 0) {
    return (
      <div className="w-full rounded-2xl border border-dashed border-forest/20 py-20 text-center">
        <p className="text-base font-medium text-forest/60">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "grid w-full grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3",
        className
      )}
    >
      {posts.map((post) => (
        <BlogCard
          key={post.id || post.title}
          post={post}
          onCardClick={onCardClick}
        />
      ))}
    </div>
  )
}
