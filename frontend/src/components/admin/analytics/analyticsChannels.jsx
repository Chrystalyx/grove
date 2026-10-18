import React from 'react'

export default function AnalyticsChannels({ channels = [] }) {
  return (
    <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Acquisition Channels
          </h2>
          <span className="text-xs text-zinc-400 font-medium">{channels.length} Sources</span>
        </div>

        <div className="mt-3 space-y-2">
          {channels.map((ch) => {
            const IconComponent = ch.icon
            return (
              <div
                key={ch.id}
                className="p-2.5 rounded-2xl bg-zinc-50/70 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl shrink-0 overflow-hidden shadow-2xs flex items-center justify-center">
                      {IconComponent && <IconComponent className="w-8 h-8" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                          {ch.name}
                        </span>
                        {ch.badge && (
                          <span className="px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                            {ch.badge}
                          </span>
                        )}
                      </div>
                      <span className="block text-[10px] text-zinc-400 truncate">{ch.handle}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-extrabold text-xs text-zinc-900 dark:text-zinc-100">
                      {ch.share}%
                    </span>
                    <span className="block text-[10px] text-zinc-400">
                      {ch.visitors.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${ch.share * 2.4}%`, backgroundColor: ch.brandColor }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    {ch.emailsSent} inquiries
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
