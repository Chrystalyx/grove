import React from 'react'
import { cn } from '@/lib/utils'

const SIZE_MAP = {
  sm: {
    lid: 'w-[280px] sm:w-[360px]',
    bezel: 'rounded-t-[14px] p-[7px] pb-[9px]',
    screen: 'rounded-[6px]',
    notch: 'h-2.5 w-14 rounded-b-[5px]',
    base: 'w-[314px] sm:w-[404px] h-[11px]',
    indent: 'h-[4px] w-12',
  },
  md: {
    lid: 'w-[320px] sm:w-[500px]',
    bezel: 'rounded-t-[18px] p-[9px] pb-[11px]',
    screen: 'rounded-[7px]',
    notch: 'h-3 w-20 rounded-b-[6px]',
    base: 'w-[360px] sm:w-[564px] h-[14px]',
    indent: 'h-[5px] w-16',
  },
  lg: {
    lid: 'w-[340px] sm:w-[640px]',
    bezel: 'rounded-t-[20px] p-[11px] pb-[13px]',
    screen: 'rounded-[8px]',
    notch: 'h-3.5 w-24 rounded-b-[7px]',
    base: 'w-[380px] sm:w-[720px] h-[16px]',
    indent: 'h-[5px] w-20',
  },
  xl: {
    lid: 'w-[350px] sm:w-[760px]',
    bezel: 'rounded-t-[22px] p-[12px] pb-[15px]',
    screen: 'rounded-[9px]',
    notch: 'h-4 w-28 rounded-b-[8px]',
    base: 'w-[392px] sm:w-[856px] h-[18px]',
    indent: 'h-[6px] w-24',
  },
}

const COLOR_MAP = {
  starlight: {
    rim: 'ring-[#dfd7c9]',
    baseBg: 'from-[#d8cfc0] via-[#efe8dc] to-[#cfc6b6]',
    baseEdge: 'bg-[#b9b0a0]',
    indent: 'bg-[#bdb4a4]',
  },
  silver: {
    rim: 'ring-[#d4d6d9]',
    baseBg: 'from-[#c7c9cc] via-[#e6e7e9] to-[#bfc1c4]',
    baseEdge: 'bg-[#a6a8ab]',
    indent: 'bg-[#a8aaad]',
  },
  'space-gray': {
    rim: 'ring-[#7e8084]',
    baseBg: 'from-[#6c6e72] via-[#8b8d91] to-[#636569]',
    baseEdge: 'bg-[#4f5155]',
    indent: 'bg-[#56585c]',
  },
  midnight: {
    rim: 'ring-[#374151]',
    baseBg: 'from-[#1f2937] via-[#374151] to-[#18202c]',
    baseEdge: 'bg-[#111827]',
    indent: 'bg-[#111827]',
  },
}

/**
 * MacBook hardware frame supporting `macbook-air` and `macbook-pro` variants,
 * authentic Apple finishes (`starlight`, `silver`, `space-gray`, `midnight`),
 * and 16:10 video/UI screen viewport.
 */
export function Macbook({
  size = 'md',
  variant = 'macbook-air',
  color = 'starlight',
  children,
  className,
  screenClassName,
}) {
  const preset = SIZE_MAP[size] || SIZE_MAP.md
  const finish = COLOR_MAP[color] || COLOR_MAP.starlight
  const isPro = variant === 'macbook-pro'

  return (
    <div
      className={cn(
        'relative flex flex-col items-center select-none',
        className,
      )}
    >
      {/* Display Lid */}
      <div
        className={cn(
          'relative bg-[#0b0b0d] ring-2 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.3)] transition-all duration-300',
          preset.lid,
          preset.bezel,
          finish.rim,
        )}
      >
        {/* Subtle metallic inner rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10"
        />

        {/* 16:10 Screen Area */}
        <div
          className={cn(
            'relative aspect-[16/10] w-full overflow-hidden bg-zinc-950',
            preset.screen,
            screenClassName,
          )}
        >
          {/* Camera Notch */}
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-0 left-1/2 z-20 flex -translate-x-1/2 items-center justify-center bg-[#0b0b0d]',
              preset.notch,
            )}
          >
            <span className="size-1.5 rounded-full bg-zinc-800 ring-1 ring-indigo-950/80" />
          </div>

          {/* Screen Content (Video or UI) */}
          <div className="relative size-full">{children}</div>
        </div>
      </div>

      {/* Machined Aluminum Deck / Base */}
      <div
        aria-hidden="true"
        className={cn(
          'relative flex justify-center rounded-b-[10px] rounded-t-[2px] bg-linear-to-r shadow-[0_14px_28px_-8px_rgba(0,0,0,0.28)] transition-all duration-300',
          preset.base,
          finish.baseBg,
          isPro && 'h-[16px]',
        )}
      >
        {/* Center Thumb-Notch Indent */}
        <div
          className={cn(
            'rounded-b-full opacity-80 shadow-inner',
            preset.indent,
            finish.indent,
          )}
        />

        {/* Lower Tapered Chassis Shadow Strip */}
        <div
          className={cn(
            'absolute inset-x-2 bottom-0 h-[2.5px] rounded-b-full opacity-75',
            finish.baseEdge,
          )}
        />
      </div>

      {/* Subtle Rubber Feet & Ambient Floor Shadow */}
      <div
        aria-hidden="true"
        className="mt-0.5 h-1.5 w-[78%] rounded-full bg-black/15 blur-sm"
      />
    </div>
  )
}

export default Macbook
