export const PRIORITY_THEMES = {
  urgent: {
    label: 'Urgent',
    badge:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-400 dark:border-red-800/60',
    dot: 'bg-red-600',
    stripe: 'border-l-red-600',
  },
  high: {
    label: 'High',
    badge:
      'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50',
    dot: 'bg-rose-500',
    stripe: 'border-l-rose-500',
  },
  medium: {
    label: 'Medium',
    badge:
      'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50',
    dot: 'bg-amber-500',
    stripe: 'border-l-amber-500',
  },
  low: {
    label: 'Low',
    badge:
      'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50',
    dot: 'bg-emerald-500',
    stripe: 'border-l-emerald-500',
  },
}

export const TICKET_TYPE_META = {
  incident: {
    label: 'Incident',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/50',
  },
  'service-request': {
    label: 'Service Request',
    badge:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/50',
  },
  change: {
    label: 'Change',
    badge:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800/50',
  },
  task: {
    label: 'Task',
    badge:
      'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
  },
}

export const STATUS_COLUMNS = [
  {
    id: 'todo',
    label: 'Open',
    headerAccent: 'text-blue-600 dark:text-blue-400',
    badgeColor: 'text-blue-700 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-300',
    activeBorder: 'border-blue-400 dark:border-blue-600',
  },
  {
    id: 'in-progress',
    label: 'In Progress',
    headerAccent: 'text-amber-600 dark:text-amber-400',
    badgeColor: 'text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300',
    activeBorder: 'border-amber-400 dark:border-amber-500/60',
  },
  {
    id: 'on-hold',
    label: 'On Hold',
    headerAccent: 'text-zinc-500 dark:text-zinc-400',
    badgeColor: 'text-zinc-700 bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300',
    activeBorder: 'border-zinc-400 dark:border-zinc-600',
  },
  {
    id: 'completed',
    label: 'Resolved',
    headerAccent: 'text-emerald-600 dark:text-emerald-400',
    badgeColor: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300',
    activeBorder: 'border-emerald-400 dark:border-emerald-500/60',
  },
]

export const TICKET_CATEGORIES = [
  'General',
  'Development',
  'Design',
  'Infrastructure',
  'Bug Fix',
  'Billing',
  'Support',
]

export function computeSlaStatus(slaDueAt, completed = false) {
  if (completed) {
    return {
      key: 'resolved',
      label: 'SLA Met',
      className:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50',
    }
  }
  if (!slaDueAt) {
    return {
      key: 'none',
      label: null,
      className: '',
    }
  }
  const due = new Date(slaDueAt)
  if (Number.isNaN(due.getTime())) {
    return { key: 'none', label: null, className: '' }
  }
  const now = Date.now()
  const diffHours = (due.getTime() - now) / (1000 * 60 * 60)
  if (diffHours < 0) {
    return {
      key: 'overdue',
      label: 'Overdue',
      className:
        'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-400 dark:border-red-800/60',
    }
  }
  if (diffHours <= 24) {
    return {
      key: 'due-soon',
      label: 'Due Soon',
      className:
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50',
    }
  }
  return {
    key: 'on-track',
    label: 'On Track',
    className:
      'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800/70 dark:text-zinc-300 dark:border-zinc-700',
  }
}
