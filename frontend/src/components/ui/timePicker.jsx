import React, { useState, useRef, useEffect } from 'react'
import { Clock, Check } from 'lucide-react'

const HOURS_12 = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']

/**
 * Parses time string (e.g., "10:00 AM", "09:30 PM", or "14:00")
 */
function parseTimeString(timeStr) {
  if (!timeStr) return { hour: '10', minute: '00', period: 'AM' }

  // Check 12-hour format with AM/PM
  const match12 = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i)
  if (match12) {
    let h = parseInt(match12[1], 10)
    const m = match12[2]
    const p = (match12[3] || 'AM').toUpperCase()

    if (h > 12) {
      // It was 24-hour
      const period = h >= 12 ? 'PM' : 'AM'
      h = h % 12 || 12
      return {
        hour: String(h).padStart(2, '0'),
        minute: m,
        period,
      }
    }

    return {
      hour: String(h).padStart(2, '0'),
      minute: m,
      period: p,
    }
  }

  return { hour: '10', minute: '00', period: 'AM' }
}

/**
 * Modern TimePicker component with hour, minute, AM/PM, and quick preset selection.
 */
export default function TimePicker({
  value,
  onChange,
  placeholder = 'Select Time',
  className = '',
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  const parsed = parseTimeString(value)
  const [selectedHour, setSelectedHour] = useState(parsed.hour)
  const [selectedMinute, setSelectedMinute] = useState(parsed.minute)
  const [selectedPeriod, setSelectedPeriod] = useState(parsed.period)

  // Sync internal state when external value changes
  useEffect(() => {
    if (value) {
      const p = parseTimeString(value)
      setSelectedHour(p.hour)
      setSelectedMinute(p.minute)
      setSelectedPeriod(p.period)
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

  const commitTime = (h, m, p) => {
    setSelectedHour(h)
    setSelectedMinute(m)
    setSelectedPeriod(p)
    const formatted = `${h}:${m} ${p}`
    onChange?.(formatted)
  }

  const handleSelectHour = (h) => {
    commitTime(h, selectedMinute, selectedPeriod)
  }

  const handleSelectMinute = (m) => {
    commitTime(selectedHour, m, selectedPeriod)
  }

  const handleSelectPeriod = (p) => {
    commitTime(selectedHour, selectedMinute, p)
  }


  const displayValue = value || `${selectedHour}:${selectedMinute} ${selectedPeriod}`

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 hover:border-zinc-300 dark:hover:border-zinc-600 text-zinc-900 dark:text-zinc-100 flex items-center justify-between outline-hidden transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="truncate">{displayValue || placeholder}</span>
        <Clock className="w-4 h-4 text-zinc-400 shrink-0 ml-2" />
      </button>

      {/* Popover */}
      {isOpen && (
        <div className="absolute left-0 bottom-full mb-2 sm:bottom-auto sm:top-full sm:mt-2 w-72 p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Header Preview & AM/PM Switcher */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4 text-blue-500 mr-1" />
              <span className="text-base font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                {selectedHour}:{selectedMinute}
              </span>
            </div>
            <div className="flex items-center p-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleSelectPeriod('AM')}
                className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                  selectedPeriod === 'AM'
                    ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => handleSelectPeriod('PM')}
                className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                  selectedPeriod === 'PM'
                    ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                PM
              </button>
            </div>
          </div>

          {/* Time Select Columns */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Hours Column */}
            <div>
              <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 px-1">
                Hour
              </p>
              <div className="h-40 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                {HOURS_12.map((h) => {
                  const isSelected = selectedHour === h
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => handleSelectHour(h)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <span>{h}</span>
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Minutes Column */}
            <div>
              <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 px-1">
                Minute
              </p>
              <div className="h-40 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                {MINUTES.map((m) => {
                  const isSelected = selectedMinute === m
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleSelectMinute(m)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <span>{m}</span>
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Footer Close Button */}
          <div className="pt-2.5 mt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex justify-end">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-3 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
