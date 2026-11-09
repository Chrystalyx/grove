import React from 'react'
import { Briefcase, Plus } from 'lucide-react'

export default function ProjectEmptyState({
  searchQuery,
  statusFilter,
  onOpenCreate,
}) {
  return (
    <div className="text-center py-16 px-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl">
      <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 grid place-items-center mx-auto mb-3 text-zinc-400">
        <Briefcase className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
        No projects found
      </h3>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
        {searchQuery || statusFilter !== 'all'
          ? 'No projects match your search or filter criteria.'
          : 'No project case studies recorded yet in the database. Create your first project.'}
      </p>
      <button
        type="button"
        onClick={onOpenCreate}
        className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Create First Project</span>
      </button>
    </div>
  )
}
