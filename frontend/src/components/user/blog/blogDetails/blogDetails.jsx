import React from "react"
import { cn } from "@/lib/utils"
import { Container, RemoteImage } from "@/components/user/shared"
import BlogDetailsHeader from "./blogDetailsHeader"
import BlogDetailsContent from "./blogDetailsContent"
import { DEFAULT_ARTICLE } from "./blogDetailsData"

/**
 * Reusable BlogDetails Component
 * Orchestrates the full blog post details view matching the reference design:
 * Left column: Breadcrumb (Blog -> Title), large article title, author avatar + role/date.
 * Right column: Large wide hero cover image, followed directly by the article body content.
 */
export function BlogDetails({
  article = DEFAULT_ARTICLE,
  onBack,
  className,
}) {
  const currentArticle = article || DEFAULT_ARTICLE

  return (
    <div className={cn("w-full bg-white dark:bg-zinc-950 pb-20 sm:pb-28", className)}>
      <Container className="max-w-[1400px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col lg:flex-row items-start gap-10 lg:gap-14 xl:gap-20">
          {/* Left Column: Breadcrumb, Title & Author Meta */}
          <div className="w-full lg:w-[320px] xl:w-[360px] shrink-0 lg:sticky lg:top-32 self-start">
            <BlogDetailsHeader
              title={currentArticle.title}
              author={currentArticle.author}
              date={currentArticle.date}
              readTime={currentArticle.readTime}
              onBack={onBack}
            />
          </div>

          {/* Right Column: Hero Cover Image + Article Body Content */}
          <div className="flex-1 min-w-0 w-full flex flex-col">
            {/* Hero Cover Image matching reference proportions */}
            {currentArticle.heroImage && (
              <div className="relative w-full aspect-16/9 sm:aspect-16/9.5 overflow-hidden rounded-2xl sm:rounded-3xl bg-forest/5 shadow-md ring-1 ring-forest/5">
                <RemoteImage
                  src={currentArticle.heroImage?.src || currentArticle.heroImage}
                  alt={currentArticle.heroImage?.alt || currentArticle.title || "Blog cover"}
                  priority={true}
                  className="size-full object-cover object-center"
                />
              </div>
            )}

            {/* Article Content immediately underneath the Hero Image */}
            <BlogDetailsContent
              sections={currentArticle.sections}
              className="mt-8 sm:mt-12"
            />
          </div>
        </div>
      </Container>
    </div>
  )
}

export default BlogDetails
