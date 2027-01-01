import React from "react"
import { cn } from "@/lib/utils"
import { Eyebrow } from "@/components/user/shared"

/**
 * Reusable BlogHeader component
 * Displays a clean, prominent header for the blog page or section with eyebrow tag,
 * title, and subtitle.
 */
export default function BlogHeader({
  eyebrow = "Insights & Articles",
  heading = "Blog",
  description = "Notes on design, product, engineering, and the craft of building software.",
  align = "center",
  className,
}) {
  const isCenter = align === "center"

  return (
    <header
      className={cn(
        "flex flex-col gap-4",
        isCenter ? "items-center text-center mx-auto" : "items-start text-left",
        className
      )}
    >
      {eyebrow && (
        <Eyebrow tone="light" className="shadow-2xs">
          {eyebrow}
        </Eyebrow>
      )}

      <h1
        className={cn(
          "max-w-4xl text-3xl font-bold tracking-tight text-forest sm:text-5xl lg:text-6xl lg:leading-[1.12] dark:text-zinc-100",
          isCenter && "text-balance"
        )}
      >
        {heading}
      </h1>

      {description && (
        <p
          className={cn(
            "max-w-2xl text-base leading-relaxed text-forest/70 sm:text-lg dark:text-zinc-400",
            isCenter && "text-pretty"
          )}
        >
          {description}
        </p>
      )}
    </header>
  )
}
