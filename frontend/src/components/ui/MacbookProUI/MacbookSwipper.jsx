import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MacbookPro } from './MacbookProProps'

const SWIPE_CONFIDENCE_THRESHOLD = 4500

function swipePower(offset, velocity) {
  return Math.abs(offset) * velocity
}

const DEFAULT_WEB_IMAGES = [
  {
    src: '/assets/service/Dashboard.webp',
    alt: 'Business Analytics & Inventory Dashboard',
  },
  {
    src: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1440&q=80',
    alt: 'SaaS Analytics Web Platform',
  },
  {
    src: 'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=1440&q=80',
    alt: 'Modern Responsive Web Interface',
  },
  {
    src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1440&q=80',
    alt: 'Enterprise Performance Metrics Web App',
  },
]

/**
 * Interactive swipeable MacBook Pro showcase with matching floating circular controls (<, ||, >).
 */
export function MacbookSwipper({
  images = DEFAULT_WEB_IMAGES,
  autoPlay = true,
  interval = 4500,
  showControls = true,
  className,
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(autoPlay)
  const [direction, setDirection] = useState(1)
  const timerRef = useRef(null)

  const total = images.length

  const nextSlide = useCallback(() => {
    if (total === 0) return
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % total)
  }, [total])

  const prevSlide = useCallback(() => {
    if (total === 0) return
    setDirection(-1)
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

  const currentImage = images[currentIndex]

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 48 : -48,
      opacity: 0,
      scale: 0.97,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 280, damping: 28 },
        opacity: { duration: 0.28 },
        scale: { duration: 0.28 },
      },
    },
    exit: (dir) => ({
      x: dir > 0 ? -48 : 48,
      opacity: 0,
      scale: 0.97,
      transition: {
        x: { type: 'spring', stiffness: 280, damping: 28 },
        opacity: { duration: 0.22 },
        scale: { duration: 0.22 },
      },
    }),
  }

  return (
    <div
      className={cn(
        'relative flex w-full flex-col items-center justify-center select-none',
        className,
      )}
    >
      {/* Swipeable MacBook Pro Stage */}
      <div className="relative w-full max-w-[540px] xl:max-w-[580px]">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            drag={total > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.22}
            onDragEnd={(_, { offset, velocity }) => {
              const swipe = swipePower(offset.x, velocity.x)
              if (swipe < -SWIPE_CONFIDENCE_THRESHOLD) {
                nextSlide()
              } else if (swipe > SWIPE_CONFIDENCE_THRESHOLD) {
                prevSlide()
              }
            }}
            className={cn(
              'w-full',
              total > 1 && 'cursor-grab active:cursor-grabbing',
            )}
          >
            <MacbookPro
              src={currentImage.src}
              width="100%"
              height="auto"
              viewBox="0 0 650 400"
              className="w-full h-auto drop-shadow-[0_22px_38px_rgba(15,47,36,0.18)]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Floating Circular Controls matching IphoneSwipper */}
        {showControls && total > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-7 z-30 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="pointer-events-auto flex size-7 sm:size-8 items-center justify-center rounded-full bg-zinc-700/80 text-white shadow-md ring-1 ring-white/15 backdrop-blur-md transition hover:bg-zinc-700 active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="size-3.5 sm:size-4" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              className="pointer-events-auto flex size-7 sm:size-8 items-center justify-center rounded-full bg-zinc-700/80 text-white shadow-md ring-1 ring-white/15 backdrop-blur-md transition hover:bg-zinc-700 active:scale-95 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="size-3 sm:size-3.5" />
              ) : (
                <Play className="ml-0.5 size-3 sm:size-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="pointer-events-auto flex size-7 sm:size-8 items-center justify-center rounded-full bg-zinc-700/80 text-white shadow-md ring-1 ring-white/15 backdrop-blur-md transition hover:bg-zinc-700 active:scale-95 cursor-pointer"
            >
              <ChevronRight className="size-3.5 sm:size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default MacbookSwipper
