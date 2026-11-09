import React from 'react'
import { Search } from 'lucide-react'
import CustomDropdown from '@/components/ui/customDropdown'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  {
    value: 'published',
    label: 'Published',
    dotColor: 'bg-emerald-500',
  },
  {
    value: 'draft',
    label: 'Draft',
    dotColor: 'bg-zinc-400',
  },
]

export default function ProjectFilters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search projects by title, client, or category..."
          className="w-full pl-9 pr-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-500 text-zinc-900 dark:text-zinc-100 outline-hidden transition-all"
        />
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto">
        <CustomDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_OPTIONS}
          placeholder="Filter status"
          align="right"
          popoverWidth="w-36"
        />
      </div>
    </div>
  )
}
