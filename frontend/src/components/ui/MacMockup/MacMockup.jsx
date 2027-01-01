import { useState } from 'react'
import { cn } from '@/lib/utils'
import { StudioDisplay } from './studio-display'

const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra Large' },
]

export function MacMockup({
  defaultSize = 'md',
  showSizeSelector = true,
  src,
  alt,
  children,
  className,
  displayClassName,
  screenClassName,
}) {
  const [size, setSize] = useState(defaultSize)

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-8 p-4 sm:gap-12 sm:p-8',
        className,
      )}
    >
      {/* Tabs / Radio Toggle */}
      {showSizeSelector && (
        <div className="flex flex-wrap items-center justify-center gap-1 rounded-lg bg-gray-100 p-1 dark:bg-zinc-800">
          {SIZE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setSize(option.value)}
              className={cn(
                'rounded-md px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer',
                size === option.value
                  ? 'bg-white text-black shadow-sm dark:bg-zinc-950 dark:text-white'
                  : 'text-gray-500 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-zinc-100',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      {/* Active Studio Display */}
      <div className="flex flex-col items-center">
        <StudioDisplay
          size={size}
          src={src}
          alt={alt}
          className={displayClassName}
          screenClassName={screenClassName}
        >
          {children || (
            <div className="flex h-full items-center justify-center">
              <span className="text-2xl font-semibold">
                {SIZE_OPTIONS.find((opt) => opt.value === size)?.label}
              </span>
            </div>
          )}
        </StudioDisplay>
      </div>
    </div>
  )
}

export const IMacDashboardDemo = MacMockup

export default MacMockup
