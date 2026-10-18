import React, { useState, useRef, useEffect } from 'react'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import CustomDropdown from './customDropdown'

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

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/**
 * Format Date to YYYY-MM-DD
 */
function formatDateKey(year, month, day) {
  const m = String(month + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

/**
 * Custom DatePicker component harmonized with Grove theme (Light & Dark mode support)
 */
export default function DatePicker({
  value,
  onChange,
  placeholder = 'Pick a date',
  label,
  className = '',
  buttonClassName = '',
  popoverPlacement = 'top', // 'top' | 'bottom' | 'auto'
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  // Parse initial selected date or default to current date
  const parsedDate = value ? new Date(value + 'T00:00:00') : null
  const initialYear = parsedDate ? parsedDate.getFullYear() : 2026
  const initialMonth = parsedDate ? parsedDate.getMonth() : 4 // May (0-indexed = 4)

  const [viewYear, setViewYear] = useState(initialYear)
  const [viewMonth, setViewMonth] = useState(initialMonth)

  // Keep view year/month in sync if value changes externally
  useEffect(() => {
    if (value) {
      const d = new Date(value + 'T00:00:00')
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear())
        setViewMonth(d.getMonth())
      }
    }
  }, [value])

  // Close popover when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  // Month navigation handlers
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  // Generate Year options for CustomDropdown (e.g. 2020 - 2035)
  const yearOptions = []
  for (let y = 2020; y <= 2035; y++) {
    yearOptions.push({ value: y, label: String(y) })
  }

  // Generate Month options for CustomDropdown
  const monthOptions = MONTH_NAMES.map((name, idx) => ({
    value: idx,
    label: name,
  }))

  // Calculate calendar days
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay() // 0 = Sun
  const totalDaysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate()

  const calendarDays = []

  // 1. Previous month trailing days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i
    const prevMonthIdx = viewMonth === 0 ? 11 : viewMonth - 1
    const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear
    calendarDays.push({
      dateStr: formatDateKey(prevYear, prevMonthIdx, day),
      dayNumber: day,
      isCurrentMonth: false,
    })
  }

  // 2. Current month days
  for (let day = 1; day <= totalDaysInMonth; day++) {
    calendarDays.push({
      dateStr: formatDateKey(viewYear, viewMonth, day),
      dayNumber: day,
      isCurrentMonth: true,
    })
  }

  // 3. Next month leading days (fill up to 35 cells)
  const remainingCells = 35 - calendarDays.length >= 0 ? 35 - calendarDays.length : 42 - calendarDays.length
  for (let day = 1; day <= remainingCells; day++) {
    const nextMonthIdx = viewMonth === 11 ? 0 : viewMonth + 1
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear
    calendarDays.push({
      dateStr: formatDateKey(nextYear, nextMonthIdx, day),
      dayNumber: day,
      isCurrentMonth: false,
    })
  }

  // Select date handler
  const handleSelectDate = (dateStr) => {
    if (onChange) onChange(dateStr)
    setIsOpen(false)
  }

  // Format display text inside the input
  const displayText = value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : ''

  return (
    <div ref={containerRef} className={`relative inline-block w-full font-sans ${className}`}>
      {/* Optional Label */}
      {label && (
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
          {label}
        </label>
      )}

      {/* Trigger Input Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={
          buttonClassName ||
          'w-full flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm bg-white hover:bg-zinc-50 dark:bg-zinc-800 dark:hover:bg-zinc-750 border border-zinc-200/90 dark:border-zinc-700 focus:border-blue-500 rounded-2xl text-left text-zinc-900 dark:text-zinc-100 transition-colors shadow-2xs cursor-pointer outline-hidden'
        }
      >
        <span className={displayText ? 'text-zinc-900 dark:text-zinc-100 font-medium' : 'text-zinc-400 dark:text-zinc-500'}>
          {displayText || placeholder}
        </span>
        <CalendarIcon className="w-4 h-4 text-zinc-400 dark:text-zinc-400 shrink-0 ml-2" />
      </button>

      {/* Floating Popover Calendar Modal */}
      {isOpen && (
        <div
          className={`absolute left-0 z-50 p-4 sm:p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl shadow-zinc-200/60 dark:shadow-2xl dark:shadow-black/80 w-[290px] sm:w-[300px] select-none animate-in fade-in zoom-in-95 duration-150 ${
            popoverPlacement === 'top'
              ? 'bottom-full mb-2'
              : 'top-full mt-2'
          }`}
        >
          {/* Top Row: Month Select & Year Select */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <CustomDropdown
              value={viewMonth}
              onChange={(m) => setViewMonth(Number(m))}
              options={monthOptions}
              className="w-full py-1.5"
              popoverWidth="w-full"
            />
            <CustomDropdown
              value={viewYear}
              onChange={(y) => setViewYear(Number(y))}
              options={yearOptions}
              align="right"
              className="w-full py-1.5"
              popoverWidth="w-full"
            />
          </div>

          {/* Navigation Bar: <  Month Year  > */}
          <div className="flex items-center justify-between mb-3 px-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 rounded-lg transition-colors cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>

            <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 rounded-lg transition-colors cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 text-center mb-2">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day} className="text-[11px] font-semibold text-zinc-400 dark:text-[#8b9cb3]">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days Matrix */}
          <div className="grid grid-cols-7 text-center gap-y-1.5">
            {calendarDays.map((cell, idx) => {
              const { dateStr, dayNumber, isCurrentMonth } = cell
              const isSelected = dateStr === value

              return (
                <div key={idx} className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => handleSelectDate(dateStr)}
                    className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'border-2 border-blue-600 dark:border-[#2563eb] rounded-xl text-blue-600 dark:text-white font-bold bg-blue-50 dark:bg-[#2563eb]/10 shadow-xs'
                        : isCurrentMonth
                        ? 'text-zinc-800 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/80 rounded-xl'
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
      )}
    </div>
  )
}
