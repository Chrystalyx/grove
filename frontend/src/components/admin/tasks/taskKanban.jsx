import React, { useState, useRef, useEffect } from 'react'
import {
  Calendar,
  MessageSquare,
  Paperclip,
  MoreHorizontal,
  Plus,
  GripVertical,
  CheckCircle2,
  Clock,
  Circle,
  FolderKanban,
} from 'lucide-react'
import gsap from 'gsap'
import { PRIORITY_THEMES } from './taskData'

export default function TaskKanban({
  tasks = [],
  onMoveTask = () => {},
  onOpenNewTask = () => {},
  onSelectTask = () => {},
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null)
  const [dragEnabledTaskId, setDragEnabledTaskId] = useState(null)
  const [dragOverColumn, setDragOverColumn] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const [justDroppedId, setJustDroppedId] = useState(null)

  const cardRefs = useRef({})

  // Reset drag enabled on mouseup anywhere
  useEffect(() => {
    const handleMouseUp = () => setDragEnabledTaskId(null)
    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [])

  const columns = [
    {
      id: 'todo',
      title: 'To Do',
      icon: Circle,
      badgeColor: 'text-zinc-600 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300',
      activeBorder: 'border-zinc-400 dark:border-zinc-600',
    },
    {
      id: 'in-progress',
      title: 'In Progress',
      icon: Clock,
      badgeColor: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400',
      activeBorder: 'border-amber-400 dark:border-amber-500/60',
    },
    {
      id: 'completed',
      title: 'Completed',
      icon: CheckCircle2,
      badgeColor: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400',
      activeBorder: 'border-emerald-400 dark:border-emerald-500/60',
    },
  ]

  // GSAP animation for dropped task
  useEffect(() => {
    if (!justDroppedId) return
    const el = cardRefs.current[justDroppedId]
    if (el) {
      gsap.fromTo(
        el,
        {
          scale: 0.94,
          y: -8,
        },
        {
          scale: 1,
          y: 0,
          duration: 0.35,
          ease: 'back.out(2)',
        },
      )
    }
    const timer = setTimeout(() => setJustDroppedId(null), 400)
    return () => clearTimeout(timer)
  }, [justDroppedId])

  // Initial load stagger animation with GSAP
  useEffect(() => {
    const cards = Object.values(cardRefs.current).filter(Boolean)
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.3, stagger: 0.03, ease: 'power2.out' },
      )
    }
  }, [])

  // Drag Handlers
  const handleDragStart = (e, task) => {
    setDraggedTaskId(task.id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', task.id)

    // Visual feedback on drag start
    const el = cardRefs.current[task.id]
    if (el) {
      gsap.to(el, { scale: 0.98, opacity: 0.45, duration: 0.15 })
    }
  }

  const handleDragEnd = (e, taskId) => {
    setDraggedTaskId(null)
    setDragEnabledTaskId(null)
    setDragOverColumn(null)
    setDragOverIndex(null)

    const el = cardRefs.current[taskId]
    if (el) {
      gsap.to(el, { scale: 1, opacity: 1, duration: 0.2 })
    }
  }

  const handleColumnDragOver = (e, colId) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId)
    }
  }

  const handleColumnDragLeave = (e, colId) => {
    // Check if genuinely leaving the column container
    if (e.currentTarget.contains(e.relatedTarget)) return
    if (dragOverColumn === colId) {
      setDragOverColumn(null)
      setDragOverIndex(null)
    }
  }

  const handleCardDragOver = (e, colId, idx) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'

    setDragOverColumn(colId)
    const rect = e.currentTarget.getBoundingClientRect()
    const midY = rect.top + rect.height / 2
    const isBelow = e.clientY > midY
    setDragOverIndex(isBelow ? idx + 1 : idx)
  }

  const handleDrop = (e, colId) => {
    e.preventDefault()
    e.stopPropagation()

    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId
    if (!taskId) return

    onMoveTask(taskId, colId, dragOverIndex)
    setJustDroppedId(taskId)
    setDraggedTaskId(null)
    setDragOverColumn(null)
    setDragOverIndex(null)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
      {columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id)
        const isTargetCol = dragOverColumn === col.id
        const ColIcon = col.icon

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleColumnDragOver(e, col.id)}
            onDragLeave={(e) => handleColumnDragLeave(e, col.id)}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`flex flex-col rounded-3xl transition-all duration-200 p-4 space-y-4 border ${
              isTargetCol
                ? `bg-blue-50/30 dark:bg-blue-950/20 ${col.activeBorder} ring-2 ring-blue-500/20 shadow-md`
                : 'bg-zinc-100/60 dark:bg-zinc-900/40 border-zinc-200/60 dark:border-zinc-800/60'
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <ColIcon className="w-4 h-4 opacity-60" />
                <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                  {col.title}
                </h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${col.badgeColor}`}
                >
                  {colTasks.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onOpenNewTask(col.id)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
                  title="Add task to column"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
                  title="Column options"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Cards Stack */}
            <div className="space-y-3 min-h-[220px] transition-colors">
              {colTasks.length === 0 ? (
                // Empty State Drop Zone
                <div
                  className={`h-36 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-4 text-center transition-all ${
                    isTargetCol
                      ? 'border-blue-500/60 bg-blue-500/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 scale-[1.01]'
                      : 'border-zinc-200/80 dark:border-zinc-800/80 text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  <FolderKanban className="w-6 h-6 mb-1.5 opacity-50" />
                  <span className="text-xs font-medium">
                    {isTargetCol ? `Drop into ${col.title}` : `No tasks in ${col.title}`}
                  </span>
                  {!isTargetCol && (
                    <button
                      type="button"
                      onClick={() => onOpenNewTask(col.id)}
                      className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      + Create task
                    </button>
                  )}
                </div>
              ) : (
                colTasks.map((task, idx) => {
                  const isDraggingThis = draggedTaskId === task.id
                  const showDropIndicatorBefore =
                    isTargetCol &&
                    dragOverIndex === idx &&
                    draggedTaskId !== task.id

                  return (
                    <React.Fragment key={task.id}>
                      {/* Drop indicator above this card if targeted */}
                      {showDropIndicatorBefore && (
                        <div className="h-10 my-1 rounded-xl border-2 border-dashed border-blue-500/60 bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center text-xs font-semibold text-blue-600 dark:text-blue-400 animate-pulse transition-all">
                          Drop here
                        </div>
                      )}

                      <div
                        ref={(el) => (cardRefs.current[task.id] = el)}
                        draggable={dragEnabledTaskId === task.id}
                        onDragStart={(e) => handleDragStart(e, task)}
                        onDragEnd={(e) => handleDragEnd(e, task.id)}
                        onDragOver={(e) => handleCardDragOver(e, col.id, idx)}
                        onClick={() => {
                          if (!draggedTaskId) onSelectTask(task)
                        }}
                        className={`kanban-card group relative bg-white dark:bg-zinc-900 rounded-2xl p-4 border shadow-xs transition-all duration-150 select-none cursor-pointer ${
                          isDraggingThis
                            ? 'opacity-40 scale-[0.98] ring-2 ring-blue-500/50 border-blue-400 dark:border-blue-600'
                            : 'border-zinc-200/80 dark:border-zinc-800/80 hover:border-blue-400 dark:hover:border-blue-500/50 hover:shadow-md'
                        }`}
                      >
                        {/* Title & Grip Handle Header */}
                        <div className="flex items-start justify-between gap-2.5">
                          <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug flex-1">
                            {task.title}
                          </h4>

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
                            title="Drag to move card"
                            className="flex items-center justify-center p-1 -mr-1 -mt-0.5 rounded-lg text-zinc-300 dark:text-zinc-600 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-grab active:cursor-grabbing transition-colors"
                          >
                            <GripVertical className="w-4 h-4 pointer-events-none" />
                          </button>
                        </div>

                        {/* Optional Description */}
                        {task.description && (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        {/* Optional Cover Image */}
                        {task.coverImage && (
                          <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200/60 dark:border-zinc-800/60">
                            <img
                              src={task.coverImage}
                              alt="Task cover"
                              className="w-full h-28 object-cover transition-transform group-hover:scale-105 duration-300 pointer-events-none"
                            />
                          </div>
                        )}

                        {/* Meta Details Row */}
                        <div className="mt-3.5 pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 dark:text-zinc-500">
                          <div className="flex items-center gap-3">
                            {/* Due Date */}
                            {task.dueDate && (
                              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-medium">
                                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                                <span>{task.dueDate}</span>
                              </div>
                            )}

                            {/* Attachments */}
                            {task.attachmentsCount > 0 && (
                              <div className="flex items-center gap-1">
                                <Paperclip className="w-3.5 h-3.5 text-zinc-400" />
                                <span>{task.attachmentsCount}</span>
                              </div>
                            )}
                          </div>

                          {/* Priority Level Badge (Low, Medium, High) */}
                          {task.priority && (() => {
                            const pTheme =
                              PRIORITY_THEMES[task.priority] || PRIORITY_THEMES.medium
                            return (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${pTheme.badge}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${pTheme.dot}`} />
                                <span>{pTheme.label}</span>
                              </span>
                            )
                          })()}
                        </div>

                        {/* Quick status cycle button (Stay visible, not hover) */}
                        <div className="mt-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px]">
                          <span className="text-zinc-400">Quick move:</span>
                          <div className="flex items-center gap-1">
                            {columns
                              .filter((c) => c.id !== task.status)
                              .map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    onMoveTask(task.id, c.id)
                                    setJustDroppedId(task.id)
                                  }}
                                  className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/60 dark:hover:text-blue-400 transition-colors font-medium text-[10px]"
                                >
                                  {c.title}
                                </button>
                              ))}
                          </div>
                        </div>
                      </div>
                    </React.Fragment>
                  )
                })
              )}

              {/* Drop indicator at the bottom of the column if cursor is past last card */}
              {isTargetCol &&
                colTasks.length > 0 &&
                dragOverIndex >= colTasks.length && (
                  <div className="h-10 my-1 rounded-xl border-2 border-dashed border-blue-500/60 bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center text-xs font-semibold text-blue-600 dark:text-blue-400 animate-pulse transition-all">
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
