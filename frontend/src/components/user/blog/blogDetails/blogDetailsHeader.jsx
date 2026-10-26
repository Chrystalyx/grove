import React from "react"
import { cn } from "@/lib/utils"

/**
 * Reusable BlogDetailsHeader Component
 * Displays the 2-item breadcrumb (Blog -> Title), large article title, and author meta info.
 */
export default function BlogDetailsHeader({
  title,
  author,
  date,
  readTime,
  onBack,
  className,
}) {
  const handleBack = (e) => {
    e.preventDefault()
    if (onBack) {
      onBack()
    } else {
      window.location.hash = "#blog"
      window.scrollTo(0, 0)
    }
  }

  const avatarSrc = author?.avatar?.src || author?.avatar
  const avatarAlt = author?.name || "Author avatar"
  const authorInitials =
    author?.initials ||
    (author?.name
      ? author.name
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : "JW")

  return (
    <header className={cn("flex flex-col gap-5 sm:gap-6", className)}>
      {/* 2-Item Breadcrumb: Blog -> Title */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs sm:text-sm"
      >
        <a
          href="#blog"
          onClick={handleBack}
          className="font-medium text-forest/60 transition-colors hover:text-forest"
        >
          Blog
        </a>
        <span className="text-forest/40">→</span>
        <span className="font-bold text-forest dark:text-zinc-100">
          {title}
        </span>
      </nav>

      {/* Article Title */}
      <h1 className="text-3xl font-extrabold tracking-tight text-forest sm:text-4xl md:text-5xl lg:text-[2.75rem] lg:leading-[1.12] dark:text-zinc-100">
        {title}
      </h1>

      {/* Author Info */}
      {author && (
        <div className="flex items-center gap-3.5 pt-2">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={avatarAlt}
              className="size-11 rounded-full object-cover ring-2 ring-forest/10"
              onError={(e) => {
                e.currentTarget.style.display = "none"
              }}
            />
          ) : (
            <div className="flex size-11 items-center justify-center rounded-full bg-forest/10 text-xs font-bold text-forest">
              {authorInitials}
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-sm font-bold text-forest dark:text-zinc-100">
              {author.name}
            </span>
            <span className="text-xs text-forest/60 dark:text-zinc-400">
              {author.role ? `${author.role}` : ""}
              {author.role && (date || readTime) ? " · " : ""}
              {date || ""}
              {date && readTime ? " · " : ""}
              {readTime || ""}
            </span>
          </div>
        </div>
      )}
    </header>
  )
}
