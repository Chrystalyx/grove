import React from 'react'
import { Newspaper, Plus } from 'lucide-react'

export default function BlogEmptyState({
  searchQuery,
  statusFilter,
  onOpenCreate,
}) {
  return (
    <div className="text-center py-16 px-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl">
      <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 grid place-items-center mx-auto mb-3 text-zinc-400">
        <Newspaper className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
        No articles found
      </h3>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
        {searchQuery || statusFilter !== 'all'
          ? 'No articles match your search or filter criteria.'
          : 'No blog articles published yet in the database. Write your first article.'}
      </p>
      <button
        type="button"
        onClick={onOpenCreate}
        className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Write First Article</span>
      </button>
    </div>
  )
}

