import React, { useState, useMemo, useEffect } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  X,
  Sparkles,
  Loader2,
  AlertCircle,
  Calendar,
  RefreshCw,
  Unlink,
  CheckCircle2,
} from 'lucide-react'
import CustomDropdown from '@/components/ui/customDropdown'
import DatePicker from '@/components/ui/datePicker'
import { calendarService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useToast } from '@/context/toastContext'

const DAYS_OF_WEEK = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const CATEGORY_COLORS = {
  Engineering: {
    color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    dot: 'bg-blue-500',
  },
  Marketing: {
    color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    dot: 'bg-amber-500',
  },
  Design: {
    color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  Release: {
    color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    dot: 'bg-rose-500',
  },
}

export default function CalendarPage() {
  const toast = useToast()
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 1))

  const { data: apiData, loading, error, refetch } = useApi(() =>
    calendarService.getEvents()
  )

  const events = useMemo(() => {
    if (!apiData) return []
    const rows = Array.isArray(apiData) ? apiData : apiData.data || []
    return rows.map((ev) => {
      const categoryTheme =
        CATEGORY_COLORS[ev.category] || CATEGORY_COLORS.Engineering
      return {
        id: ev.id,
        title: ev.title,
        date: ev.date ? String(ev.date).slice(0, 10) : '',
        time: ev.time,
        endTime: ev.endTime || ev.end_time || '',
        category: ev.category || 'Engineering',
        color: ev.color || categoryTheme.color,
        dotColor: ev.dotColor || ev.dot_color || categoryTheme.dot,
        description: ev.description || '',
        googleEventId: ev.googleEventId || ev.google_event_id || null,
        syncedAt: ev.syncedAt || ev.synced_at || null,
      }
    })
  }, [apiData])

  // Google Calendar Integration State
  const [googleStatus, setGoogleStatus] = useState(null)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [googleSetupModalOpen, setGoogleSetupModalOpen] = useState(false)
  const [setupErrorMsg, setSetupErrorMsg] = useState('')

  const fetchGoogleStatus = async () => {
    setIsGoogleLoading(true)
    try {
      const res = await calendarService.getGoogleStatus()
      setGoogleStatus(res?.data || null)
    } catch {
      setGoogleStatus(null)
    } finally {
      setIsGoogleLoading(false)
    }
  }

  useEffect(() => {
    fetchGoogleStatus()
  }, [])

  // Handle Google OAuth redirect parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('google_sync') === 'success') {
      toast.success(
        'Google Calendar Connected',
        'Two-way synchronization is now active with your Google Calendar.'
      )
      fetchGoogleStatus()
      refetch()
      window.history.replaceState({}, document.title, window.location.pathname)
    } else if (params.get('google_sync') === 'error') {
      toast.error(
        'Google Calendar Connection Failed',
        params.get('message') || 'Could not complete Google authorization.'
      )
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [refetch, toast])

  const handleConnectGoogle = async () => {
    setIsGoogleLoading(true)
    try {
      const res = await calendarService.getGoogleAuthUrl()
      if (res?.data?.authUrl) {
        window.location.href = res.data.authUrl
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        'Unable to initialize Google OAuth. Please ensure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are configured.'
      setSetupErrorMsg(msg)
      setGoogleSetupModalOpen(true)
    } finally {
      setIsGoogleLoading(false)
    }
  }

  const handleSyncGoogle = async () => {
    setIsSyncing(true)
    try {
      const res = await calendarService.syncGoogleCalendar()
      const data = res?.data || {}
      toast.success(
        'Calendar Synchronized',
        `Sync completed: ${data.pulledCount || 0} event(s) pulled from Google, ${data.pushedCount || 0} event(s) pushed.`
      )
      await Promise.all([refetch(), fetchGoogleStatus()])
    } catch (err) {
      toast.error(
        'Sync Failed',
        err?.response?.data?.message || 'Failed to sync with Google Calendar'
      )
    } finally {
      setIsSyncing(false)
    }
  }

  const handleDisconnectGoogle = async () => {
    if (!window.confirm('Are you sure you want to disconnect Google Calendar?')) return
    setIsGoogleLoading(true)
    try {
      await calendarService.disconnectGoogleCalendar()
      toast.success('Google Calendar Disconnected', 'Google Calendar integration removed.')
      await fetchGoogleStatus()
    } catch (err) {
      toast.error(
        'Disconnect Failed',
        err?.response?.data?.message || 'Failed to disconnect Google Calendar'
      )
    } finally {
      setIsGoogleLoading(false)
    }
  }

  // Modal CRUD State
  const [viewMode, setViewMode] = useState('Month')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [formDate, setFormDate] = useState('2026-05-01')
  const [formTitle, setFormTitle] = useState('')
  const [formCategory, setFormCategory] = useState('Engineering')
  const [formTime, setFormTime] = useState('10:00 AM')
  const [formEndTime, setFormEndTime] = useState('11:00 AM')
  const [formDesc, setFormDesc] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  // Open modal for clicking an empty date
  const handleDateClick = (formattedDateStr) => {
    setEditingEvent(null)
    setFormDate(formattedDateStr)
    setFormTitle('')
    setFormCategory('Engineering')
    setFormTime('10:00 AM')
    setFormEndTime('11:00 AM')
    setFormDesc('')
    setIsModalOpen(true)
  }

  // Open modal for editing an existing event
  const handleEventClick = (e, ev) => {
    e.stopPropagation()
    setEditingEvent(ev)
    setFormDate(ev.date)
    setFormTitle(ev.title)
    setFormCategory(ev.category)
    setFormTime(ev.time)
    setFormEndTime(ev.endTime || '')
    setFormDesc(ev.description || '')
    setIsModalOpen(true)
  }

  // Save (Create or Update) Event
  const handleSaveEvent = async (e) => {
    e.preventDefault()
    if (!formTitle.trim()) return

    const categoryTheme =
      CATEGORY_COLORS[formCategory] || CATEGORY_COLORS.Engineering

    setIsSubmitting(true)
    try {
      if (editingEvent) {
        await calendarService.updateEvent(editingEvent.id, {
          title: formTitle.trim(),
          date: formDate,
          category: formCategory,
          time: formTime,
          endTime: formEndTime,
          color: categoryTheme.color,
          dotColor: categoryTheme.dot,
          description: formDesc.trim(),
        })
        toast.success?.('Event updated successfully')
      } else {
        await calendarService.createEvent({
          title: formTitle.trim(),
          date: formDate,
          category: formCategory,
          time: formTime,
          endTime: formEndTime,
          color: categoryTheme.color,
          dotColor: categoryTheme.dot,
          description: formDesc.trim(),
        })
        toast.success?.('Event scheduled successfully')
      }
      setIsModalOpen(false)
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to save event')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Delete Event
  const handleDeleteEvent = async () => {
    if (!editingEvent) return
    setIsSubmitting(true)
    try {
      await calendarService.deleteEvent(editingEvent.id)
      toast.success?.('Event deleted successfully')
      setIsModalOpen(false)
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete event')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Calendar math calculation
  const firstDayIndex = new Date(year, month, 1).getDay()
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthTotalDays = new Date(year, month, 0).getDate()

  const calendarCells = []

  // 1. Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNumber = prevMonthTotalDays - i
    const d = new Date(year, month - 1, dayNumber)
    const yStr = d.getFullYear()
    const mStr = String(d.getMonth() + 1).padStart(2, '0')
    const dStr = String(dayNumber).padStart(2, '0')
    const dateStr = `${yStr}-${mStr}-${dStr}`
    calendarCells.push({
      dateStr,
      dayNumber,
      isCurrentMonth: false,
    })
  }

  // 2. Current month days
  for (let d = 1; d <= totalDaysInMonth; d++) {
    const monthFormatted = String(month + 1).padStart(2, '0')
    const dayFormatted = String(d).padStart(2, '0')
    const dateStr = `${year}-${monthFormatted}-${dayFormatted}`
    calendarCells.push({
      dateStr,
      dayNumber: d,
      isCurrentMonth: true,
    })
  }

  // 3. Next month leading days
  const remainingCells =
    35 - calendarCells.length >= 0
      ? 35 - calendarCells.length
      : 42 - calendarCells.length
  for (let d = 1; d <= remainingCells; d++) {
    const nextDate = new Date(year, month + 1, d)
    const yStr = nextDate.getFullYear()
    const mStr = String(nextDate.getMonth() + 1).padStart(2, '0')
    const dStr = String(d).padStart(2, '0')
    const dateStr = `${yStr}-${mStr}-${dStr}`
    calendarCells.push({
      dateStr,
      dayNumber: d,
      isCurrentMonth: false,
    })
  }

  const categoryOptions = [
    { value: 'Engineering', label: 'Engineering', dotColor: 'bg-blue-500' },
    { value: 'Marketing', label: 'Marketing', dotColor: 'bg-amber-500' },
    { value: 'Design', label: 'Design', dotColor: 'bg-emerald-500' },
    { value: 'Release', label: 'Release', dotColor: 'bg-rose-500' },
  ]

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Banner & Calendar Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Calendar & Schedule
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Plan sprints, team critiques, and deployment releases
          </p>
        </div>

        {/* View mode toggle + Google Integration + Quick Add button */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Google Calendar Integration Control */}
          {(googleStatus?.connected || googleStatus?.isConnected) ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-xs shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <div className="flex flex-col text-left">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300 leading-tight">
                  Google Calendar
                </span>
                <span
                  className="text-[10px] text-emerald-600 dark:text-emerald-400 truncate max-w-[130px]"
                  title={googleStatus.googleEmail || googleStatus.email}
                >
                  {googleStatus.googleEmail || googleStatus.email || 'Connected'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSyncGoogle}
                disabled={isSyncing}
                title="Sync with Google Calendar"
                className="p-1.5 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg transition-colors cursor-pointer ml-0.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleDisconnectGoogle}
                disabled={isGoogleLoading}
                title="Disconnect Google Calendar"
                className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
              >
                <Unlink className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConnectGoogle}
              disabled={isGoogleLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 rounded-xl shadow-2xs transition-colors cursor-pointer"
            >
              {isGoogleLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
              ) : (
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Connect Google Calendar</span>
            </button>
          )}

          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs font-semibold shadow-2xs">
            {['Month', 'Week', 'Day'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === mode
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs font-bold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleDateClick(`${year}-${String(month + 1).padStart(2, '0')}-15`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs shadow-blue-600/20 transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Loading bar */}
      {loading && events.length === 0 && (
        <div className="flex items-center justify-center p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <Loader2 className="w-6 h-6 text-blue-500 animate-spin mr-2" />
          <span className="text-sm text-zinc-500">Loading events...</span>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-rose-700 dark:text-rose-400 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Calendar Card Frame */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs overflow-hidden">
        {/* Calendar Nav Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {MONTH_NAMES[month]} {year}
            </h3>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              {events.length} Events Total
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-850/30">
          {DAYS_OF_WEEK.map((dayName, idx) => (
            <div
              key={idx}
              className="py-3 text-center text-xs font-semibold text-zinc-400 dark:text-zinc-500 tracking-wider"
            >
              {dayName}
            </div>
          ))}
        </div>

        {/* 7 Columns Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-zinc-100 dark:divide-zinc-800/60 border-b border-zinc-100 dark:border-zinc-800/80">
          {calendarCells.map((cell, idx) => {
            const cellEvents = events.filter((ev) => ev.date === cell.dateStr)

            return (
              <div
                key={idx}
                onClick={() => handleDateClick(cell.dateStr)}
                className={`min-h-[110px] p-2 flex flex-col justify-between transition-colors cursor-pointer group hover:bg-blue-50/20 dark:hover:bg-blue-950/10 ${
                  cell.isCurrentMonth
                    ? 'bg-white dark:bg-zinc-900'
                    : 'bg-zinc-50/40 dark:bg-zinc-950/40 text-zinc-300 dark:text-zinc-600'
                }`}
              >
                {/* Date Header */}
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center justify-center text-xs font-medium w-6 h-6 rounded-lg ${
                      cell.isCurrentMonth
                        ? 'text-zinc-700 dark:text-zinc-300 font-semibold group-hover:text-blue-600'
                        : 'text-zinc-400 dark:text-zinc-600'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                  {cellEvents.length > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  )}
                </div>

                {/* Event Tags List in Cell */}
                <div className="space-y-1 mt-1">
                  {cellEvents.slice(0, 2).map((ev) => (
                    <div
                      key={ev.id}
                      onClick={(e) => handleEventClick(e, ev)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium border truncate cursor-pointer transition-transform hover:scale-[1.02] ${ev.color}`}
                    >
                      <div className="flex items-center gap-1 truncate">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${ev.dotColor}`} />
                        <span className="truncate">{ev.title}</span>
                        {ev.googleEventId && (
                          <span
                            title="Synced with Google Calendar"
                            className="ml-auto text-[9px] font-bold px-1 py-0.2 rounded bg-blue-500/20 text-blue-600 dark:text-blue-400 shrink-0"
                          >
                            G
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {cellEvents.length > 2 && (
                    <div className="text-[10px] font-semibold text-zinc-400 pl-1">
                      +{cellEvents.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Event Details / Scheduling Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                  {editingEvent ? 'Edit Event' : 'Schedule Event'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editingEvent?.googleEventId && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 text-xs text-blue-700 dark:text-blue-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-500" />
                <span className="leading-tight">
                  This event is synced with your Google Calendar. Any changes will automatically update Google Calendar.
                </span>
              </div>
            )}

            <form onSubmit={handleSaveEvent} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sprint Backlog Grooming"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Date
                  </label>
                  <DatePicker
                    value={formDate}
                    onChange={(d) => setFormDate(d)}
                    placeholder="Select Date"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Category
                  </label>
                  <CustomDropdown
                    value={formCategory}
                    onChange={setFormCategory}
                    className="w-full"
                    popoverWidth="w-full"
                    options={categoryOptions}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Start Time
                  </label>
                  <input
                    type="text"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    placeholder="09:30 AM"
                    className="w-full px-3.5 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    End Time
                  </label>
                  <input
                    type="text"
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    placeholder="11:00 AM"
                    className="w-full px-3.5 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Review sprint backlog deliverables..."
                  className="w-full px-3.5 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800">
                {editingEvent ? (
                  <button
                    type="button"
                    onClick={handleDeleteEvent}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-3.5 py-2 font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingEvent ? 'Save Changes' : 'Schedule Event'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Google Setup Guidance Modal */}
      {googleSetupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-900/50">
                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                    Connect Google Calendar
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Two-way synchronization for personal Google accounts
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGoogleSetupModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {setupErrorMsg && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl text-xs text-amber-800 dark:text-amber-300 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Google OAuth Credentials Required</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  {setupErrorMsg}
                </p>
              </div>
            )}

            <div className="space-y-3 text-xs text-zinc-600 dark:text-zinc-300">
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                To connect your Google Calendar, provide your Google Cloud OAuth credentials in <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-[11px] text-zinc-800 dark:text-zinc-200">backend/.env</code>:
              </p>

              <ol className="list-decimal list-inside space-y-2 pl-1 leading-relaxed">
                <li>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Enable Google Calendar API:</span> In the Google Cloud Console, enable the <strong>Google Calendar API</strong>.
                </li>
                <li>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Configure OAuth Consent Screen &amp; Credentials:</span> Create an <strong>OAuth 2.0 Client ID</strong> (Web application).
                </li>
                <li>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Authorized Redirect URI:</span> Add the following URL:
                  <div className="mt-1 p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 font-mono text-[11px] text-zinc-800 dark:text-zinc-200 break-all select-all">
                    http://localhost:5000/api/admin/calendar/google/callback
                  </div>
                </li>
                <li>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Add to backend/.env:</span>
                  <pre className="mt-1 p-2.5 rounded-xl bg-zinc-950 text-zinc-200 font-mono text-[11px] overflow-x-auto leading-tight">
{`GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/admin/calendar/google/callback`}
                  </pre>
                </li>
              </ol>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-850/60 border border-zinc-200 dark:border-zinc-750 rounded-2xl text-[11px] text-zinc-600 dark:text-zinc-400">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">Multi-User Sync: </span>
                Both administrators (<code className="font-mono text-zinc-700 dark:text-zinc-300">dappkon</code> and <code className="font-mono text-zinc-700 dark:text-zinc-300">chrystalyx</code>) can log in with their respective accounts and independently link their own Google accounts.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setGoogleSetupModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
