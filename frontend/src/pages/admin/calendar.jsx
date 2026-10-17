import React, { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Tag,
  Trash2,
  X,
  Sparkles,
} from 'lucide-react'
import CustomDropdown from '@/components/ui/customDropdown'
import DatePicker from '@/components/ui/datePicker'

// Sample initial events matching modern workspace schedules
const initialEvents = [
  {
    id: 'ev-1',
    title: 'Sprint Planning & Kickoff',
    date: '2026-05-04',
    time: '09:30 AM',
    endTime: '11:00 AM',
    category: 'Engineering',
    color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    dotColor: 'bg-blue-500',
    description: 'Review product backlog items and commit to sprint scope.',
  },
  {
    id: 'ev-2',
    title: 'Client Roadmap Demo',
    date: '2026-05-07',
    time: '02:00 PM',
    endTime: '03:00 PM',
    category: 'Marketing',
    color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    dotColor: 'bg-amber-500',
    description: 'Demonstrate Q2 milestones to key stakeholders.',
  },
  {
    id: 'ev-3',
    title: 'Design Critique Session',
    date: '2026-05-12',
    time: '11:00 AM',
    endTime: '12:30 PM',
    category: 'Design',
    color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    dotColor: 'bg-emerald-500',
    description: 'Walkthrough mobile onboarding wireframes and micro-interactions.',
  },
  {
    id: 'ev-4',
    title: 'Architecture & Tech Debt',
    date: '2026-05-15',
    time: '03:30 PM',
    endTime: '04:30 PM',
    category: 'Engineering',
    color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    dotColor: 'bg-purple-500',
    description: 'Database index tuning and API latency audit.',
  },
  {
    id: 'ev-5',
    title: 'Grove Release v2.4 Deployment',
    date: '2026-05-22',
    time: '05:00 PM',
    endTime: '06:00 PM',
    category: 'Release',
    color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    dotColor: 'bg-rose-500',
    description: 'Deploy new Vite + Tailwind v4 release to staging and production.',
  },
]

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
  // Calendar state starting at May 2026 (matching the user's screenshot)
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 1))
  const [events, setEvents] = useState(initialEvents)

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
  const handleSaveEvent = (e) => {
    e.preventDefault()
    if (!formTitle.trim()) return

    const categoryTheme =
      CATEGORY_COLORS[formCategory] || CATEGORY_COLORS.Engineering

    if (editingEvent) {
      // Update
      setEvents((prev) =>
        prev.map((item) =>
          item.id === editingEvent.id
            ? {
                ...item,
                title: formTitle.trim(),
                date: formDate,
                category: formCategory,
                time: formTime,
                endTime: formEndTime,
                color: categoryTheme.color,
                dotColor: categoryTheme.dot,
                description: formDesc.trim(),
              }
            : item,
        ),
      )
    } else {
      // Create
      const newEvent = {
        id: `ev-${Date.now()}`,
        title: formTitle.trim(),
        date: formDate,
        category: formCategory,
        time: formTime,
        endTime: formEndTime,
        color: categoryTheme.color,
        dotColor: categoryTheme.dot,
        description: formDesc.trim(),
      }
      setEvents((prev) => [...prev, newEvent])
    }

    setIsModalOpen(false)
  }

  // Delete Event
  const handleDeleteEvent = () => {
    if (!editingEvent) return
    setEvents((prev) => prev.filter((item) => item.id !== editingEvent.id))
    setIsModalOpen(false)
  }

  // Calendar math calculation
  const firstDayIndex = new Date(year, month, 1).getDay() // 0 for Sunday
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthTotalDays = new Date(year, month, 0).getDate()

  // Generate calendar grid cells (42 cells = 6 weeks)
  const calendarCells = []

  // 1. Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNumber = prevMonthTotalDays - i
    const d = new Date(year, month - 1, dayNumber)
    const dateStr = d.toISOString().split('T')[0]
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

  // 3. Next month leading days (fill up to 35 or 42 cells)
  const remainingCells = 35 - calendarCells.length >= 0 ? 35 - calendarCells.length : 42 - calendarCells.length
  for (let d = 1; d <= remainingCells; d++) {
    const dateStr = new Date(year, month + 1, d).toISOString().split('T')[0]
    calendarCells.push({
      dateStr,
      dayNumber: d,
      isCurrentMonth: false,
    })
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar (Matching Screenshot: "Calendar" on left, "Home > Calendar" on right) */}
      <div className="flex items-center justify-between pb-1">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Calendar
        </h1>
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 dark:text-zinc-500">
          <span className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors cursor-pointer">
            Home
          </span>
          <span>&gt;</span>
          <span className="text-zinc-700 dark:text-zinc-300 font-semibold">
            Calendar
          </span>
        </div>
      </div>

      {/* Main Calendar Card Container */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden">
        {/* Controls Toolbar (Navigation, Month Title, Add Event, View Switcher) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:px-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
          {/* Left Buttons: Arrows & Add Event */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 transition-colors shadow-2xs cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 transition-colors shadow-2xs cursor-pointer"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleDateClick(`${year}-${String(month + 1).padStart(2, '0')}-01`)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs shadow-blue-600/20 transition-colors cursor-pointer"
            >
              <span>Add Event</span>
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Center: Month & Year Label */}
          <div className="text-center sm:text-left">
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
              {MONTH_NAMES[month]} {year}
            </h2>
          </div>

          {/* Right: View Mode Dropdown */}
          <div className="flex items-center self-end sm:self-auto">
            <CustomDropdown
              value={viewMode}
              onChange={setViewMode}
              align="right"
              popoverWidth="w-36"
              options={[
                { value: 'Month', label: 'Month View' },
                { value: 'Week', label: 'Week View' },
                { value: 'Day', label: 'Day View' },
              ]}
            />
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50">
          {DAYS_OF_WEEK.map((day) => (
            <div
              key={day}
              className="py-3 text-center text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid Matrix */}
        <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
          {calendarCells.map((cell, idx) => {
            const cellEvents = events.filter((ev) => ev.date === cell.dateStr)

            return (
              <div
                key={idx}
                onClick={() => handleDateClick(cell.dateStr)}
                className={`group min-h-[105px] sm:min-h-[120px] p-2 flex flex-col justify-between transition-colors cursor-pointer hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 ${
                  cell.isCurrentMonth
                    ? 'bg-white dark:bg-zinc-900'
                    : 'bg-zinc-50/40 dark:bg-zinc-900/30'
                }`}
              >
                {/* Date Number in Top Right */}
                <div className="flex justify-end">
                  <span
                    className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                      cell.isCurrentMonth
                        ? 'text-zinc-700 dark:text-zinc-300 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                        : 'text-zinc-300 dark:text-zinc-600'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                </div>

                {/* Event Chips Stack inside Cell */}
                <div className="space-y-1.5 mt-1 flex-1">
                  {cellEvents.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={(e) => handleEventClick(e, ev)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium border truncate transition-all shadow-2xs hover:scale-[1.02] ${ev.color}`}
                      title={`${ev.title} (${ev.time})`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${ev.dotColor} shrink-0`} />
                      <span className="truncate flex-1">{ev.title}</span>
                    </div>
                  ))}
                </div>

                {/* Subtle '+' indicator on hover */}
                <div className="opacity-0 group-hover:opacity-100 text-[10px] text-zinc-400 font-medium text-center pt-1 transition-opacity">
                  + Add
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* CRUD Event Modal (View, Create, Edit, Delete) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                  {editingEvent ? 'Edit Calendar Event' : 'Add Calendar Event'}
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

            {/* Event Form */}
            <form onSubmit={handleSaveEvent} className="space-y-4">
              {/* Event Title */}
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sprint Demo or Design Review"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              {/* Date & Category in Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Select Date
                  </label>
                  <DatePicker
                    value={formDate}
                    onChange={(date) => setFormDate(date)}
                    placeholder="Pick a date"
                    popoverPlacement="bottom"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Category Tag
                  </label>
                  <CustomDropdown
                    value={formCategory}
                    onChange={setFormCategory}
                    icon={Tag}
                    className="w-full justify-between py-2"
                    options={[
                      { value: 'Engineering', label: 'Engineering', dotColor: 'bg-blue-500' },
                      { value: 'Marketing', label: 'Marketing', dotColor: 'bg-amber-500' },
                      { value: 'Design', label: 'Design', dotColor: 'bg-purple-500' },
                      { value: 'Release', label: 'Release', dotColor: 'bg-emerald-500' },
                    ]}
                  />
                </div>
              </div>

              {/* Time Range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Start Time
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      placeholder="e.g. 10:00 AM"
                      value={formTime}
                      onChange={(e) => setFormTime(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    End Time
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      placeholder="e.g. 11:30 AM"
                      value={formEndTime}
                      onChange={(e) => setFormEndTime(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Notes, agenda, or video call link..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800">
                {editingEvent ? (
                  <button
                    type="button"
                    onClick={handleDeleteEvent}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    {editingEvent ? 'Update Event' : 'Save Event'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
