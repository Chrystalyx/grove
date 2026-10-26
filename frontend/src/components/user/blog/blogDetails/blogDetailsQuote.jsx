import React from "react"
import { cn } from "@/lib/utils"

/**
 * Reusable BlogDetailsQuote Component
 * Renders an emphasized callout quote matching the reference design.
 */
export default function BlogDetailsQuote({
  text = "The best component library is the one you can delete a line from without asking anyone for permission.",
  author,
  className,
}) {
  return (
    <figure
      className={cn(
        "my-8 border-l-3 border-lime-400 bg-forest/[0.02] py-4 pl-5 pr-4 sm:pl-6 rounded-r-xl",
        className
      )}
    >
      <blockquote className="text-base sm:text-lg font-medium italic text-forest/90 leading-relaxed">
        “{text}”
      </blockquote>
      {author && (
        <figcaption className="mt-2 text-xs font-semibold uppercase tracking-wider text-forest/60">
          — {author}
        </figcaption>
      )}
    </figure>
  )
}
