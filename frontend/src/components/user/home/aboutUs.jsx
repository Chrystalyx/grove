import React, { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { cn } from '@/lib/utils'
import { DotPattern } from '@/components/user/shared'

/**
 * Parses a localized manifesto string with `**highlighted**` segments
 * into an ordered list of word tokens for scroll-linked reveal.
 */
function parseRevealTokens(text) {
  if (!text) return []
  const segments = text.split(/(\*\*[^*]+\*\*)/g)
  const tokens = []

  segments.forEach((segment) => {
    if (!segment) return
    const isHighlight = segment.startsWith('**') && segment.endsWith('**')
    const clean = isHighlight ? segment.slice(2, -2) : segment
    const words = clean.trim().split(/\s+/).filter(Boolean)

    words.forEach((word) => {
      tokens.push({ word, isHighlight })
    })
  })

  return tokens
}

function RevealWord({ word, isHighlight, progress, range, reducedMotion }) {
  const opacity = useTransform(progress, range, [0, 1])
  const highlightScale = useTransform(
    progress,
    [range[0] + (range[1] - range[0]) * 0.35, range[1]],
    [0, 1],
  )

  if (reducedMotion) {
    return (
      <span className="relative mr-[0.26em] mb-[0.14em] inline-block">
        {isHighlight ? (
          <span className="relative inline-block text-forest">
            <span className="relative z-10">{word}</span>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-[0.06em] z-0 h-[0.22em] rounded-xs bg-lime-400/75"
            />
          </span>
        ) : (
          <span className="text-forest">{word}</span>
        )}
      </span>
    )
  }

  return (
    <span className="relative mr-[0.26em] mb-[0.14em] inline-block">
      {/* Ghost silhouette so layout & typography read naturally before reveal */}
      <span aria-hidden="true" className="select-none text-forest/15">
        {word}
      </span>

      {/* Revealed foreground word */}
      <motion.span
        style={{ opacity }}
        className="absolute inset-0 inline-block text-forest"
      >
        {isHighlight ? (
          <span className="relative inline-block">
            <span className="relative z-10">{word}</span>
            <motion.span
              aria-hidden="true"
              style={{ scaleX: highlightScale }}
              className="absolute inset-x-0 bottom-[0.06em] z-0 h-[0.22em] origin-left rounded-xs bg-lime-400/80"
            />
          </span>
        ) : (
          word
        )}
      </motion.span>
    </span>
  )
}

export default function AboutUs({ className }) {
  const { t, i18n } = useTranslation()
  const prefersReducedMotion = useReducedMotion()
  const containerRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  const revealText = t('about.revealText')
  const tokens = useMemo(() => parseRevealTokens(revealText), [revealText])

  const totalTokens = Math.max(tokens.length, 1)
  // Reveal spans 0.04 -> 0.86 of scrollYProgress so the user gets a brief reading pause at the end
  const revealStart = 0.04
  const revealSpan = 0.82

  return (
    <section
      id="about"
      ref={containerRef}
      className={cn(
        'relative bg-transparent',
        prefersReducedMotion ? 'py-24 sm:py-32' : 'h-[215vh] sm:h-[235vh]',
        className,
      )}
    >
      <div
        className={cn(
          'relative w-full',
          prefersReducedMotion
            ? ''
            : 'sticky top-0 flex min-h-screen items-center py-20 sm:py-24',
        )}
      >
        {/* Subtle ambient lighting & feathered dot pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -right-28 top-1/4 size-104 rounded-full bg-lime-200/25 blur-[120px]" />
          <div className="absolute -left-28 bottom-1/4 size-96 rounded-full bg-emerald-100/30 blur-[120px]" />
          <DotPattern
            color="rgba(15,47,36,0.05)"
            size={28}
            className="mask-[radial-gradient(ellipse_60%_50%_at_50%_50%,black_20%,transparent_75%)]"
          />
        </div>

        <div className="container relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {/* Scroll-Revealed Manifesto Typography */}
          <h2 className="max-w-6xl text-left font-user-heading text-[1.95rem] font-semibold leading-[1.22] tracking-tight sm:text-[2.55rem] md:text-[3rem] lg:text-[3.5rem] lg:leading-[1.18]">
            {tokens.map((token, idx) => {
              const start = revealStart + (idx / totalTokens) * revealSpan
              const end =
                revealStart + ((idx + 1) / totalTokens) * revealSpan
              return (
                <RevealWord
                  key={`${i18n.language}-${idx}`}
                  word={token.word}
                  isHighlight={token.isHighlight}
                  progress={scrollYProgress}
                  range={[start, end]}
                  reducedMotion={Boolean(prefersReducedMotion)}
                />
              )
            })}
          </h2>
        </div>
      </div>
    </section>
  )
}

export { AboutUs }
