import React, { createContext, useContext, useState, useCallback } from 'react'
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react'

const ToastContext = createContext(null)

const TOAST_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const TOAST_STYLES = {
  success: {
    border: 'border-emerald-500/20 dark:border-emerald-500/30',
    bg: 'bg-white dark:bg-zinc-900',
    iconColor: 'text-emerald-500',
    badgeBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    barColor: 'bg-emerald-500',
  },
  error: {
    border: 'border-rose-500/20 dark:border-rose-500/30',
    bg: 'bg-white dark:bg-zinc-900',
    iconColor: 'text-rose-500',
    badgeBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    barColor: 'bg-rose-500',
  },
  warning: {
    border: 'border-amber-500/20 dark:border-amber-500/30',
    bg: 'bg-white dark:bg-zinc-900',
    iconColor: 'text-amber-500',
    badgeBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    barColor: 'bg-amber-500',
  },
  info: {
    border: 'border-blue-500/20 dark:border-blue-500/30',
    bg: 'bg-white dark:bg-zinc-900',
    iconColor: 'text-blue-500',
    badgeBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    barColor: 'bg-blue-500',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
      const newToast = { id, type, title, message, duration }

      setToasts((prev) => [newToast, ...prev].slice(0, 5)) // Keep maximum 5 on screen

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id)
        }, duration)
      }
      return id
    },
    [removeToast]
  )

  const toast = {
    success: (title, message) => addToast({ type: 'success', title, message }),
    error: (title, message) => addToast({ type: 'error', title, message }),
    warning: (title, message) => addToast({ type: 'warning', title, message }),
    info: (title, message) => addToast({ type: 'info', title, message }),
    dismiss: removeToast,
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* Floating Toast Notification Stack (Top-Right) */}
      <div
        aria-live="assertive"
        className="fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none p-2 sm:p-0"
      >
        {toasts.map((t) => {
          const Icon = TOAST_ICONS[t.type] || Info
          const style = TOAST_STYLES[t.type] || TOAST_STYLES.info

          return (
            <div
              key={t.id}
              role="alert"
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-xl ${style.bg} ${style.border} text-zinc-900 dark:text-zinc-100 transition-all duration-300 animate-in slide-in-from-top-3 fade-in duration-200 select-none`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${style.badgeBg}`}
              >
                <Icon className={`w-4 h-4 ${style.iconColor}`} />
              </div>

              <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-xs sm:text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {t.title}
                </p>
                {t.message && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                    {t.message}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0 cursor-pointer"
                aria-label="Close notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
