import React from 'react'
import {
  Menu as DragIcon,
  Check,
  Calendar,
  MessageSquare,
  Paperclip,
  MoreHorizontal,
} from 'lucide-react'

export default function TaskList({ tasks = [], onToggleTask = () => {} }) {
  // Group tasks by status
  const todoTasks = tasks.filter((t) => t.status === 'todo')
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress')
  const completedTasks = tasks.filter((t) => t.status === 'completed')

  return (
    <div className="space-y-8">
      {/* To Do Group */}
      {todoTasks.length > 0 && (
        <TaskGroup
          title="To Do"
          count={todoTasks.length}
          tasks={todoTasks}
          onToggleTask={onToggleTask}
        />
      )}

      {/* In Progress Group */}
      {inProgressTasks.length > 0 && (
        <TaskGroup
          title="In Progress"
          count={inProgressTasks.length}
          tasks={inProgressTasks}
          onToggleTask={onToggleTask}
          badgeColor="text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400"
        />
      )}

      {/* Completed Group */}
      {completedTasks.length > 0 && (
        <TaskGroup
          title="Completed"
          count={completedTasks.length}
          tasks={completedTasks}
          onToggleTask={onToggleTask}
          badgeColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400"
        />
      )}
    </div>
  )
}

function TaskGroup({
  title,
  count,
  tasks = [],
  onToggleTask = () => {},
  badgeColor = 'text-zinc-600 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300',
}) {
  return (
    <div className="space-y-3">
      {/* Section Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100 tracking-tight">
            {title}
          </h3>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${badgeColor}`}
          >
            {count}
          </span>
        </div>
        <button
          type="button"
          className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title="Section options"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* List Items Container */}
      <div className="space-y-2">
        {tasks.map((task) => {
          const isChecked = task.completed

          return (
            <div
              key={task.id}
              className="group flex items-center justify-between gap-3 p-3.5 sm:px-4 bg-white dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs transition-all"
            >
              {/* Left Details */}
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                {/* Drag Handle Icon */}
                <button
                  type="button"
                  className="cursor-grab text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-400 dark:group-hover:text-zinc-400 transition-colors shrink-0"
                  title="Drag to reorder"
                >
                  <DragIcon className="w-4 h-4" />
                </button>

                {/* Custom Checkbox */}
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className={`w-5 h-5 rounded-md flex items-center justify-center transition-all shrink-0 ${
                    isChecked
                      ? 'bg-blue-600 text-white shadow-2xs shadow-blue-500/20'
                      : 'border-2 border-zinc-300 dark:border-zinc-700 hover:border-blue-500 dark:hover:border-blue-400'
                  }`}
                  aria-label={isChecked ? 'Mark incomplete' : 'Mark complete'}
                >
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </button>

                {/* Title */}
                <span
                  onClick={() => onToggleTask(task.id)}
                  className={`text-sm font-medium truncate cursor-pointer transition-colors ${
                    isChecked
                      ? 'line-through text-zinc-400 dark:text-zinc-500'
                      : 'text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  {task.title}
                </span>
              </div>

              {/* Right Meta Badges */}
              <div className="flex items-center gap-3.5 sm:gap-4 shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
                {/* Tag Pill */}
                {task.tag && (
                  <span
                    className={`hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${task.tagColor}`}
                  >
                    {task.tag}
                  </span>
                )}

                {/* Due Date */}
                {task.dueDate && (
                  <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                    <span>{task.dueDate}</span>
                  </div>
                )}

                {/* Comments Count */}
                {task.commentsCount > 0 && (
                  <div className="hidden md:flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{task.commentsCount}</span>
                  </div>
                )}

                {/* Attachments Count */}
                {task.attachmentsCount > 0 && (
                  <div className="hidden md:flex items-center gap-1">
                    <Paperclip className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{task.attachmentsCount}</span>
                  </div>
                )}

                {/* Assignee Avatar */}
                {task.assignee && (
                  <div className="relative shrink-0 ml-1">
                    {task.assignee.avatar ? (
                      <img
                        src={task.assignee.avatar}
                        alt={task.assignee.name}
                        className="w-6 h-6 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
                        title={task.assignee.name}
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-violet-600 text-white font-semibold text-[10px] flex items-center justify-center">
                        {task.assignee.initials}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
