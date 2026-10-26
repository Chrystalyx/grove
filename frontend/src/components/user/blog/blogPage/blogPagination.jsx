import React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Reusable BlogPagination component
 * Provides paginated navigation with prev/next buttons and page number chips.
 */
export default function BlogPagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className,
}) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Blog posts pagination"
      className={cn("flex items-center justify-center gap-2.5 sm:gap-4", className)}
    >
      {/* Prev Button */}
      <button
        type="button"
        onClick={() => onPageChange && onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-4 py-2 text-xs font-semibold text-forest shadow-2xs transition-all hover:bg-forest/5 hover:border-forest/30 disabled:opacity-30 disabled:pointer-events-none sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer"
      >
        <ChevronLeft className="size-4" />
        <span>Prev</span>
      </button>

      {/* Page Numbers */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => {
          const isCurrent = currentPage === pageNumber
          return (
            <button
              key={pageNumber}
              type="button"
              onClick={() => onPageChange && onPageChange(pageNumber)}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "flex size-8 items-center justify-center rounded-full text-xs font-bold transition-all sm:size-9 sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400",
                isCurrent
                  ? "bg-lime-400 text-forest shadow-xs"
                  : "text-forest/70 hover:bg-forest/5 hover:text-forest"
              )}
            >
              {pageNumber}
            </button>
          )
        })}
      </div>

      {/* Next Button */}
      <button
        type="button"
        onClick={() => onPageChange && onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-forest-soft disabled:opacity-30 disabled:pointer-events-none sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer"
      >
        <span>Next</span>
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}
