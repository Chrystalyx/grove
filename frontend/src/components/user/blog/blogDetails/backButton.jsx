import React from "react"
import { ArrowLeft } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * Reusable animated BackButton component (converted to React JS).
 * Automatically uses "Kembali" for Indonesian and "Back" for English unless `label` is provided.
 */
export function BackButton({
  onClick,
  label,
  className,
  ...props
}) {
  const { i18n } = useTranslation()
  const isId = (i18n.language || "id").toLowerCase().startsWith("id")
  const resolvedLabel = label || (isId ? "Kembali" : "Back")

  return (
    <Button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden cursor-pointer bg-forest text-white hover:bg-forest/90",
        className
      )}
      {...props}
    >
      <span className="min-w-24 translate-x-2.5 text-center transition-opacity duration-500 group-hover:opacity-0">
        {resolvedLabel}
      </span>
      <i className="absolute inset-0 z-10 grid w-1/4 place-items-center bg-primary-foreground/15 transition-all duration-500 group-hover:w-full">
        <ArrowLeft
          className="opacity-60"
          size={16}
          strokeWidth={2}
          aria-hidden="true"
        />
      </i>
    </Button>
  )
}

export default BackButton
