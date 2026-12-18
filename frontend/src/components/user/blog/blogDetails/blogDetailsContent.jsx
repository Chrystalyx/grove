import React from "react"
import { cn } from "@/lib/utils"
import { RemoteImage } from "@/components/user/shared"
import BlogDetailsQuote from "./blogDetailsQuote"
import BlogDetailsCodeBlock from "./blogDetailsCodeBlock"
import BlogDetailsTable from "./blogDetailsTable"

/**
 * Reusable BlogDetailsContent Component
 * Renders the body content of an article including headings, paragraphs,
 * lists, quotes, code snippets, tables, and images with captions.
 */
/** Parses inline markdown links [label](https://...) and bold (**text**) safely */
function renderFormattedText(text) {
  if (!text || typeof text !== "string") return text
  const tokenRe = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*.*?\*\*)/g
  const parts = text.split(tokenRe)
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-forest dark:text-zinc-100">
          {part.slice(2, -2)}
        </strong>
      )
    }
    const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part)
    if (linkMatch) {
      return (
        <a
          key={i}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-emerald-700 dark:text-emerald-400 underline decoration-emerald-500/50 underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors"
        >
          {linkMatch[1]}
        </a>
      )
    }
    return part
  })
}

export default function BlogDetailsContent({
  sections = [],
  className,
}) {
  if (!sections || sections.length === 0) return null

  return (
    <article className={cn("w-full max-w-3xl text-forest/80", className)}>
      {sections.map((section, idx) => {
        switch (section.type) {
          case "heading2":
            return (
              <h2
                key={idx}
                className="mt-12 mb-4 text-2xl font-bold tracking-tight text-forest sm:text-3xl dark:text-zinc-100"
              >
                {renderFormattedText(section.text)}
              </h2>
            )

          case "heading3":
            return (
              <h3
                key={idx}
                className="mt-8 mb-3 text-lg font-bold tracking-tight text-forest sm:text-xl dark:text-zinc-100"
              >
                {renderFormattedText(section.text)}
              </h3>
            )

          case "paragraph":
            return (
              <p
                key={idx}
                className="mb-5 text-sm sm:text-base leading-relaxed text-forest/75 dark:text-zinc-300 font-normal"
              >
                {renderFormattedText(section.text)}
              </p>
            )

          case "list":
            return (
              <ul key={idx} className="my-6 space-y-3 pl-5 list-disc text-sm sm:text-base text-forest/75 dark:text-zinc-300">
                {section.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="leading-relaxed">
                    <strong className="font-semibold text-forest dark:text-zinc-100">
                      {item.title}{" "}
                    </strong>
                    <span>{renderFormattedText(item.body)}</span>
                    {item.subItems && (
                      <ul className="mt-2 space-y-1.5 pl-6 list-circle">
                        {item.subItems.map((sub, subIdx) => (
                          <li key={subIdx} className="text-forest/70 dark:text-zinc-400">
                            {sub}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )

          case "numberedList":
            return (
              <ol key={idx} className="my-6 space-y-2.5 pl-5 list-decimal text-sm sm:text-base text-forest/75 dark:text-zinc-300">
                {section.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="leading-relaxed">
                    <span>{renderFormattedText(item.text)}</span>
                    {item.code && (
                      <code className="rounded-md border border-forest/10 bg-forest/[0.04] px-1.5 py-0.5 font-user-body text-xs text-forest font-medium">
                        {item.code}
                      </code>
                    )}
                  </li>
                ))}
              </ol>
            )

          case "quote":
            return (
              <BlogDetailsQuote
                key={idx}
                text={renderFormattedText(section.text)}
                author={section.author}
              />
            )

          case "codeBlock":
            return (
              <BlogDetailsCodeBlock
                key={idx}
                command={section.command}
                comment={section.comment}
                files={section.files}
              />
            )

          case "table":
            return (
              <BlogDetailsTable
                key={idx}
                headers={section.headers}
                rows={section.rows}
              />
            )

          case "image":
            return (
              <figure key={idx} className="my-10 w-full">
                <div className="overflow-hidden rounded-2xl bg-forest/5 shadow-md aspect-16/10">
                  <RemoteImage
                    src={section.src}
                    alt={section.alt || "Article illustration"}
                    className="size-full object-cover object-center"
                  />
                </div>
                {section.caption && (
                  <figcaption className="mt-3 text-center text-xs text-forest/50 dark:text-zinc-400 italic">
                    {section.caption}
                  </figcaption>
                )}
              </figure>
            )

          case "footnote":
            return (
              <p
                key={idx}
                className="mt-10 border-t border-forest/10 pt-4 text-xs text-forest/50 italic dark:text-zinc-500"
              >
                {renderFormattedText(section.text)}
              </p>
            )

          default:
            return null
        }
      })}
    </article>
  )
}
