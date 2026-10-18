import React from 'react'
import { Users } from 'lucide-react'

export default function UserKpiCards({
  totalUsersCount = 0,
  activeCount = 0,
  inactiveCount = 0,
  suspendedCount = 0,
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          <span>Total Members</span>
          <Users className="w-4 h-4 text-zinc-400" />
        </div>
        <div className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          {totalUsersCount}
        </div>
      </div>

      <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          <span>Active</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        </div>
        <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
          {activeCount}
        </div>
      </div>

      <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          <span>Inactive</span>
          <span className="w-2 h-2 rounded-full bg-zinc-400" />
        </div>
        <div className="mt-2 text-2xl font-bold text-zinc-600 dark:text-zinc-300">
          {inactiveCount}
        </div>
      </div>

      <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          <span>Suspended</span>
          <span className="w-2 h-2 rounded-full bg-rose-500" />
        </div>
        <div className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400">
          {suspendedCount}
        </div>
      </div>
    </div>
  )
}
