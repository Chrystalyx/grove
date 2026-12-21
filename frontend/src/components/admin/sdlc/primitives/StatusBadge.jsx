import React from 'react'

const BADGE_STYLES = {
  'not-started': {
    label: 'Not Started',
    pill: 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:border-zinc-700',
    dot: 'bg-zinc-400',
    glow: '',
  },
  'in-progress': {
    label: 'In Progress',
    pill: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
    glow: 'shadow-[0_0_8px_rgba(245,158,11,0.65)]',
  },
  blocked: {
    label: 'Blocked',
    pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
    glow: 'shadow-[0_0_8px_rgba(244,63,94,0.7)]',
  },
  completed: {
    label: 'Completed',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
    glow: 'shadow-[0_0_8px_rgba(16,185,129,0.6)]',
  },
  draft: {
    label: 'Draft',
    pill: 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:border-zinc-700',
    dot: 'bg-zinc-400',
    glow: '',
  },
  'in-review': {
    label: 'In Review',
    pill: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
    dot: 'bg-blue-500',
    glow: 'shadow-[0_0_8px_rgba(59,130,246,0.6)]',
  },
  approved: {
    label: 'Approved',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
    glow: 'shadow-[0_0_8px_rgba(16,185,129,0.6)]',
  },
  idle: {
    label: 'Idle',
    pill: 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:border-zinc-700',
    dot: 'bg-zinc-400',
    glow: '',
  },
  running: {
    label: 'Running',
    pill: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
    dot: 'bg-blue-500 animate-pulse',
    glow: 'shadow-[0_0_8px_rgba(59,130,246,0.75)]',
  },
  passed: {
    label: 'Passed',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
    glow: 'shadow-[0_0_8px_rgba(16,185,129,0.7)]',
  },
  failed: {
    label: 'Failed',
    pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
    glow: 'shadow-[0_0_8px_rgba(244,63,94,0.75)]',
  },
}

export default function StatusBadge({ status = 'not-started', label, className = '' }) {
  const style = BADGE_STYLES[status] || BADGE_STYLES['not-started']
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${style.pill} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${style.dot} ${style.glow}`} />
      <span>{label || style.label}</span>
    </span>
  )
}
