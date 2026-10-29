import React from "react"
import { cn } from "@/lib/utils"

/**
 * Reusable BlogDetailsTable Component
 * Displays a clean, elegant comparison table matching the reference image.
 */
export default function BlogDetailsTable({
  headers = ["What changed", "Old blog", "shadcn/ui rebuild"],
  rows = [
    ["UI dependencies", "Huge package", "Copied source files"],
    ["Style overrides", "!important", "Native Tailwind"],
    ["Dark mode", "A plugin and a prayer", "CSS variables"],
    ["Time to first draft", "Two weekends", "One afternoon"],
  ],
  className,
}) {
  return (
    <div className={cn("my-8 w-full overflow-x-auto rounded-xl border border-forest/10 bg-white shadow-2xs", className)}>
      <table className="w-full text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-forest/10 bg-forest/[0.02]">
            {headers.map((header, idx) => (
              <th
                key={idx}
                className={cn(
                  "px-4 py-3 font-semibold text-forest sm:px-6 sm:py-3.5",
                  idx === 0 ? "w-1/3" : "w-1/3"
                )}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-forest/5">
          {rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className="transition-colors hover:bg-forest/[0.015]"
            >
              {row.map((cell, cellIdx) => (
                <td
                  key={cellIdx}
                  className={cn(
                    "px-4 py-3 sm:px-6 sm:py-3.5",
                    cellIdx === 0
                      ? "font-medium text-forest"
                      : cellIdx === 2
                      ? "font-medium text-emerald-800 dark:text-emerald-400"
                      : "text-forest/70"
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
