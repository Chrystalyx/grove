import React, { useState, useEffect, useRef } from 'react'
import {
  X,
  Paperclip,
  User,
  CheckCircle2,
  Clock,
  Circle,
  Trash2,
  Image as ImageIcon,
  Upload,
} from 'lucide-react'
import { PRIORITY_THEMES } from './taskData'
import DatePicker from '@/components/ui/datePicker'
import CustomDropdown from '@/components/ui/customDropdown'

// Convert task.dueDate (e.g. "Today", "Tomorrow", "Oct 19, 2026", "2026-10-19") into YYYY-MM-DD
function parseDueDateToKey(dateStr) {
  if (!dateStr) return ''
  const today = new Date()
  if (dateStr.toLowerCase() === 'today') {
    const y = today.getFullYear()
    const m = String(today.getMonth() + 1).padStart(2, '0')
    const d = String(today.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  if (dateStr.toLowerCase() === 'tomorrow') {
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const y = tomorrow.getFullYear()
    const m = String(tomorrow.getMonth() + 1).padStart(2, '0')
    const d = String(tomorrow.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  // Try direct date string parsing
  const parsed = new Date(dateStr)
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear()
    const m = String(parsed.getMonth() + 1).padStart(2, '0')
    const d = String(parsed.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  return ''
}

// Format date key (YYYY-MM-DD) into display label
function formatDueDateDisplay(dateKey) {
  if (!dateKey) return 'No due date'
  const d = new Date(dateKey + 'T00:00:00')
  if (isNaN(d.getTime())) return dateKey

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const targetDate = new Date(d)
  targetDate.setHours(0, 0, 0, 0)

  if (targetDate.getTime() === tomorrow.getTime()) {
    return 'Tomorrow'
  }
  if (targetDate.getTime() === today.getTime()) {
    return 'Today'
  }

  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onMoveTask,
  onDeleteTask,
  onUpdateTask = () => {},
}) {
  const fileInputRef = useRef(null)
  const [description, setDescription] = useState(task?.description || '')

  // Sync description whenever task changes
  useEffect(() => {
    setDescription(task?.description || '')
  }, [task?.id, task?.description])

  if (!isOpen || !task) return null

  const pTheme = PRIORITY_THEMES[task.priority] || PRIORITY_THEMES.medium

  const columns = [
    {
      id: 'todo',
      label: 'To Do',
      icon: Circle,
      color: 'text-zinc-600 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300',
      activeColor:
        'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-xs',
    },
    {
      id: 'in-progress',
      label: 'In Progress',
      icon: Clock,
      color:
        'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400',
      activeColor:
        'bg-amber-500 text-white dark:bg-amber-500 dark:text-white shadow-xs',
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: CheckCircle2,
      color:
        'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400',
      activeColor:
        'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-white shadow-xs',
    },
  ]

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      onUpdateTask(task.id, { coverImage: event.target.result })
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveCover = () => {
    onUpdateTask(task.id, { coverImage: null })
  }

  const handleDescriptionChange = (e) => {
    const val = e.target.value
    setDescription(val)
    onUpdateTask(task.id, { description: val })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150 cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hidden File Input for Image Upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Top Header: Modal Identity & Close Button */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800 -mx-6 px-6 pt-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
              Task Details
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Task Title & Priority Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
            {task.title}
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border shrink-0 ${pTheme.badge}`}
          >
            <span className={`w-2 h-2 rounded-full ${pTheme.dot}`} />
            <span>{pTheme.label} Priority</span>
          </span>
        </div>

        {/* Description Section (Placed at the top below Title, editable) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Description
          </label>
          <textarea
            value={description}
            onChange={handleDescriptionChange}
            placeholder="Add a detailed description for this task..."
            rows={3}
            className="w-full p-3.5 bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 leading-relaxed outline-hidden focus:bg-white dark:focus:bg-zinc-850 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-y"
          />
        </div>

        {/* Card Cover Image Section (Upload & Display, No presets) */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Card Cover Image
          </label>

          {task.coverImage ? (
            <div className="relative group overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <img
                src={task.coverImage}
                alt="Task cover"
                className="w-full h-44 object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-zinc-900 text-xs font-semibold shadow-md transition-transform hover:scale-105 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Change Image</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemoveCover}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md transition-transform hover:scale-105 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-blue-500/60 dark:hover:border-blue-500/60 rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-zinc-50/60 hover:bg-blue-50/20 dark:bg-zinc-800/30 dark:hover:bg-blue-950/20 group"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <ImageIcon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Upload Cover Image
              </span>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                Click to choose an image from your device
              </span>
            </div>
          )}
        </div>

        {/* Current Status Section */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Current Status
          </label>
          <div className="grid grid-cols-3 gap-2 p-1 bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl">
            {columns.map((col) => {
              const isActive = task.status === col.id
              const Icon = col.icon

              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onMoveTask && onMoveTask(task.id, col.id)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? col.activeColor
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-white/60 dark:hover:bg-zinc-700/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{col.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Key Details Grid: Priority (Editable via CustomDropdown), Due Date (Editable via DatePicker), & Assignee */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/70 rounded-2xl">
          {/* Priority Level */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Priority
            </span>
            <CustomDropdown
              value={task.priority || 'medium'}
              onChange={(newPriority) =>
                onUpdateTask(task.id, { priority: newPriority })
              }
              className="w-full py-1.5 h-[34px]"
              popoverWidth="w-36"
              options={[
                { value: 'low', label: 'Low', dotColor: 'bg-emerald-500' },
                { value: 'medium', label: 'Medium', dotColor: 'bg-amber-500' },
                { value: 'high', label: 'High', dotColor: 'bg-rose-500' },
              ]}
            />
          </div>

          {/* Due Date with interactive DatePicker */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Due Date
            </span>
            <DatePicker
              value={parseDueDateToKey(task.dueDate)}
              onChange={(newDateKey) => {
                const formatted = formatDueDateDisplay(newDateKey)
                onUpdateTask(task.id, { dueDate: formatted })
              }}
              placeholder="Select date"
              popoverPlacement="top"
              buttonClassName="w-full h-[34px] flex items-center justify-between px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-750 border border-zinc-200 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-100 transition-colors shadow-2xs cursor-pointer outline-hidden"
            />
          </div>

          {/* Assignee */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Assignee
            </span>
            <div className="flex items-center gap-2 h-[34px] px-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200 bg-white dark:bg-zinc-800/90 border border-zinc-200/90 dark:border-zinc-700/80 rounded-xl shadow-2xs">
              {task.assignee?.avatar ? (
                <img
                  src={task.assignee.avatar}
                  alt={task.assignee.name}
                  className="w-5 h-5 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                  {task.assignee?.initials || <User className="w-3 h-3" />}
                </div>
              )}
              <span className="truncate">
                {task.assignee?.name || 'Unassigned'}
              </span>
            </div>
          </div>
        </div>

        {/* Attachments Stat */}
        {task.attachmentsCount > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <Paperclip className="w-3.5 h-3.5 text-zinc-400" />
            <span className="font-medium">
              {task.attachmentsCount} Attachment(s)
            </span>
          </div>
        )}

        {/* Modal Actions Footer */}
        <div className="sticky bottom-0 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md flex items-center justify-between pt-3 pb-1 border-t border-zinc-100 dark:border-zinc-800 -mx-6 px-6">
          {onDeleteTask ? (
            <button
              type="button"
              onClick={() => {
                onDeleteTask(task.id)
                onClose()
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Task</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
