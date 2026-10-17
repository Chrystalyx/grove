import React, { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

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

/**
 * Format Date to YYYY-MM-DD
 */
function formatDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * RangeSelectCalendar Component
 * Seamlessly supports both Light Mode and Dark Mode matching Grove dashboard theme.
 */
export default function RangeSelectCalendar({
  value,
  onChange,
  className = '',
}) {
  // Default to June 2026 with 4 - 12 selected as shown in the screenshot
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 5, 1))
  const [internalRange, setInternalRange] = useState({
    startDate: '2026-06-04',
    endDate: '2026-06-12',
  })
  const [hoverDate, setHoverDate] = useState(null)

  const range = value !== undefined ? value : internalRange
  const setRange = (newRange) => {
    if (onChange) onChange(newRange)
    if (value === undefined) setInternalRange(newRange)
  }

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  // Month navigators
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  // Range selection logic
  const handleDateClick = (dateStr) => {
    if (!range.startDate || (range.startDate && range.endDate)) {
      // Start fresh selection
      setRange({ startDate: dateStr, endDate: null })
    } else if (range.startDate && !range.endDate) {
      // Finish selection
      if (dateStr < range.startDate) {
        setRange({ startDate: dateStr, endDate: range.startDate })
      } else {
        setRange({ startDate: range.startDate, endDate: dateStr })
      }
      setHoverDate(null)
    }
  }

  // Compute active preview range (including hover effect)
  const effectiveStart = range.startDate
  const effectiveEnd =
    range.endDate ||
    (range.startDate && hoverDate
      ? hoverDate >= range.startDate
        ? hoverDate
        : null
      : null)

  // Calendar cells generation
  const firstDayOfWeek = new Date(year, month, 1).getDay() // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()

  const calendarDays = []

  // 1. Previous month trailing days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i
    const dateObj = new Date(year, month - 1, d)
    calendarDays.push({
      dateStr: formatDateKey(dateObj),
      dayNumber: d,
      isCurrentMonth: false,
      dayOfWeek: (firstDayOfWeek - 1 - i + 7) % 7,
    })
  }

  // 2. Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month, d)
    calendarDays.push({
      dateStr: formatDateKey(dateObj),
      dayNumber: d,
      isCurrentMonth: true,
      dayOfWeek: dateObj.getDay(),
    })
  }

  // 3. Next month leading days (fill up to 35)
  const remainingDays = 35 - calendarDays.length >= 0 ? 35 - calendarDays.length : 42 - calendarDays.length
  for (let d = 1; d <= remainingDays; d++) {
    const dateObj = new Date(year, month + 1, d)
    calendarDays.push({
      dateStr: formatDateKey(dateObj),
      dayNumber: d,
      isCurrentMonth: false,
      dayOfWeek: dateObj.getDay(),
    })
  }

  return (
    <div
      className={`inline-block select-none bg-white dark:bg-[#0c0e12] border border-zinc-200/90 dark:border-[#1b2029] rounded-[28px] p-6 text-zinc-900 dark:text-white shadow-xl shadow-zinc-200/50 dark:shadow-2xl dark:shadow-black/70 w-[320px] font-sans transition-colors ${className}`}
    >
      {/* Calendar Header: <  June 2026  > */}
      <div className="flex items-center justify-between px-1 mb-6">
        <button
          type="button"
          onClick={handlePrevMonth}
          className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800/60 rounded-xl transition-colors cursor-pointer"
          title="Previous Month"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
        </button>

        <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
          {MONTH_NAMES[month]} {year}
        </h2>

        <button
          type="button"
          onClick={handleNextMonth}
          className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800/60 rounded-xl transition-colors cursor-pointer"
          title="Next Month"
        >
          <ChevronRight className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>

      {/* Days of Week Row */}
      <div className="grid grid-cols-7 text-center mb-3">
        {DAYS_OF_WEEK.map((day) => (
          <div
            key={day}
            className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 py-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Date Cells Matrix */}
      <div className="grid grid-cols-7 gap-y-1.5">
        {calendarDays.map((cell, idx) => {
          const { dateStr, dayNumber, isCurrentMonth, dayOfWeek } = cell

          const isStart = dateStr === effectiveStart
          const isEnd = dateStr === effectiveEnd
          const isInRange =
            effectiveStart &&
            effectiveEnd &&
            dateStr > effectiveStart &&
            dateStr < effectiveEnd

          const isRangeActive = isStart || isEnd || isInRange

          return (
            <div
              key={idx}
              className="relative h-10 flex items-center justify-center"
              onMouseEnter={() => {
                if (range.startDate && !range.endDate) {
                  setHoverDate(dateStr)
                }
              }}
            >
              {/* Range Track Background Strip */}
              {isRangeActive && (
                <div
                  className={`absolute inset-y-1 bg-blue-100/90 dark:bg-[#142848] transition-all ${
                    isStart && !isEnd
                      ? 'left-1/2 right-0'
                      : isEnd && !isStart
                      ? 'left-0 right-1/2'
                      : isStart && isEnd
                      ? 'hidden'
                      : 'left-0 right-0'
                  } ${dayOfWeek === 0 ? 'rounded-l-full' : ''} ${
                    dayOfWeek === 6 ? 'rounded-r-full' : ''
                  }`}
                />
              )}

              {/* Day Number Button */}
              <button
                type="button"
                onClick={() => handleDateClick(dateStr)}
                className={`relative z-10 w-10 h-10 flex items-center justify-center text-sm font-semibold rounded-full transition-all cursor-pointer ${
                  isStart || isEnd
                    ? 'bg-blue-600 dark:bg-[#2f80ed] text-white shadow-md shadow-blue-500/30 font-bold'
                    : isInRange
                    ? 'text-blue-900 dark:text-white font-medium'
                    : isCurrentMonth
                    ? 'text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                    : 'text-zinc-300 dark:text-zinc-600 hover:text-zinc-500 dark:hover:text-zinc-400'
                }`}
              >
                {dayNumber}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
