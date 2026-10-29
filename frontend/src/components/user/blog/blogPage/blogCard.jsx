import React from "react"
import { ArrowRight, Clock, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { RemoteImage } from "@/components/user/shared"

/**
 * Reusable BlogCard component
 * Renders a single blog post card conforming to the Blog 120 shadcnblocks specification,
 * adapted to Grove's design system with smooth hover animations, fallback image handling,
 * and responsive typography.
 */
export default function BlogCard({ post, className, onCardClick }) {
  if (!post) return null

  const imageSrc = post.image?.src || post.image
  const imageAlt = post.image?.alt || post.title || "Blog cover image"
  const avatarSrc = post.avatar?.src || post.avatar
  const avatarAlt = post.avatar?.alt || post.author || "Author"
  const authorInitials =
    post.avatar?.initials ||
    (post.author
      ? post.author
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : "GS")

  const postHref = post.title ? `#blog - ${post.title}` : (post.href || "#blog-details")

  const handleNavigate = (e) => {
    if (e) {
      // Allow user to use middle click or ctrl+click if they want, but normal click navigates
      if (e.ctrlKey || e.metaKey || e.button === 1) return
      e.preventDefault()
    }
    if (onCardClick) {
      onCardClick(post)
    } else {
      window.location.hash = postHref
      window.scrollTo(0, 0)
    }
  }

  return (
    <Card
      onClick={handleNavigate}
      tabIndex={0}
      role="link"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          handleNavigate(e)
        }
      }}
      className={cn(
        "group flex flex-col justify-between overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-forest/30 hover:shadow-xl dark:border-forest/20 dark:bg-zinc-900/60 pt-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400",
        className
      )}
    >
      <div className="flex flex-col">
        {/* Cover Image Container */}
        <div className="relative aspect-16/10 w-full overflow-hidden bg-forest/5">
          <a
            href={postHref}
            tabIndex={-1}
            aria-hidden="true"
            onClick={handleNavigate}
            className="block size-full overflow-hidden"
          >
            <RemoteImage
              src={imageSrc}
              alt={imageAlt}
              className="size-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </a>
        </div>

        {/* Card Header: Title & Meta Info */}
        <CardHeader className="gap-3 p-5 sm:p-6 pb-2">
          {/* Post Title */}
          <h3 className="text-lg font-bold leading-snug text-forest transition-colors duration-200 group-hover:text-emerald-700 dark:text-zinc-100 sm:text-xl">
            <a
              href={postHref}
              onClick={handleNavigate}
              className="line-clamp-2 focus-visible:outline-none focus-visible:underline"
            >
              {post.title}
            </a>
          </h3>

          {/* Author, Date & Reading Time */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-forest/65 dark:text-zinc-400">
            {/* Author Avatar + Name */}
            <div className="flex items-center gap-2">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={avatarAlt}
                  className="size-5 rounded-full object-cover ring-1 ring-forest/15"
                  onError={(e) => {
                    // Fallback to initials if avatar fails
                    e.currentTarget.style.display = "none"
                  }}
                />
              ) : (
                <span className="flex size-5 items-center justify-center rounded-full bg-forest/10 text-[10px] font-bold text-forest">
                  {authorInitials}
                </span>
              )}
              <span className="font-semibold text-forest dark:text-zinc-200">
                {post.author || "Grove Studio"}
              </span>
            </div>

            <span aria-hidden="true" className="text-forest/30">
              ·
            </span>

            {/* Date */}
            {post.date && (
              <time className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="size-3 text-forest/40" />
                {post.date}
              </time>
            )}

            {/* Read Time */}
            {post.readTime && (
              <>
                <span aria-hidden="true" className="text-forest/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="size-3 text-forest/40" />
                  {post.readTime}
                </span>
              </>
            )}
          </div>
        </CardHeader>

        {/* Card Content: Summary */}
        <CardContent className="px-5 sm:px-6 py-2">
          <p className="line-clamp-2 text-sm leading-relaxed text-forest/70 dark:text-zinc-400">
            {post.summary || post.excerpt}
          </p>
        </CardContent>
      </div>

      {/* Card Footer: CTA Link */}
      <CardFooter className="border-t border-forest/5 bg-forest/[0.015] px-5 sm:px-6 py-4 dark:border-forest/20">
        <a
          href={postHref}
          onClick={handleNavigate}
          className="group/cue inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-forest transition-colors hover:text-emerald-700 dark:text-zinc-200"
        >
          <span>{post.cta || "Read article"}</span>
          <span className="flex size-6 items-center justify-center rounded-full bg-forest/5 text-forest transition-all duration-300 group-hover/cue:bg-lime-400 group-hover/cue:translate-x-1">
            <ArrowRight className="size-3.5 transition-transform" />
          </span>
        </a>
      </CardFooter>
    </Card>
  )
}
