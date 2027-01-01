import React from 'react'
import { cn } from '@/lib/utils'

export function SafariMockup({ image, src, alt = 'Preview', url, className }) {
  const imageSrc = image || src

  return (
    <div
      className={cn(
        'w-full max-w-[760px] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-muted shadow-md overflow-hidden',
        className,
      )}
    >
      {/* Browser top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center space-x-2">
          <span className="size-3 bg-red-400 rounded-full" />
          <span className="size-3 bg-yellow-400 rounded-full" />
          <span className="size-3 bg-green-500 rounded-full" />
        </div>
        <div className="flex-1 mx-4 bg-gray-200 dark:bg-zinc-800 rounded-md h-5 max-w-md flex items-center justify-center px-3">
          {url && (
            <span className="truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {url}
            </span>
          )}
        </div>
        <div className="size-4" />
      </div>

      {/* Preview area */}
      <div className="bg-gray-100 dark:bg-zinc-800 aspect-video flex items-center justify-center overflow-hidden">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={alt}
            loading="lazy"
            className="size-full object-cover object-top"
          />
        ) : (
          <div className="text-sm text-gray-500 dark:text-gray-400">
            No preview image
          </div>
        )}
      </div>
    </div>
  )
}

export const Safari_01 = SafariMockup

export default SafariMockup
