import React from 'react'
import { Plus } from 'lucide-react'

export default function BlogHeader({ onOpenCreate }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-zinc-200/80 dark:border-zinc-800">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Blog & Articles
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Publish engineering perspectives, technical case studies, and tutorials with live inline editing.
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenCreate}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
      >
        <Plus className="w-4 h-4" />
        <span>New Article</span>
      </button>
    </div>
  )
}

