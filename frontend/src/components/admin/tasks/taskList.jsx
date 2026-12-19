import React from 'react'
import { MessageSquare, Paperclip, Check } from 'lucide-react'
import {
  PRIORITY_THEMES,
  TICKET_TYPE_META,
  STATUS_COLUMNS,
  computeSlaStatus,
} from './taskData'

const STATUS_MAP = Object.fromEntries(STATUS_COLUMNS.map((c) => [c.id, c]))

export default function TaskList({
  tasks = [],
  onToggleTask = () => {},
  onSelectTask = () => {},
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 p-12 text-center">
        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          No tickets match the current filters
        </p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Adjust your search or create a new ticket.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <th className="py-3 pl-4 pr-2 w-10">Done</th>
            <th className="py-3 px-3">Ticket ID</th>
            <th className="py-3 px-3">Subject</th>
            <th className="py-3 px-3">Type</th>
            <th className="py-3 px-3">Status</th>
            <th className="py-3 px-3">Priority</th>
            <th className="py-3 px-3">Category</th>
            <th className="py-3 px-3">Requester</th>
            <th className="py-3 px-3">Technician</th>
            <th className="py-3 px-3">SLA</th>
            <th className="py-3 pr-4 pl-2 text-right">Notes</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
          {tasks.map((task) => {
            const pTheme = PRIORITY_THEMES[task.priority] || PRIORITY_THEMES.medium
            const typeMeta = TICKET_TYPE_META[task.ticketType] || TICKET_TYPE_META.task
            const statusMeta = STATUS_MAP[task.status] || STATUS_MAP.todo
            const sla = computeSlaStatus(task.slaDueAt || task.rawDueDate, task.completed)

            return (
              <tr
                key={task.id}
                onClick={() => onSelectTask(task)}
                className={`border-l-4 ${pTheme.stripe} hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 cursor-pointer transition-colors`}
              >
                <td
                  className="py-3 pl-4 pr-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleTask(task.id)
                  }}
                >
                  <button
                    type="button"
                    aria-label={task.completed ? 'Reopen ticket' : 'Resolve ticket'}
                    className={`w-4 h-4 rounded border flex items-center justify-center transition-colors cursor-pointer ${
                      task.completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-zinc-300 dark:border-zinc-600 hover:border-blue-500'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3" />}
                  </button>
                </td>
                <td className="py-3 px-3 font-mono font-semibold text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                  #{task.ticketNumber || task.id.slice(0, 6).toUpperCase()}
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`font-semibold text-zinc-900 dark:text-zinc-100 ${
                      task.completed ? 'line-through opacity-60' : ''
                    }`}
                  >
                    {task.title}
                  </span>
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${typeMeta.badge}`}>
                    {typeMeta.label}
                  </span>
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <div className="flex flex-col items-start gap-0.5">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusMeta.badgeColor}`}>
                      {statusMeta.label}
                    </span>
                    {task.status === 'on-hold' && task.onHoldUntil && (
                      <span
                        title={task.onHoldReason || 'Scheduled on hold'}
                        className="text-[10px] text-zinc-500 dark:text-zinc-400"
                      >
                        → {task.onHoldNextStatus === 'todo' ? 'Open' : task.onHoldNextStatus === 'completed' ? 'Resolved' : 'In Progress'} @ {new Date(task.onHoldUntil).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold ${pTheme.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${pTheme.dot}`} />
                    {pTheme.label}
                  </span>
                </td>
                <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                  {task.category || 'General'}
                </td>
                <td className="py-3 px-3 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                  {task.requesterName || '-'}
                </td>
                <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                  {task.assignee?.name || 'Unassigned'}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  {sla.label ? (
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${sla.className}`}>
                      {sla.label}
                    </span>
                  ) : (
                    <span className="text-zinc-400">-</span>
                  )}
                </td>
                <td className="py-3 pr-4 pl-2 text-right whitespace-nowrap text-zinc-400 tabular-nums">
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-0.5">
                      <MessageSquare className="w-3 h-3" />
                      {task.commentsCount || 0}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <Paperclip className="w-3 h-3" />
                      {task.attachmentsCount || 0}
                    </span>
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
