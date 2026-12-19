import React, { useState, useEffect } from 'react'
import { X, PauseCircle, Clock, ArrowRight } from 'lucide-react'

function toLocalDateTimeInput(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function getPresetDate(hoursFromNow, fixedHour = null) {
  const d = new Date()
  if (fixedHour !== null) {
    d.setDate(d.getDate() + 1)
    d.setHours(fixedHour, 0, 0, 0)
  } else {
    d.setHours(d.getHours() + hoursFromNow)
    d.setSeconds(0, 0)
  }
  return toLocalDateTimeInput(d)
}

export default function OnHoldModal({
  isOpen = false,
  task = null,
  onClose = () => {},
  onConfirm = () => {},
}) {
  const [reason, setReason] = useState('')
  const [until, setUntil] = useState('')
  const [nextStatus, setNextStatus] = useState('in-progress')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setReason(task?.onHoldReason || '')
    if (task?.onHoldUntil) {
      const existing = new Date(task.onHoldUntil)
      setUntil(!Number.isNaN(existing.getTime()) ? toLocalDateTimeInput(existing) : getPresetDate(24))
    } else {
      setUntil(getPresetDate(24))
    }
    setNextStatus(task?.onHoldNextStatus || 'in-progress')
    setErrorMsg('')
  }, [isOpen, task?.id, task?.onHoldReason, task?.onHoldUntil, task?.onHoldNextStatus])

  if (!isOpen || !task) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanReason = reason.trim()
    if (!cleanReason) {
      setErrorMsg('Please enter the reason why this ticket is being placed on hold.')
      return
    }
    if (!until) {
      setErrorMsg('Please select the date and time when the hold expires.')
      return
    }
    const parsedDate = new Date(until)
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
      setErrorMsg('Hold expiration date/time must be in the future.')
      return
    }
    if (!['todo', 'in-progress', 'completed'].includes(nextStatus)) {
      setErrorMsg('Please choose the status to transition to automatically.')
      return
    }

    setErrorMsg('')
    onConfirm({
      onHoldReason: cleanReason,
      onHoldUntil: parsedDate.toISOString(),
      onHoldNextStatus: nextStatus,
    })
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-zinc-950/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center">
              <PauseCircle className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Place Ticket On Hold
              </h3>
              <p className="text-[11px] font-mono text-zinc-500">
                #{task.ticketNumber || task.id?.slice(0, 6).toUpperCase()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 px-3.5 py-2.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 line-clamp-2">
            {task.title}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              On Hold Reason *
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Waiting for client approval and API credentials..."
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
            />
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Hold Until (Date &amp; Time) *</span>
            </label>
            <input
              type="datetime-local"
              required
              value={until}
              onChange={(e) => setUntil(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setUntil(getPresetDate(1))}
                className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                +1 Hour
              </button>
              <button
                type="button"
                onClick={() => setUntil(getPresetDate(4))}
                className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                +4 Hours
              </button>
              <button
                type="button"
                onClick={() => setUntil(getPresetDate(0, 9))}
                className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                Tomorrow 09:00
              </button>
              <button
                type="button"
                onClick={() => setUntil(getPresetDate(72))}
                className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                +3 Days
              </button>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Auto-Transition Status When Time Reaches *</span>
            </label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
            >
              <option value="in-progress">In Progress</option>
              <option value="todo">Open</option>
              <option value="completed">Resolved</option>
            </select>
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 px-3 py-2 text-xs text-rose-700 dark:text-rose-300 font-medium">
              {errorMsg}
            </p>
          )}

          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer"
            >
              Confirm On Hold
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
