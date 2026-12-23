import React from 'react'

export default function MetricCard({
  label,
  value,
  subtitle,
  icon: Icon,
  progress = null,
  accentClass = 'text-emerald-600 dark:text-emerald-400',
  barClass = 'bg-emerald-500',
  className = '',
}) {
  return (
    <div
      className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 shadow-2xs transition-all hover:border-zinc-300 dark:hover:border-zinc-700 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
        {Icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
            <Icon className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums">
          {value}
        </p>
        {typeof progress === 'number' && (
          <span className={`text-xs font-bold tabular-nums ${accentClass}`}>
            {Math.max(0, Math.min(100, progress))}%
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{subtitle}</p>
      )}

      {typeof progress === 'number' && (
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${barClass}`}
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      )}
    </div>
  )
}
