import React from 'react'

export default function TopPagesCard({ topPages = [] }) {
  const hasPages = topPages.length > 0
  const maxViews = hasPages ? (topPages[0].views || 1) : 1

  return (
    <div className="lg:col-span-6 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Top Visited Pages
          </h2>
          <span className="text-xs text-zinc-400 font-medium">
            {topPages.length} Pages
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {!hasPages ? (
            <div className="py-8 text-center text-xs text-zinc-400">
              No page visited metrics recorded yet.
            </div>
          ) : (
            topPages.map((page, idx) => {
              const views = Number(page.views) || 0
              const relativeWidth = Math.round((views / maxViews) * 100)

              return (
                <div
                  key={page.path || idx}
                  className={`p-2.5 rounded-2xl border transition-all ${
                    page.isConversionHub
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-zinc-50/70 dark:bg-zinc-800/40 border-zinc-100 dark:border-zinc-800/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center shrink-0 ${
                          idx === 0
                            ? 'bg-amber-500 text-white'
                            : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            {page.path}
                          </span>
                          {page.status && (
                            <span
                              className={`px-1.5 py-0.2 rounded-md text-[9px] font-bold ${
                                page.isConversionHub
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                              }`}
                            >
                              {page.status}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-400 truncate block">
                          {page.title}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {views.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-zinc-400 block">
                        {page.share || 0}% share
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 h-1 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${relativeWidth}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-zinc-400 shrink-0">
                      Avg: {page.avgTime || '0m'}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
