import { useId } from "react"
import { cn } from "@/lib/utils"

export const BorderBeam = ({
  className,
  size = 100,
  duration = 8,
  anchor = 90,
  borderWidth = 1.5,
  colorFrom = "#ffaa40",
  colorTo = "#9c40ff",
  delay = 0,
  beamOffset, // optional: synchronized directly via useAnimationFrame
}) => {
  const id = useId()
  const gradientId = `beam-grad-${id.replace(/[:]/g, "")}`

  // Dash array: beam is roughly 12% of card perimeter, 88% gap
  const dashLength = 12
  const gapLength = 88

  const isControlled = typeof beamOffset === "number"

  return (
    <div
      style={{
        "--size": size,
        "--duration": `${duration}s`,
        "--anchor": anchor,
        "--border-width": borderWidth,
        "--color-from": colorFrom,
        "--color-to": colorTo,
        "--delay": `-${delay}s`,
      }}
      className={cn(
        "pointer-events-none absolute inset-0 z-10 overflow-visible rounded-[inherit]",
        className
      )}
    >
      <svg
        className="pointer-events-none absolute inset-0 size-full overflow-visible rounded-[inherit]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle linear gradient across the perimeter path: orange to purple */}
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colorFrom} stopOpacity="1" />
            <stop offset="50%" stopColor={colorTo} stopOpacity="1" />
            <stop offset="100%" stopColor={colorFrom} stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Crisp, clean, sleek beam matching reference */}
        <rect
          width="100%"
          height="100%"
          rx="12"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={borderWidth}
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${dashLength} ${gapLength}`}
          className={cn(!isControlled && "animate-border-beam-svg")}
          style={{
            strokeDashoffset: isControlled ? -beamOffset : undefined,
            animationDuration: !isControlled ? `${duration}s` : undefined,
            animationDelay: !isControlled ? `-${delay}s` : undefined,
          }}
        />
      </svg>
    </div>
  )
}

export default BorderBeam
