import React, { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { BarChart3, Loader2, RefreshCw } from 'lucide-react'
import { integrationsService } from '@/services/index'
import useApi from '@/hooks/useApi'

export default function Ga4OverviewPanel() {
  const [range, setRange] = useState('7d')
  const { data: apiData, loading, error, refetch } = useApi(
    () => integrationsService.getGa4Overview(range),
    { deps: [range] }
  )

  const payload = apiData?.data || apiData
  const configured = Boolean(payload?.configured)
  const kpis = payload?.kpis || null
  const trendData = Array.isArray(payload?.trendData) ? payload.trendData : []

  return (
    <div className="p-5 sm:p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-blue-500" />
          <div>
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
              Google Analytics 4 (GA4)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {configured
                ? `Connected to Property ID ${payload.propertyId}`
                : 'Live website traffic reporting via GA4 Data API v1beta'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
            {['7d', '30d'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setRange(opt)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  range === opt
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-zinc-500'
                }`}
              >
                {opt.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            aria-label="Refresh GA4 overview"
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 p-4 text-xs text-rose-700 dark:text-rose-300">
          Failed to fetch GA4 data: {error}
        </div>
      ) : !configured || !kpis ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 p-6 text-center space-y-1.5">
          <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Google Analytics 4 is not connected yet.
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Configure <code className="font-mono">VITE_GA4_MEASUREMENT_ID</code> in <code className="font-mono">frontend/.env</code> and <code className="font-mono">GA4_PROPERTY_ID</code>, <code className="font-mono">GA4_CLIENT_EMAIL</code>, <code className="font-mono">GA4_PRIVATE_KEY</code> in <code className="font-mono">backend/.env</code> to display live metrics.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Active Users', value: kpis.activeUsers.toLocaleString('en-US') },
              { label: 'Sessions', value: kpis.sessions.toLocaleString('en-US') },
              { label: 'Page Views', value: kpis.pageViews.toLocaleString('en-US') },
              { label: 'Engagement Rate', value: kpis.engagementRate },
              { label: 'Avg. Duration', value: kpis.avgDuration },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3"
              >
                <p className="text-[11px] font-medium text-zinc-500">{item.label}</p>
                <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {trendData.length > 0 && (
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="users"
                    name="Active Users"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.18}
                  />
                  <Area
                    type="monotone"
                    dataKey="pageViews"
                    name="Page Views"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.14}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
