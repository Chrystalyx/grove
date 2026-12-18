import React from "react"
import { cn } from "@/lib/utils"
import { BackButton } from "./backButton"

/**
 * Reusable BlogDetailsHeader Component
 * Displays the BackButton, large article title, and date/read-time meta info.
 */
export default function BlogDetailsHeader({
  title,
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

  return (
    <header className={cn("flex flex-col gap-5 sm:gap-6", className)}>
      {/* Back Button */}
      <div className="w-fit">
        <BackButton onClick={handleBack} />
      </div>

      {/* Article Title */}
      <h1 className="text-3xl font-extrabold tracking-tight text-forest sm:text-4xl md:text-5xl lg:text-[2.75rem] lg:leading-[1.12] dark:text-zinc-100">
        {title}
      </h1>

      {/* Date & Reading Time */}
      {(date || readTime) && (
        <div className="flex items-center gap-2 pt-1 text-xs font-medium text-forest/60 dark:text-zinc-400">
          {date && <span>{date}</span>}
          {date && readTime && <span aria-hidden="true">·</span>}
          {readTime && <span>{readTime}</span>}
        </div>
      )}
    </header>
  )
}
