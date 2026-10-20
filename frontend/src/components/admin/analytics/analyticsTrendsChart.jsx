import React, { useState, useMemo } from 'react'
import { TrendingUp, BarChart2 } from 'lucide-react'

export default function AnalyticsTrendsChart({
  chartMetric: controlledMetric,
  setChartMetric: controlledSetMetric,
  trendData = [],
  kpis = {},
  className = 'lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between',
}) {
  const [internalMetric, setInternalMetric] = useState('traffic')
  const chartMetric =
    controlledMetric !== undefined ? controlledMetric : internalMetric
  const setChartMetric = controlledSetMetric || setInternalMetric
  const [hoveredChartPoint, setHoveredChartPoint] = useState(null)

  const hasData = Array.isArray(trendData) && trendData.length > 0

  const maxVisitors = hasData
    ? Math.max(...trendData.map((d) => d.visitors || 0)) * 1.15 || 100
    : 100
  const maxEmails = hasData
    ? Math.max(...trendData.map((d) => d.emailsSent || 0)) * 1.2 || 10
    : 10
  const svgWidth = 640
  const svgHeight = 310
  const paddingX = 40
  const paddingY = 28

  const points = useMemo(() => {
    if (!hasData || trendData.length < 2) return []
    return trendData.map((d, i) => {
      const x = paddingX + (i / (trendData.length - 1)) * (svgWidth - paddingX * 2)
      const val = chartMetric === 'traffic' ? (d.visitors || 0) : (d.emailsSent || 0)
      const maxVal = chartMetric === 'traffic' ? maxVisitors : maxEmails
      const y = svgHeight - paddingY - (val / maxVal) * (svgHeight - paddingY * 2)
      return { x, y, ...d }
    })
  }, [trendData, chartMetric, maxVisitors, maxEmails, hasData])

  const svgPathD = useMemo(() => {
    if (points.length === 0) return ''
    return points.reduce((acc, point, i, arr) => {
      if (i === 0) return `M ${point.x},${point.y}`
      const prev = arr[i - 1]
      const cx1 = prev.x + (point.x - prev.x) / 2
      const cy1 = prev.y
      const cx2 = prev.x + (point.x - prev.x) / 2
      const cy2 = point.y
      return `${acc} C ${cx1},${cy1} ${cx2},${cy2} ${point.x},${point.y}`
    }, '')
  }, [points])

  const svgAreaD = useMemo(() => {
    if (points.length === 0) return ''
    const first = points[0]
    const last = points[points.length - 1]
    const bottomY = svgHeight - paddingY
    return `${svgPathD} L ${last.x},${bottomY} L ${first.x},${bottomY} Z`
  }, [svgPathD, points, svgHeight, paddingY])

  return (
    <div className={className}>
      <div className="flex-1 flex flex-col justify-between">
        {/* Header with Switcher */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            Trends & Conversions
          </h2>

          <div className="flex items-center p-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setChartMetric('traffic')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                chartMetric === 'traffic'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              Traffic
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('inquiries')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                chartMetric === 'inquiries'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              Inquiries
            </button>
          </div>
        </div>

        {/* Content Area */}
        {!hasData ? (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-3">
              <BarChart2 className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              No trend telemetry recorded yet
            </p>
            <p className="text-xs text-zinc-400 max-w-xs mt-1">
              Traffic and visitor charts will automatically render here as activity occurs.
            </p>
          </div>
        ) : (
          <div className="relative pt-4">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto overflow-visible select-none"
            >
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line
                x1={paddingX}
                y1={paddingY}
                x2={svgWidth - paddingX}
                y2={paddingY}
                stroke="currentColor"
                strokeDasharray="4 4"
                className="text-zinc-200/80 dark:text-zinc-800"
              />
              <line
                x1={paddingX}
                y1={svgHeight / 2}
                x2={svgWidth - paddingX}
                y2={svgHeight / 2}
                stroke="currentColor"
                strokeDasharray="4 4"
                className="text-zinc-200/80 dark:text-zinc-800"
              />
              <line
                x1={paddingX}
                y1={svgHeight - paddingY}
                x2={svgWidth - paddingX}
                y2={svgHeight - paddingY}
                stroke="currentColor"
                className="text-zinc-200 dark:text-zinc-800"
              />

              {/* Area & Line */}
              {svgAreaD && (
                <path d={svgAreaD} fill="url(#trendGradient)" />
              )}
              {svgPathD && (
                <path
                  d={svgPathD}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}

              {/* Data points */}
              {points.map((p, idx) => (
                <g key={idx}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={hoveredChartPoint === idx ? 6 : 4}
                    fill="#ffffff"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredChartPoint(idx)}
                    onMouseLeave={() => setHoveredChartPoint(null)}
                  />
                  {/* Period label */}
                  <text
                    x={p.x}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    className="text-[10px] fill-zinc-400 font-medium"
                  >
                    {p.day || p.period}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>
    </div>
  )
}
