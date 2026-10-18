import React from 'react'
import { MapPin } from 'lucide-react'

export default function DomesticTrafficCard({ domesticCities = [], kpis = {} }) {
  return (
    <div className="lg:col-span-6 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            Indonesian Domestic Distribution
          </h2>
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
            Domestic Hub • 64%
          </span>
        </div>

        {/* Ratio Bar */}
        <div className="mt-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800">
          <div className="flex items-center justify-between text-xs font-bold mb-1">
            <span className="text-blue-600 dark:text-blue-400">Domestic (ID) • 64%</span>
            <span className="text-sky-600 dark:text-sky-400">International • 36%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden flex">
            <div className="h-full bg-blue-600" style={{ width: '64%' }} />
            <div className="h-full bg-sky-400" style={{ width: '36%' }} />
          </div>
          <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-1">
            <span>{kpis.domesticVisitors ? kpis.domesticVisitors.toLocaleString() : '14,350'} visitors</span>
            <span>{kpis.internationalVisitors ? kpis.internationalVisitors.toLocaleString() : '8,070'} visitors</span>
          </div>
        </div>

        {/* 6 Indonesian Cities Breakdown */}
        <div className="mt-3 space-y-2">
          {domesticCities.map((city, idx) => (
            <div
              key={city.name}
              className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold text-[10px] flex items-center justify-center shrink-0">
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100 block truncate">
                    {city.name}
                  </span>
                  <span className="text-[10px] text-zinc-400 block truncate">
                    {city.visitors.toLocaleString()} visitors ({city.share}%)
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 block text-xs">
                  {city.emails} inquiries
                </span>
                <span className="text-[10px] text-zinc-400">{city.growth}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
