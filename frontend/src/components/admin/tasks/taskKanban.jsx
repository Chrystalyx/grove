import React, { useState, useRef, useEffect } from 'react'
import {
  MessageSquare,
  Paperclip,
  Plus,
  GripVertical,
  CheckCircle2,
  Clock,
  Circle,
  PauseCircle,
  Ticket,
  AlertTriangle,
  User,
} from 'lucide-react'
import gsap from 'gsap'
import {
  PRIORITY_THEMES,
  TICKET_TYPE_META,
  STATUS_COLUMNS,
  computeSlaStatus,
} from './taskData'
import TicketBarcode from './ticketBarcode'

const COLUMN_ICONS = {
  todo: Circle,
  'in-progress': Clock,
  'on-hold': PauseCircle,
  completed: CheckCircle2,
}

export default function TaskKanban({
  tasks = [],
  onMoveTask = () => {},
  onOpenNewTask = () => {},
  onSelectTask = () => {},
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null)
  const [dragOverColumn, setDragOverColumn] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const [justDroppedId, setJustDroppedId] = useState(null)

  const cardRefs = useRef({})

  useEffect(() => {
    if (!justDroppedId) return
    const el = cardRefs.current[justDroppedId]
    if (el) {
      gsap.fromTo(
        el,
        { scale: 0.96, y: -6 },
        { scale: 1, y: 0, duration: 0.3, ease: 'back.out(2)' },
      )
    }
    const timer = setTimeout(() => setJustDroppedId(null), 350)
    return () => clearTimeout(timer)
  }, [justDroppedId])

  const handleDragStart = (e, task) => {
    setDraggedTaskId(task.id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', task.id)
    const el = cardRefs.current[task.id]
    if (el) gsap.to(el, { scale: 0.98, opacity: 0.45, duration: 0.15 })
  }

  const handleDragEnd = (e, taskId) => {
    setDraggedTaskId(null)
    setDragOverColumn(null)
    setDragOverIndex(null)
    const el = cardRefs.current[taskId]
    if (el) gsap.to(el, { scale: 1, opacity: 1, duration: 0.2 })
  }

  const handleColumnDragOver = (e, colId) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverColumn !== colId) setDragOverColumn(colId)
  }

  const handleColumnDragLeave = (e, colId) => {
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
    setDragOverIndex(e.clientY > midY ? idx + 1 : idx)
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
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {STATUS_COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id)
        const isTargetCol = dragOverColumn === col.id
        const ColIcon = COLUMN_ICONS[col.id] || Circle
        const overdueCount = colTasks.filter(
          (t) => computeSlaStatus(t.slaDueAt || t.rawDueDate, t.completed).key === 'overdue'
        ).length

        // Notch background matches the column surface so cutouts read as punched cardstock
        const notchBgClass = isTargetCol
          ? 'bg-blue-50 dark:bg-blue-950/60'
          : 'bg-zinc-100 dark:bg-zinc-900'

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleColumnDragOver(e, col.id)}
            onDragLeave={(e) => handleColumnDragLeave(e, col.id)}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`flex flex-col rounded-2xl transition-all duration-200 p-3 space-y-3 border ${
              isTargetCol
                ? `bg-blue-50/40 dark:bg-blue-950/20 ${col.activeBorder} ring-2 ring-blue-500/20`
                : 'bg-zinc-100/80 dark:bg-zinc-900/70 border-zinc-200/80 dark:border-zinc-800/70'
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-1 py-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <ColIcon className={`w-4 h-4 shrink-0 ${col.headerAccent}`} />
                <h3 className="font-semibold text-xs uppercase tracking-wider text-zinc-800 dark:text-zinc-200 truncate">
                  {col.label}
                </h3>
                <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold tabular-nums ${col.badgeColor}`}>
                  {colTasks.length}
                </span>
                {overdueCount > 0 && (
                  <span
                    title={`${overdueCount} overdue SLA`}
                    className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-semibold bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 tabular-nums"
                  >
                    <AlertTriangle className="w-2.5 h-2.5" />
                    {overdueCount}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenNewTask(col.id)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title={`New ticket in ${col.label}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Ticket Stubs Stack */}
            <div className="space-y-3 min-h-[260px]">
              {colTasks.length === 0 ? (
                <div
                  className={`h-36 rounded-xl border border-dashed flex flex-col items-center justify-center p-4 text-center transition-all ${
                    isTargetCol
                      ? 'border-blue-500/70 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'border-zinc-300/80 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  <Ticket className="w-5 h-5 mb-1.5 opacity-50" />
                  <span className="text-xs font-medium">
                    {isTargetCol
                      ? col.id === 'completed'
                        ? 'Drop here to resolve & archive'
                        : `Drop into ${col.label}`
                      : col.id === 'completed'
                        ? 'Drop here to resolve & archive'
                        : `No tickets in ${col.label}`}
                  </span>
                  {!isTargetCol && col.id !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => onOpenNewTask(col.id)}
                      className="mt-2 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      + Create ticket
                    </button>
                  )}
                </div>
              ) : (
                colTasks.map((task, idx) => {
                  const isDraggingThis = draggedTaskId === task.id
                  const showDropIndicatorBefore =
                    isTargetCol && dragOverIndex === idx && draggedTaskId !== task.id
                  const pTheme = PRIORITY_THEMES[task.priority] || PRIORITY_THEMES.medium
                  const typeMeta = TICKET_TYPE_META[task.ticketType] || TICKET_TYPE_META.task
                  const sla = computeSlaStatus(task.slaDueAt || task.rawDueDate, task.completed)
                  const ticketCode = task.ticketNumber || task.id.slice(0, 6).toUpperCase()

                  return (
                    <React.Fragment key={task.id}>
                      {showDropIndicatorBefore && (
                        <div className="h-9 rounded-xl border-2 border-dashed border-blue-500/60 bg-blue-500/10 flex items-center justify-center text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          Drop here
                        </div>
                      )}

                      {/* Physical Perforated Ticket Container */}
                      <div
                        ref={(el) => (cardRefs.current[task.id] = el)}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, task)}
                        onDragEnd={(e) => handleDragEnd(e, task.id)}
                        onDragOver={(e) => handleCardDragOver(e, col.id, idx)}
                        onClick={() => {
                          if (!draggedTaskId) onSelectTask(task)
                        }}
                        className={`group relative bg-white dark:bg-zinc-950 rounded-xl border border-l-4 ${pTheme.stripe} shadow-xs transition-all duration-150 select-none cursor-grab active:cursor-grabbing ${
                          isDraggingThis
                            ? 'opacity-40 scale-[0.98] ring-2 ring-blue-500/40'
                            : 'border-zinc-200 dark:border-zinc-800 hover:border-blue-400 dark:hover:border-blue-500/50 hover:shadow-md hover:-translate-y-0.5'
                        }`}
                      >
                        {/* Upper Ticket Body */}
                        <div className="px-3.5 pt-3 pb-2.5">
                          {/* Serial Number, Type Pill & Drag Hint */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tracking-tight text-zinc-700 dark:text-zinc-300">
                                <Ticket className="w-3 h-3 text-zinc-400 shrink-0" />
                                #{ticketCode}
                              </span>
                              <span
                                className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${typeMeta.badge}`}
                              >
                                {typeMeta.label}
                              </span>
                            </div>

                            <span
                              title="Drag anywhere on ticket to move"
                              className="p-0.5 rounded text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-500 dark:group-hover:text-zinc-400 shrink-0"
                            >
                              <GripVertical className="w-3.5 h-3.5 pointer-events-none" />
                            </span>
                          </div>

                          {/* Subject */}
                          <h4 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2">
                            {task.title}
                          </h4>

                          {/* Metadata Chips: Category, Priority, SLA */}
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-medium text-zinc-600 dark:text-zinc-300">
                              {task.category || 'General'}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold ${pTheme.badge}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${pTheme.dot}`} />
                              {pTheme.label}
                            </span>
                            {sla.label && (
                              <span
                                className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${sla.className}`}
                              >
                                {sla.label}
                              </span>
                            )}
                          </div>

                          {/* On Hold Schedule Box */}
                          {task.status === 'on-hold' && (task.onHoldReason || task.onHoldUntil) && (
                            <div className="mt-2.5 rounded-lg border border-zinc-200/90 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-2 space-y-1">
                              {task.onHoldReason && (
                                <p className="text-[11px] text-zinc-700 dark:text-zinc-300 line-clamp-2 leading-snug">
                                  <span className="font-semibold">Reason:</span> {task.onHoldReason}
                                </p>
                              )}
                              {task.onHoldUntil && (
                                <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                                  Until {new Date(task.onHoldUntil).toLocaleString()} →{' '}
                                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                                    {task.onHoldNextStatus === 'todo'
                                      ? 'Open'
                                      : task.onHoldNextStatus === 'completed'
                                        ? 'Resolved'
                                        : 'In Progress'}
                                  </span>
                                </p>
                              )}
                            </div>
                          )}

                          {/* Requester Line */}
                          {task.requesterName && (
                            <div className="mt-2 flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              <User className="w-3 h-3 shrink-0 opacity-70" />
                              <span className="truncate">{task.requesterName}</span>
                            </div>
                          )}
                        </div>

                        {/* Perforated Tear-Line Seam with Punched Side Notches */}
                        <div className="relative flex items-center h-3">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-[10px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-r border-zinc-200 dark:border-zinc-800 ${notchBgClass}`}
                          />
                          <div className="w-full mx-2.5 border-t border-dashed border-zinc-300 dark:border-zinc-700" />
                          <span
                            aria-hidden="true"
                            className={`absolute -right-[8px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-l border-zinc-200 dark:border-zinc-800 ${notchBgClass}`}
                          />
                        </div>

                        {/* Lower Ticket Stub Footer */}
                        <div className="px-3.5 pt-1.5 pb-2.5 flex items-center justify-between gap-2 bg-zinc-50/70 dark:bg-zinc-900/40 rounded-b-xl">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {task.assignee?.avatar ? (
                              <img
                                src={task.assignee.avatar}
                                alt={task.assignee.name}
                                className="w-5 h-5 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                              />
                            ) : (
                              <span className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-[9px] font-bold text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                                {task.assignee?.initials || 'UN'}
                              </span>
                            )}
                            <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400 truncate">
                              {task.assignee?.name || 'Unassigned'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 tabular-nums">
                              <span className="inline-flex items-center gap-0.5">
                                <MessageSquare className="w-3 h-3" />
                                {task.commentsCount || 0}
                              </span>
                              <span className="inline-flex items-center gap-0.5">
                                <Paperclip className="w-3 h-3" />
                                {task.attachmentsCount || 0}
                              </span>
                            </div>
                            <TicketBarcode code={ticketCode} bars={11} height="h-3.5" />
                          </div>
                        </div>
                      </div>
                    </React.Fragment>
                  )
                })
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
