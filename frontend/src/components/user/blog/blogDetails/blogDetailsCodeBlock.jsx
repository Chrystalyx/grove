import React, { useState } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Reusable BlogDetailsCodeBlock Component
 * Displays a dark terminal/code box with command line, output files, and copy capability.
 */
export default function BlogDetailsCodeBlock({
  command = "npx shadcn@latest add navbar badge separator",
  comment = "# Added:",
  files = [
    "components/ui/navbar.tsx",
    "components/ui/badge.tsx",
    "components/ui/separator.tsx",
  ],
  className,
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (command) {
      navigator.clipboard.writeText(command)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div
      className={cn(
        "relative my-8 overflow-hidden rounded-xl border border-zinc-800 bg-[#141b24] p-5 text-sm font-user-body text-zinc-100 shadow-lg",
        className
      )}
    >
      {/* Top command bar with copy button */}
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2 text-lime-400">
          <span className="text-zinc-500">$</span>
          <span className="font-semibold text-zinc-100">{command}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied" : "Copy command"}
          className="rounded-md border border-zinc-700/80 bg-zinc-800/60 p-1.5 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
        </button>
      </div>

      {/* Output / comments / files list */}
      {(comment || files?.length > 0) && (
        <div className="border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
          {comment && <p className="text-zinc-500">{comment}</p>}
          {files && files.map((file, idx) => (
            <p key={idx} className="mt-1 text-zinc-300">
              {file}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
