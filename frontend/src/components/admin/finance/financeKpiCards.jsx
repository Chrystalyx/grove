import React from 'react'

export default function FinanceKpiCards({ kpiMetrics = [] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpiMetrics.map((kpi, idx) => {
        const Icon = kpi.icon
        return (
          <div
            key={idx}
            className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {kpi.title}
              </span>
              <div className={`p-2 rounded-xl ${kpi.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                {kpi.value}
              </h3>
              <div className="flex items-center gap-1.5 mt-1 text-xs">
                {kpi.change ? (
                  <>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {kpi.change}
                    </span>
                    {kpi.subtext && <span className="text-zinc-400">•</span>}
                  </>
                ) : null}
                {kpi.subtext && <span className="text-zinc-400 truncate">{kpi.subtext}</span>}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
