import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  RefreshCw,
  Clock,
  X,
  ExternalLink,
} from 'lucide-react'
import { calendarService } from '@/services'

const CATEGORY_OPTIONS = [
  { id: 'meeting', label: 'Meeting', dot: 'bg-sky-400', badge: 'bg-sky-500/15 text-sky-300 border-sky-400/25' },
  { id: 'content', label: 'Content', dot: 'bg-violet-400', badge: 'bg-violet-500/15 text-violet-300 border-violet-400/25' },
  { id: 'deadline', label: 'Deadline', dot: 'bg-rose-400', badge: 'bg-rose-500/15 text-rose-300 border-rose-400/25' },
  { id: 'general', label: 'General', dot: 'bg-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25' },
]

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

function toDateKey(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function OfficeCalendarPanel({
  initialDate = null,
  contentSyncTick = 0,
  onOpenContentPanel,
  onClose,
  onInputFocusChange,
}) {
  const today = useMemo(() => new Date(), [])
  const [cursorDate, setCursorDate] = useState(() => {
    if (initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)) {
      const [y, m] = initialDate.split('-').map(Number)
      return new Date(y, m - 1, 1)
    }
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(() =>
    initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate) ? initialDate : toDateKey(today)
  )
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    title: '',
    time: '09:00',
    endTime: '10:00',
    category: 'meeting',
    description: '',
  })

  const year = cursorDate.getFullYear()
  const month = cursorDate.getMonth() + 1

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await calendarService.getEvents({ month, year })
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
      setEvents(list)
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat jadwal kalender.')
    } finally {
      setLoading(false)
    }
  }, [month, year])

  useEffect(() => {
    if (initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)) {
      const [y, m] = initialDate.split('-').map(Number)
      setCursorDate(new Date(y, m - 1, 1))
      setSelectedDate(initialDate)
    }
  }, [initialDate])

  useEffect(() => {
    loadEvents()
  }, [loadEvents, contentSyncTick])

  const eventsByDate = useMemo(() => {
    const map = new Map()
    for (const ev of events) {
      const key = String(ev.date || '').slice(0, 10)
      if (!key) continue
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(ev)
    }
    return map
  }, [events])

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1)
    const startWeekday = firstDay.getDay()
    const daysInMonth = new Date(year, month, 0).getDate()
    const cells = []
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push(null)
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dt = new Date(year, month - 1, d)
      cells.push({
        day: d,
        dateKey: toDateKey(dt),
      })
    }
    return cells
  }, [year, month])

  const selectedEvents = useMemo(() => {
    const list = eventsByDate.get(selectedDate) || []
    return [...list].sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')))
  }, [eventsByDate, selectedDate])

  const monthLabel = useMemo(() => {
    return cursorDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
  }, [cursorDate])

  const handlePrevMonth = () => {
    setCursorDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCursorDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  const handleCreateEvent = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const catMeta = CATEGORY_OPTIONS.find((c) => c.id === form.category) || CATEGORY_OPTIONS[0]
      await calendarService.createEvent({
        title: form.title.trim(),
        date: selectedDate,
        time: form.time || '09:00',
        endTime: form.endTime || '10:00',
        category: catMeta.id,
        dotColor: catMeta.dot,
        description: form.description.trim() || null,
      })
      setForm({
        title: '',
        time: '09:00',
        endTime: '10:00',
        category: 'meeting',
        description: '',
      })
      setShowForm(false)
      await loadEvents()
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menambah event.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteEvent = async (id) => {
    try {
      await calendarService.deleteEvent(id)
      setEvents((prev) => prev.filter((ev) => ev.id !== id))
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menghapus event.')
    }
  }

  const todayKey = toDateKey(today)

  return (
    <motion.div
      key="panel-calendar"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="pointer-events-auto absolute inset-0 z-40 flex flex-col bg-[#141519] text-zinc-100 overflow-hidden"
    >
      <div className="flex-1 overflow-y-auto">
        <div className="w-full max-w-[1320px] mx-auto px-6 sm:px-8 py-6 sm:py-8 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[26px] leading-[1.2] tracking-[-0.02em] font-semibold text-white">
                Calendar
              </h1>
              <p className="text-[14px] leading-[1.45] text-zinc-400 mt-1">
                Jadwal tim & sinkronisasi otomatis Content Planner Grove
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-[14px] font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{showForm ? 'Tutup Form' : 'Tambah Agenda'}</span>
              </button>
              <a
                href="/admin/calendar"
                className="p-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors"
                title="Buka halaman Calendar penuh"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={loadEvents}
                disabled={loading}
                className="p-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                title="Refresh jadwal"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                title="Kembali ke Floor"
                aria-label="Close calendar panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-[14px] text-rose-200">
              {error}
            </div>
          )}

          {/* 2-Column Main Workspace */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-8">
            {/* Left: Large Monthly Grid */}
            <div className="md:col-span-7 rounded-2xl bg-[#1a1b20] border border-white/[0.08] p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-[20px] leading-[1.3] tracking-[-0.015em] font-semibold text-white capitalize">
                  {monthLabel}
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 hover:text-white cursor-pointer"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCursorDate(new Date(today.getFullYear(), today.getMonth(), 1))
                      setSelectedDate(todayKey)
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[13px] font-medium text-zinc-200 hover:text-white cursor-pointer"
                  >
                    Hari Ini
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 hover:text-white cursor-pointer"
                    aria-label="Next month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                {WEEKDAYS.map((wd) => (
                  <span key={wd} className="text-[12px] leading-[1.35] font-semibold text-zinc-500 py-1">
                    {wd}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} className="min-h-[78px]" />
                  const isSelected = cell.dateKey === selectedDate
                  const isToday = cell.dateKey === todayKey
                  const dayEvents = eventsByDate.get(cell.dateKey) || []
                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => setSelectedDate(cell.dateKey)}
                      className={`min-h-[78px] p-2 rounded-xl flex flex-col items-start justify-between text-left transition-colors cursor-pointer border ${
                        isSelected
                          ? 'bg-sky-500/20 border-sky-400/50 text-white'
                          : isToday
                            ? 'bg-white/[0.06] border-sky-400/30 text-sky-200'
                            : 'bg-[#141519] border-white/[0.05] text-zinc-300 hover:border-white/[0.14]'
                      }`}
                    >
                      <span className="text-[14px] leading-[1.3] font-semibold">{cell.day}</span>
                      {dayEvents.length > 0 && (
                        <div className="w-full space-y-0.5 mt-1">
                          {dayEvents.slice(0, 2).map((ev) => {
                            const cat =
                              CATEGORY_OPTIONS.find((c) => c.id === ev.category) ||
                              CATEGORY_OPTIONS[3]
                            return (
                              <div
                                key={ev.id}
                                className="flex items-center gap-1 truncate text-[11px] text-zinc-300"
                              >
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cat.dot}`} />
                                <span className="truncate">{ev.title}</span>
                              </div>
                            )
                          })}
                          {dayEvents.length > 2 && (
                            <span className="text-[11px] text-zinc-500">
                              +{dayEvents.length - 2} lainnya
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right: Selected Day Details & Form */}
            <div className="md:col-span-5 space-y-4">
              <div className="rounded-2xl bg-[#1a1b20] border border-white/[0.08] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-[20px] leading-[1.3] tracking-[-0.015em] font-semibold text-white">
                      {new Date(`${selectedDate}T00:00:00`).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </h2>
                    <p className="text-[14px] leading-[1.45] text-zinc-400 mt-1">
                      {selectedEvents.length} agenda terjadwal
                    </p>
                  </div>
                </div>

                {showForm && (
                  <form
                    onSubmit={handleCreateEvent}
                    className="p-4 rounded-xl bg-[#131418] border border-white/[0.08] space-y-3"
                  >
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      onFocus={() => onInputFocusChange?.(true)}
                      onBlur={() => onInputFocusChange?.(false)}
                      placeholder="Judul agenda / jadwal posting..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1a1b20] border border-white/10 text-[14px] text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[12px] text-zinc-400 mb-1">Mulai</label>
                        <input
                          type="time"
                          value={form.time}
                          onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                          onFocus={() => onInputFocusChange?.(true)}
                          onBlur={() => onInputFocusChange?.(false)}
                          className="w-full px-3 py-2 rounded-xl bg-[#1a1b20] border border-white/10 text-[14px] text-white focus:outline-none focus:border-sky-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] text-zinc-400 mb-1">Selesai</label>
                        <input
                          type="time"
                          value={form.endTime}
                          onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                          onFocus={() => onInputFocusChange?.(true)}
                          onBlur={() => onInputFocusChange?.(false)}
                          className="w-full px-3 py-2 rounded-xl bg-[#1a1b20] border border-white/10 text-[14px] text-white focus:outline-none focus:border-sky-400"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORY_OPTIONS.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, category: cat.id }))}
                          className={`px-3 py-1 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                            form.category === cat.id
                              ? cat.badge
                              : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      onFocus={() => onInputFocusChange?.(true)}
                      onBlur={() => onInputFocusChange?.(false)}
                      placeholder="Catatan opsional..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1a1b20] border border-white/10 text-[14px] leading-[1.5] text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400 resize-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting || !form.title.trim()}
                      className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
                    >
                      {submitting ? 'Menyimpan...' : 'Simpan Agenda'}
                    </button>
                  </form>
                )}

                <div className="space-y-3">
                  {selectedEvents.length === 0 ? (
                    <div className="py-12 text-center rounded-xl bg-[#131418] border border-dashed border-white/10">
                      <CalendarIcon className="w-7 h-7 text-zinc-500 mx-auto mb-2" />
                      <p className="text-[14px] text-zinc-400">Belum ada agenda di tanggal ini.</p>
                    </div>
                  ) : (
                    selectedEvents.map((ev) => {
                      const catMeta =
                        CATEGORY_OPTIONS.find((c) => c.id === ev.category) || CATEGORY_OPTIONS[3]
                      return (
                        <div
                          key={ev.id}
                          className="p-4 rounded-xl bg-[#131418] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-2">
                            <div className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${catMeta.dot}`} />
                              <p className="text-[16px] leading-[1.4] font-semibold text-white">
                                {ev.title}
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5 text-[12px] leading-[1.35] text-zinc-400">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {ev.time} - {ev.endTime}
                              </span>
                              <span className={`px-2.5 py-0.5 rounded-full border text-[12px] font-medium ${catMeta.badge}`}>
                                {ev.category}
                              </span>
                            </div>
                            {ev.description && (
                              <p className="text-[14px] leading-[1.6] text-zinc-300 whitespace-pre-wrap">
                                {ev.description}
                              </p>
                            )}
                            {ev.category === 'content' && onOpenContentPanel && (
                              <button
                                type="button"
                                onClick={() => onOpenContentPanel()}
                                className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/18 hover:bg-violet-500/28 border border-violet-400/30 text-violet-200 text-[13px] font-medium cursor-pointer"
                              >
                                Buka di Content Hub →
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(ev.id)}
                            className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer"
                            title="Hapus agenda"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
