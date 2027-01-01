import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react'
import { cn } from '@/lib/utils'

const SWIPE_CONFIDENCE_THRESHOLD = 4500

function swipePower(offset, velocity) {
  return Math.abs(offset) * velocity
}

/**
 * Single iPhone hardware frame matching SolaceUI Phone Mockups 1:
 * metallic silver outer rim, black bezel, earpiece slit, side buttons, and Dynamic Island.
 */
function PhoneDeviceFrame({ image, isCenter, compact, onClick }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative select-none',
        compact
          ? 'w-[185px] sm:w-[210px] md:w-[225px]'
          : 'w-[250px] sm:w-[290px] md:w-[310px]',
        !isCenter && 'cursor-pointer',
      )}
    >
      {/* Left Side Hardware Buttons (Action + Volume Up/Down) */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute rounded-l-sm bg-zinc-400/90',
          compact
            ? '-left-[3px] top-[58px] h-4 w-[2.5px]'
            : '-left-[3.5px] top-[76px] h-5 w-[3px]',
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute rounded-l-sm bg-zinc-400/90',
          compact
            ? '-left-[3px] top-[84px] h-7 w-[2.5px]'
            : '-left-[3.5px] top-[112px] h-10 w-[3px]',
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute rounded-l-sm bg-zinc-400/90',
          compact
            ? '-left-[3px] top-[120px] h-7 w-[2.5px]'
            : '-left-[3.5px] top-[160px] h-10 w-[3px]',
        )}
      />

      {/* Right Side Power Button */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute rounded-r-sm bg-zinc-400/90',
          compact
            ? '-right-[3px] top-[98px] h-11 w-[2.5px]'
            : '-right-[3.5px] top-[132px] h-14 w-[3px]',
        )}
      />

      {/* Outer Metallic Rim + Black Inner Bezel */}
      <div
        className={cn(
          'relative bg-[#0b0b0c] transition-shadow duration-300',
          compact
            ? 'rounded-t-[34px] rounded-b-[34px] p-[7px] ring-[2px]'
            : 'rounded-t-[44px] rounded-b-[44px] p-[9px] ring-[2.5px]',
          isCenter
            ? 'ring-zinc-300 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)]'
            : 'ring-zinc-500/60 shadow-[0_16px_40px_-15px_rgba(0,0,0,0.3)]',
        )}
      >
        {/* Top Earpiece Speaker Slit */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 z-30 flex justify-center',
            compact ? 'top-[2.5px]' : 'top-[3.5px]',
          )}
        >
          <div
            className={cn(
              'rounded-full bg-zinc-700/80',
              compact ? 'h-[2px] w-10' : 'h-[2.5px] w-14',
            )}
          />
        </div>

        {/* Inner Screen */}
        <div
          className={cn(
            'relative aspect-[9/19.5] w-full overflow-hidden bg-zinc-100',
            compact ? 'rounded-[28px]' : 'rounded-[36px]',
          )}
        >
          {/* Dynamic Island Pill */}
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-x-0 z-20 flex justify-center',
              compact ? 'top-2' : 'top-2.5',
            )}
          >
            <div
              className={cn(
                'flex items-center justify-end rounded-full bg-black/85 shadow-sm ring-1 ring-white/10 backdrop-blur-md',
                compact ? 'h-4 w-14 px-1.5' : 'h-5 w-[74px] px-2',
              )}
            >
              <span
                className={cn(
                  'rounded-full bg-zinc-700/80 ring-1 ring-white/10',
                  compact ? 'size-1.5' : 'size-2',
                )}
              />
            </div>
          </div>

          {/* Screen Image */}
          {image && (
            <img
              src={image.src}
              alt={image.alt || 'Mobile app preview'}
              draggable={false}
              className="pointer-events-none size-full object-cover object-top select-none"
              loading="lazy"
            />
          )}

          {/* Dimming overlay for side phones */}
          {!isCenter && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 bg-black/45 transition-opacity duration-300"
            />
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * 3-Phone Stacked Carousel matching SolaceUI Phone Mockups 1:
 * center active iPhone flanked by two dimmed peeking iPhones behind it,
 * anchored/cropped at the bottom with floating circular playback controls inside the center phone.
 */
export function PhoneCarousel({
  images = [],
  autoPlay = true,
  interval = 4000,
  showControls = true,
  compact = false,
  className,
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(autoPlay)
  const timerRef = useRef(null)

  const total = images.length

  const nextSlide = useCallback(() => {
    if (total === 0) return
    setCurrentIndex((prev) => (prev + 1) % total)
  }, [total])

  const prevSlide = useCallback(() => {
    if (total === 0) return
    setCurrentIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  const togglePlay = () => {
    setIsPlaying((prev) => !prev)
  }

  useEffect(() => {
    if (!isPlaying || total <= 1) return undefined

    timerRef.current = setInterval(() => {
      nextSlide()
    }, interval)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isPlaying, interval, nextSlide, total])

  if (total === 0) return null

  const prevIndex = (currentIndex - 1 + total) % total
  const nextIndex = (currentIndex + 1) % total

  // Compute each slide's relative slot: -1 (left), 0 (center), +1 (right), or hidden
  const getSlot = (idx) => {
    if (idx === currentIndex) return 0
    if (total > 1 && idx === prevIndex) return -1
    if (total > 2 && idx === nextIndex) return 1
    if (total === 2 && idx !== currentIndex) return 1
    return null
  }

  const sideOffsetX = compact ? 112 : 165
  const sideOffsetY = compact ? 28 : 42

  return (
    <div
      className={cn(
        'relative flex w-full items-end justify-center overflow-hidden select-none',
        compact
          ? 'h-[280px] sm:h-[330px] md:h-[360px] pt-5 sm:pt-7'
          : 'h-[430px] sm:h-[500px] md:h-[540px] pt-10',
        className,
      )}
    >
      {/* 3-Phone Stage (cropped cleanly at bottom edge like SolaceUI) */}
      <div
        className={cn(
          'relative flex w-full justify-center',
          compact
            ? 'h-[260px] sm:h-[302px] md:h-[332px]'
            : 'h-[390px] sm:h-[460px] md:h-[500px]',
        )}
      >
        {images.map((img, idx) => {
          const slot = getSlot(idx)
          const isVisible = slot !== null
          const isCenter = slot === 0

          const animateProps =
            slot === 0
              ? { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 20 }
              : slot === -1
                ? {
                    x: -sideOffsetX,
                    y: sideOffsetY,
                    scale: 0.9,
                    opacity: 0.72,
                    zIndex: 10,
                  }
                : slot === 1
                  ? {
                      x: sideOffsetX,
                      y: sideOffsetY,
                      scale: 0.9,
                      opacity: 0.72,
                      zIndex: 10,
                    }
                  : { x: 0, y: sideOffsetY + 20, scale: 0.8, opacity: 0, zIndex: 0 }

          return (
            <motion.div
              key={idx}
              initial={false}
              animate={animateProps}
              transition={{
                type: 'spring',
                stiffness: 260,
                damping: 28,
              }}
              drag={isCenter && total > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.28}
              onDragEnd={(_, { offset, velocity }) => {
                const swipe = swipePower(offset.x, velocity.x)
                if (swipe < -SWIPE_CONFIDENCE_THRESHOLD) {
                  nextSlide()
                } else if (swipe > SWIPE_CONFIDENCE_THRESHOLD) {
                  prevSlide()
                }
              }}
              style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
              className={cn(
                'absolute top-0',
                isCenter && total > 1 && 'cursor-grab active:cursor-grabbing',
              )}
            >
              <PhoneDeviceFrame
                image={img}
                isCenter={isCenter}
                compact={compact}
                onClick={() => {
                  if (slot === -1) prevSlide()
                  else if (slot === 1) nextSlide()
                }}
              />
            </motion.div>
          )
        })}
      </div>

      {/* Floating Circular Controls Centered Inside Bottom of Active Phone */}
      {showControls && total > 1 && (
        <div
          className={cn(
            'absolute inset-x-0 z-30 flex items-center justify-center pointer-events-none',
            compact ? 'bottom-4 sm:bottom-5 gap-2.5' : 'bottom-7 sm:bottom-8 gap-3',
          )}
        >
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className={cn(
              'pointer-events-auto flex items-center justify-center rounded-full bg-zinc-700/80 text-white shadow-md ring-1 ring-white/15 backdrop-blur-md transition hover:bg-zinc-700 active:scale-95 cursor-pointer',
              compact ? 'size-7 sm:size-8' : 'size-9 sm:size-10',
            )}
          >
            <ChevronLeft className={compact ? 'size-3.5 sm:size-4' : 'size-4 sm:size-5'} />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            className={cn(
              'pointer-events-auto flex items-center justify-center rounded-full bg-zinc-700/80 text-white shadow-md ring-1 ring-white/15 backdrop-blur-md transition hover:bg-zinc-700 active:scale-95 cursor-pointer',
              compact ? 'size-7 sm:size-8' : 'size-9 sm:size-10',
            )}
          >
            {isPlaying ? (
              <Pause className={compact ? 'size-3 sm:size-3.5' : 'size-4'} />
            ) : (
              <Play className={cn('ml-0.5', compact ? 'size-3 sm:size-3.5' : 'size-4')} />
            )}
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className={cn(
              'pointer-events-auto flex items-center justify-center rounded-full bg-zinc-700/80 text-white shadow-md ring-1 ring-white/15 backdrop-blur-md transition hover:bg-zinc-700 active:scale-95 cursor-pointer',
              compact ? 'size-7 sm:size-8' : 'size-9 sm:size-10',
            )}
          >
            <ChevronRight className={compact ? 'size-3.5 sm:size-4' : 'size-4 sm:size-5'} />
          </button>
        </div>
      )}
    </div>
  )
}

export default PhoneCarousel
