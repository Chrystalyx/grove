import React from 'react'

export default function ChartCard({
  title,
  subtitle,
  action = null,
  empty = false,
  emptyMessage = 'No data recorded yet.',
  children,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-5 shadow-2xs ${className}`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 tracking-tight truncate">
            {title}
          </h4>
          {subtitle && (
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div className="flex-1 min-h-[210px] flex flex-col justify-center">
        {empty ? (
          <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 py-10 px-4 text-center">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{emptyMessage}</p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  )
}
