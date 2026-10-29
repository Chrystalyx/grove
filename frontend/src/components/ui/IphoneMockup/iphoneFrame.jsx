import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Ultra-realistic iPhone Mockup Frame with Dynamic Island and titanium edges.
 */
export function IphoneFrame({
  children,
  className,
  aspectRatio = 'aspect-[9/19.5]',
  screenClassName,
  ...props
}) {
  return (
    <div
      className={cn(
        'relative mx-auto w-full max-w-[280px] sm:max-w-[320px] select-none',
        className
      )}
      {...props}
    >
      {/* Outer Titanium Frame */}
      <div className="relative rounded-[48px] sm:rounded-[54px] p-2.5 sm:p-3 bg-gradient-to-b from-zinc-700 via-zinc-800 to-zinc-950 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4),0_0_40px_rgba(0,0,0,0.15)] ring-1 ring-white/20">
        {/* Left Side Buttons (Volume Up / Down / Action) */}
        <div className="absolute -left-[5px] top-24 h-7 w-[3px] rounded-l-md bg-zinc-600" />
        <div className="absolute -left-[5px] top-36 h-12 w-[3px] rounded-l-md bg-zinc-600" />
        <div className="absolute -left-[5px] top-52 h-12 w-[3px] rounded-l-md bg-zinc-600" />

        {/* Right Side Button (Power) */}
        <div className="absolute -right-[5px] top-32 h-16 w-[3px] rounded-r-md bg-zinc-600" />

        {/* Inner Bezel & Screen Window */}
        <div
          className={cn(
            'relative overflow-hidden rounded-[38px] sm:rounded-[44px] bg-black',
            aspectRatio,
            screenClassName
          )}
        >
          {/* Dynamic Island */}
          <div className="absolute top-2.5 sm:top-3 inset-x-0 z-30 flex justify-center pointer-events-none">
            <div className="flex h-5 w-20 sm:h-6 sm:w-24 items-center justify-between rounded-full bg-black px-2 shadow-sm ring-1 ring-white/10">
              <div className="size-2 rounded-full bg-zinc-900 border border-zinc-800" />
              <div className="size-2 rounded-full bg-zinc-900/90 ring-1 ring-indigo-950/40" />
            </div>
          </div>

          {/* Screen Content */}
          <div className="relative size-full overflow-hidden">
            {children}
          </div>

          {/* Bottom Home Indicator Bar */}
          <div className="absolute bottom-1.5 inset-x-0 z-30 flex justify-center pointer-events-none">
            <div className="h-1 w-28 sm:w-32 rounded-full bg-white/40 backdrop-blur-xs" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default IphoneFrame;
