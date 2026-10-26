import { memo, useId, useMemo, useRef, useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { cn } from "@/lib/utils"

export function TextMorph({
  words = [],
  interval = 2200,
  className = "",
}) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!words.length) return

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length)
    }, interval)

    return () => clearInterval(timer)
  }, [words, interval])

  const chars = useMemo(() => {
    return Array.from(words[index] ?? "")
  }, [index, words])

  if (!words.length) return null

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={index}
        className={cn("inline-flex items-center overflow-hidden tracking-normal", className)}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {chars.map((char, i) => (
          <motion.span
            key={`${index}-${i}`}
            className="inline-block"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{
              delay: i * 0.012,
              duration: 0.18,
              ease: "easeOut",
            }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </motion.span>
    </AnimatePresence>
  )
}

const sizeConfig = {
  sm: {
    container: "w-full gap-2.5",
    svgWidth: 80,
    svgHeight: 80,
    fontSize: "text-xs",
  },
  md: {
    container: "w-full gap-5",
    svgWidth: 120,
    svgHeight: 120,
    fontSize: "text-sm",
  },
  lg: {
    container: "w-full gap-7",
    svgWidth: 180,
    svgHeight: 180,
    fontSize: "text-base",
  },
}

const WAVE_PATH =
  "M 0 36.5 " +
  "C 67.43 36.5, 99.09 15.5, 160.53 15.5 C 221.98 15.5, 250.54 36.5, 300 36.5 " +
  "C 348.56 36.5, 397.30 7, 457.63 7 C 517.96 7, 539.66 36.5, 600 36.5 " +
  "C 667.43 36.5, 699.09 15.5, 760.53 15.5 C 821.98 15.5, 850.54 36.5, 900 36.5 " +
  "C 948.56 36.5, 997.30 7, 1057.63 7 C 1117.96 7, 1139.66 36.5, 1200 36.5 " +
  "L 1200 800 L 0 800 Z"

export const LiquidWaveSpinner = memo(
  ({
    size = "md",
    hideText = false,
    words,
    viewBox = "0 0 500 500",
    className = "",
    waveColor,
    circleColor,
    ...props
  }) => {
    const config = sizeConfig[size] || sizeConfig.md
    const containerRef = useRef(null)
    const clipId = useId()
    const randomYDuration = useMemo(() => 5.5 + Math.random() * 1.5, [])
    const randomXDurationBg = useMemo(() => 3.5 + Math.random() * 1.0, [])
    const randomXDurationFg = useMemo(() => 2.5 + Math.random() * 1.0, [])
    const randomDelay = useMemo(() => Math.random() * 0.5, [])

    const defaultWords = [
      "Loading assets ...",
      "Preparing animation ...",
      "Loading up preview ...",
    ]

    return (
      <motion.div
        ref={containerRef}
        className={cn(
          "w-full rounded-b-lg overflow-hidden flex flex-col items-center justify-center bg-transparent",
          config.container,
          className,
        )}
        {...props}
      >
        <svg
          viewBox={viewBox}
          width={config.svgWidth}
          height={config.svgHeight}
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx="249.5" cy="249.5" r="107.5" />
            </clipPath>
          </defs>

          <circle
            cx="249.5"
            cy="249.5"
            r="107.5"
            className={cn("fill-emerald-100/70 dark:fill-emerald-950/40", circleColor)}
          />

          <g clipPath={`url(#${clipId})`}>
            <motion.g
              initial={{ y: 330.6 }}
              animate={{ y: 170.1 }}
              transition={{
                duration: randomYDuration,
                delay: randomDelay,
                ease: "easeOut",
              }}
            >
              <motion.g
                initial={{ x: -600 }}
                animate={{ x: 0 }}
                transition={{
                  duration: randomXDurationBg,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                <path
                  d={WAVE_PATH}
                  className={cn("fill-emerald-500/40 dark:fill-emerald-400/30", waveColor)}
                />
              </motion.g>
            </motion.g>

            <motion.g
              initial={{ y: 330.6 }}
              animate={{ y: 180.1 }}
              transition={{
                duration: randomYDuration,
                delay: randomDelay,
                ease: "easeOut",
              }}
            >
              <motion.g
                initial={{ x: 0 }}
                animate={{ x: -600 }}
                transition={{
                  duration: randomXDurationFg,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                <path
                  d={WAVE_PATH}
                  className={cn("fill-emerald-600 dark:fill-emerald-400", waveColor)}
                />
              </motion.g>
            </motion.g>
          </g>
        </svg>

        {!hideText && (
          <div className="flex items-center gap-1 text-zinc-700 dark:text-zinc-200 select-none antialiased">
            <TextMorph
              words={words || defaultWords}
              interval={2200}
              className={cn("font-medium", config.fontSize)}
            />
          </div>
        )}
      </motion.div>
    )
  },
)

LiquidWaveSpinner.displayName = "LiquidWaveSpinner"

export default LiquidWaveSpinner
