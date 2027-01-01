import React from 'react'
import { cn } from '@/lib/utils'

const SIZE_CONFIG = {
  sm: {
    frame: 'w-[280px] sm:w-[360px]',
    bezel: 'rounded-[14px] p-[9px]',
    screen: 'rounded-[6px]',
    camera: 'size-1.5 top-[3.5px]',
    neck: 'h-9 w-16',
    base: 'h-2 w-28',
  },
  md: {
    frame: 'w-[320px] sm:w-[500px]',
    bezel: 'rounded-[18px] p-[12px]',
    screen: 'rounded-[7px]',
    camera: 'size-1.5 top-[4.5px]',
    neck: 'h-12 w-20',
    base: 'h-2.5 w-36',
  },
  lg: {
    frame: 'w-[340px] sm:w-[640px]',
    bezel: 'rounded-[20px] p-[14px]',
    screen: 'rounded-[8px]',
    camera: 'size-2 top-[5px]',
    neck: 'h-14 w-24',
    base: 'h-2.5 w-44',
  },
  xl: {
    frame: 'w-[350px] sm:w-[780px]',
    bezel: 'rounded-[22px] p-[16px]',
    screen: 'rounded-[9px]',
    camera: 'size-2 top-[5.5px]',
    neck: 'h-16 w-28',
    base: 'h-3 w-52',
  },
}

/**
 * Apple Studio Display hardware frame with machined aluminum rim,
 * black glass bezel, centered webcam lens, and brushed aluminum stand.
 */
export function StudioDisplay({
  size = 'md',
  src,
  alt = 'Studio Display preview',
  children,
  showCamera = true,
  showStand = true,
  className,
  screenClassName,
}) {
  const preset = SIZE_CONFIG[size] || SIZE_CONFIG.md

  return (
    <div
      className={cn(
        'relative flex flex-col items-center select-none transition-all duration-300',
        preset.frame,
        className,
      )}
    >
      {/* Display Enclosure: Outer Aluminum Rim + Matte Black Glass Bezel */}
      <div
        className={cn(
          'relative w-full bg-[#0d0d0f] ring-2 ring-zinc-300/90 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.28)] transition-all duration-300 dark:ring-zinc-600/80',
          preset.bezel,
        )}
      >
        {/* Subtle top-edge metallic sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10"
        />

        {/* Centered Webcam Lens */}
        {showCamera && (
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 rounded-full bg-zinc-800 ring-1 ring-zinc-700/80',
              preset.camera,
            )}
          >
            <span className="absolute inset-[25%] rounded-full bg-indigo-950/90" />
          </div>
        )}

        {/* 16:9 Active Screen Viewport */}
        <div
          className={cn(
            'relative aspect-video w-full overflow-hidden bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100',
            preset.screen,
            screenClassName,
          )}
        >
          {src ? (
            <img
              src={src}
              alt={alt}
              className="size-full object-cover object-top"
              loading="lazy"
            />
          ) : (
            children
          )}
        </div>
      </div>

      {/* Machined Aluminum Stand */}
      {showStand && (
        <div aria-hidden="true" className="relative flex flex-col items-center">
          {/* Vertical Aluminum Neck */}
          <div
            className={cn(
              'relative bg-linear-to-b from-zinc-400 via-zinc-200 to-zinc-300 transition-all duration-300 dark:from-zinc-700 dark:via-zinc-600 dark:to-zinc-700',
              preset.neck,
            )}
          >
            {/* Under-display shadow */}
            <div className="absolute inset-x-0 top-0 h-2.5 bg-linear-to-b from-black/25 to-transparent" />
          </div>

          {/* Flat Aluminum Base Plate */}
          <div
            className={cn(
              'relative rounded-t-[2px] rounded-b-[4px] bg-linear-to-r from-zinc-300 via-zinc-100 to-zinc-300 shadow-[0_8px_18px_-4px_rgba(0,0,0,0.28)] ring-1 ring-zinc-400/50 transition-all duration-300 dark:from-zinc-700 dark:via-zinc-500 dark:to-zinc-700 dark:ring-zinc-600/60',
              preset.base,
            )}
          />

          {/* Soft ambient floor shadow */}
          <div className="mt-1 h-1.5 w-3/4 rounded-full bg-black/15 blur-sm" />
        </div>
      )}
    </div>
  )
}

export default StudioDisplay
