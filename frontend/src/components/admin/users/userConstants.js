
export const ROLE_CONFIG = {
  'Super Admin': {
    badge: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    dot: 'bg-indigo-500',
  },
  'Lead Developer': {
    badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  'DevOps Engineer': {
    badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    dot: 'bg-purple-500',
  },
  'UI/UX Designer': {
    badge: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20',
    dot: 'bg-pink-500',
  },
  'Product Manager': {
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    dot: 'bg-amber-500',
  },
  'QA Specialist': {
    badge: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    dot: 'bg-teal-500',
  },
  'Frontend Developer': {
    badge: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    dot: 'bg-cyan-500',
  },
  'Security Engineer': {
    badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    dot: 'bg-rose-500',
  },
}

export const ROLE_OPTIONS = [
  { value: 'all', label: 'All Roles' },
  { value: 'Super Admin', label: 'Super Admin', dotColor: 'bg-indigo-500' },
  { value: 'Lead Developer', label: 'Lead Developer', dotColor: 'bg-emerald-500' },
  { value: 'Frontend Developer', label: 'Frontend Developer', dotColor: 'bg-cyan-500' },
  { value: 'DevOps Engineer', label: 'DevOps Engineer', dotColor: 'bg-purple-500' },
  { value: 'UI/UX Designer', label: 'UI/UX Designer', dotColor: 'bg-pink-500' },
  { value: 'Product Manager', label: 'Product Manager', dotColor: 'bg-amber-500' },
  { value: 'QA Specialist', label: 'QA Specialist', dotColor: 'bg-teal-500' },
  { value: 'Security Engineer', label: 'Security Engineer', dotColor: 'bg-rose-500' },
]

export const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'active', label: 'Active', dotColor: 'bg-emerald-500' },
  { value: 'inactive', label: 'Inactive', dotColor: 'bg-zinc-400' },
  { value: 'suspended', label: 'Suspended', dotColor: 'bg-rose-500' },
]
