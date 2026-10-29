import { useRef, useEffect } from "react"
import { cn } from "@/lib/utils"

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  slowOnHover = true,
  slowRate = 0.2, // Slows down to 20% speed on hover
  children,
  vertical = false,
  repeat = 4,
  ...props
}) {
  const containerRef = useRef(null)
  const animFrameRef = useRef(null)
  const currentRateRef = useRef(1.0)

  // Smoothly accelerates or decelerates playbackRate over 250ms
  const transitionSpeed = (targetRate) => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
    }

    const startRate = currentRateRef.current
    const startTime = performance.now()
    const duration = 250 // transition duration in ms

    const step = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3)
      const newRate = startRate + (targetRate - startRate) * ease
      currentRateRef.current = newRate

      const anims = containerRef.current?.getAnimations({ subtree: true }) || []
      anims.forEach((anim) => {
        try {
          anim.playbackRate = newRate
        } catch (_) {}
      })

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step)
      }
    }

    animFrameRef.current = requestAnimationFrame(step)
  }

  const handleMouseEnter = () => {
    if (slowOnHover) {
      transitionSpeed(slowRate)
    }
  }

  const handleMouseLeave = () => {
    if (slowOnHover) {
      transitionSpeed(1.0)
    }
  }

  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
      className={cn(
        "group flex overflow-hidden p-2 [--duration:24s] [--gap:2.5rem] [gap:var(--gap)]",
        vertical ? "flex-col" : "flex-row",
        className
      )}
    >
      {Array.from({ length: repeat }).map((_, i) => (
        <div
          key={i}
          className={cn("flex shrink-0 items-center justify-around [gap:var(--gap)]", {
            "animate-marquee flex-row": !vertical,
            "animate-marquee-vertical flex-col": vertical,
            "group-hover:[animation-play-state:paused]": pauseOnHover && !slowOnHover,
            "[animation-direction:reverse]": reverse,
          })}
        >
          {children}
        </div>
      ))}
    </div>
  )
}

export default Marquee
