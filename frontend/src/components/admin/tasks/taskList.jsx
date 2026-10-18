import React, { useState, useEffect, useRef } from 'react'
import {
  Menu as DragIcon,
  Check,
  Calendar,
  Paperclip,
  MoreHorizontal,
} from 'lucide-react'
import gsap from 'gsap'
import { PRIORITY_THEMES } from './taskData'

export default function TaskList({
  tasks = [],
  onToggleTask = () => {},
  onMoveTask = () => {},
  onSelectTask = () => {},
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null)
  const [dragEnabledTaskId, setDragEnabledTaskId] = useState(null)
  const [dragOverStatus, setDragOverStatus] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const [justDroppedId, setJustDroppedId] = useState(null)

  const rowRefs = useRef({})

  // Reset drag enabled on window mouseup
  useEffect(() => {
    const handleMouseUp = () => setDragEnabledTaskId(null)
    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [])

  // Animation on dropped task
  useEffect(() => {
    if (!justDroppedId) return
    const el = rowRefs.current[justDroppedId]
    if (el) {
      gsap.fromTo(
        el,
        { scale: 0.98, y: -4 },
        { scale: 1, y: 0, duration: 0.35, ease: 'back.out(2)' },
      )
    }
    const timer = setTimeout(() => setJustDroppedId(null), 400)
    return () => clearTimeout(timer)
  }, [justDroppedId])

  // Drag handlers
  const handleDragStart = (e, task) => {
    setDraggedTaskId(task.id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', task.id)
  }

  const handleDragEnd = () => {
    setDraggedTaskId(null)
    setDragEnabledTaskId(null)
    setDragOverStatus(null)
    setDragOverIndex(null)
  }

  const handleSectionDragOver = (e, status) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverStatus !== status) {
      setDragOverStatus(status)
    }
  }

  const handleRowDragOver = (e, status, idx) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    setDragOverStatus(status)

    const rect = e.currentTarget.getBoundingClientRect()
    const midY = rect.top + rect.height / 2
    const isBelow = e.clientY > midY
    setDragOverIndex(isBelow ? idx + 1 : idx)
  }

  const handleDrop = (e, targetStatus) => {
    e.preventDefault()
    e.stopPropagation()

    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId
    if (!taskId) return

    onMoveTask(taskId, targetStatus, dragOverIndex)
    setJustDroppedId(taskId)
    handleDragEnd()
  }

  // Group tasks by status
  const todoTasks = tasks.filter((t) => t.status === 'todo')
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress')
  const completedTasks = tasks.filter((t) => t.status === 'completed')

  const groups = [
    {
      id: 'todo',
      title: 'To Do',
      tasks: todoTasks,
      badgeColor: 'text-zinc-600 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300',
    },
    {
      id: 'in-progress',
      title: 'In Progress',
      tasks: inProgressTasks,
      badgeColor: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400',
    },
    {
      id: 'completed',
      title: 'Completed',
      tasks: completedTasks,
      badgeColor: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400',
    },
  ]

  return (
    <div className="space-y-8 select-none">
      {groups.map((group) => {
        const isTargetSection = dragOverStatus === group.id

        return (
          <div
            key={group.id}
            onDragOver={(e) => handleSectionDragOver(e, group.id)}
            onDrop={(e) => handleDrop(e, group.id)}
            className="space-y-3"
          >
            {/* Section Header */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5">
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100 tracking-tight">
                  {group.title}
                </h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${group.badgeColor}`}
                >
                  {group.tasks.length}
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
            <div
              className={`space-y-2 min-h-[44px] p-1 rounded-2xl transition-colors ${
                isTargetSection && group.tasks.length === 0
                  ? 'border-2 border-dashed border-blue-500/60 bg-blue-500/10 dark:bg-blue-500/15'
                  : ''
              }`}
            >
              {group.tasks.length === 0 ? (
                <div className="py-4 text-center text-xs text-zinc-400 dark:text-zinc-500">
                  {isTargetSection ? 'Drop task here' : 'No tasks in this section'}
                </div>
              ) : (
                group.tasks.map((task, idx) => {
                  const isChecked = task.completed
                  const isDraggingThis = draggedTaskId === task.id
                  const showDropIndicatorBefore =
                    isTargetSection &&
                    dragOverIndex === idx &&
                    draggedTaskId !== task.id

                  return (
                    <React.Fragment key={task.id}>
                      {/* Drop indicator above this row */}
                      {showDropIndicatorBefore && (
                        <div className="h-8 my-1 rounded-xl border-2 border-dashed border-blue-500/60 bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center text-xs font-semibold text-blue-600 dark:text-blue-400 animate-pulse transition-all">
                          Drop here
                        </div>
                      )}

                      <div
                        ref={(el) => (rowRefs.current[task.id] = el)}
                        draggable={dragEnabledTaskId === task.id}
                        onDragStart={(e) => handleDragStart(e, task)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => handleRowDragOver(e, group.id, idx)}
                        onClick={() => {
                          if (!draggedTaskId) onSelectTask(task)
                        }}
                        className={`group flex items-center justify-between gap-3 p-3.5 sm:px-4 bg-white dark:bg-zinc-900/90 border rounded-2xl transition-all cursor-pointer ${
                          isDraggingThis
                            ? 'opacity-40 scale-[0.99] border-blue-400 dark:border-blue-500 ring-2 ring-blue-500/30'
                            : 'border-zinc-200/80 dark:border-zinc-800/80 hover:border-blue-400 dark:hover:border-blue-500/60 hover:shadow-xs'
                        }`}
                      >
                        {/* Left Details */}
                        <div className="flex items-center gap-3.5 flex-1 min-w-0">
                          {/* Drag Handle Icon (Only dragging from this button) */}
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.stopPropagation()
                              setDragEnabledTaskId(task.id)
                            }}
                            onTouchStart={(e) => {
                              e.stopPropagation()
                              setDragEnabledTaskId(task.id)
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 -ml-1 rounded-lg cursor-grab active:cursor-grabbing text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
                            title="Drag to reorder"
                          >
                            <DragIcon className="w-4 h-4 pointer-events-none" />
                          </button>

                          {/* Custom Checkbox */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onToggleTask(task.id)
                            }}
                            className={`w-5 h-5 rounded-md flex items-center justify-center transition-all shrink-0 cursor-pointer ${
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
                            className={`text-sm font-medium truncate transition-colors ${
                              isChecked
                                ? 'line-through text-zinc-400 dark:text-zinc-500'
                                : 'text-zinc-800 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400'
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>

                        {/* Right Meta Badges */}
                        <div className="flex items-center gap-3.5 sm:gap-4 shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
                          {/* Priority Level Pill (Low, Medium, High) */}
                          {task.priority && (() => {
                            const pTheme =
                              PRIORITY_THEMES[task.priority] || PRIORITY_THEMES.medium
                            return (
                              <span
                                className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${pTheme.badge}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${pTheme.dot}`} />
                                <span>{pTheme.label}</span>
                              </span>
                            )
                          })()}

                          {/* Due Date */}
                          {task.dueDate && (
                            <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                              <Calendar className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                              <span>{task.dueDate}</span>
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
                    </React.Fragment>
                  )
                })
              )}

              {/* Drop indicator at the bottom of the section */}
              {isTargetSection &&
                group.tasks.length > 0 &&
                dragOverIndex >= group.tasks.length && (
                  <div className="h-8 my-1 rounded-xl border-2 border-dashed border-blue-500/60 bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center text-xs font-semibold text-blue-600 dark:text-blue-400 animate-pulse transition-all">
                    Drop here
                  </div>
                )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
