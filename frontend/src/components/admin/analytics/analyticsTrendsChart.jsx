import React, { useState, useMemo } from 'react'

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

  const maxVisitors = Math.max(...trendData.map((d) => d.visitors)) * 1.15
  const maxEmails = Math.max(...trendData.map((d) => d.emailsSent)) * 1.2
  const svgWidth = 640
  const svgHeight = 310
  const paddingX = 40
  const paddingY = 28

  const points = useMemo(() => {
    if (!trendData.length) return []
    return trendData.map((d, i) => {
      const x = paddingX + (i / (trendData.length - 1)) * (svgWidth - paddingX * 2)
      const val = chartMetric === 'traffic' ? d.visitors : d.emailsSent
      const maxVal = chartMetric === 'traffic' ? maxVisitors : maxEmails
      const y = svgHeight - paddingY - (val / maxVal) * (svgHeight - paddingY * 2)
      return { x, y, ...d }
    })
  }, [trendData, chartMetric, maxVisitors, maxEmails])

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
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Traffic & Conversion Trends
          </h2>

          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setChartMetric('traffic')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                chartMetric === 'traffic'
                  ? 'bg-blue-600 text-white shadow-2xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Visitors
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('inquiries')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                chartMetric === 'inquiries'
                  ? 'bg-emerald-600 text-white shadow-2xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Email Inquiries ({kpis.totalInquiries})
            </button>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="relative flex-1 flex flex-col justify-center mt-3 pt-1">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-72 sm:h-80 lg:h-[335px] overflow-visible select-none"
          >
            <defs>
              <linearGradient id="trafficGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="emailGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Y-Axis Gridlines & Value Labels */}
            {[0.25, 0.5, 0.75, 1.0].map((ratio) => {
              const y = svgHeight - paddingY - ratio * (svgHeight - paddingY * 2)
              const rawVal = (chartMetric === 'traffic' ? maxVisitors : maxEmails) * ratio
              const label =
                chartMetric === 'traffic'
                  ? `${(rawVal / 1000).toFixed(1)}k`
                  : `${Math.round(rawVal)}`

              return (
                <g key={ratio}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={svgWidth - paddingX}
                    y2={y}
                    stroke="currentColor"
                    className="text-zinc-100 dark:text-zinc-800/80 stroke-1"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={paddingX - 8}
                    y={y + 3}
                    textAnchor="end"
                    className="text-[9px] font-mono font-medium fill-zinc-400 dark:fill-zinc-500 select-none"
                  >
                    {label}
                  </text>
                </g>
              )
            })}

            {/* Area Fill */}
            <path
              d={svgAreaD}
              fill={`url(#${chartMetric === 'traffic' ? 'trafficGradient' : 'emailGradient'})`}
              className="transition-all duration-300"
            />

            {/* Stroke Line */}
            <path
              d={svgPathD}
              fill="none"
              stroke={chartMetric === 'traffic' ? '#2563eb' : '#059669'}
              strokeWidth="2.5"
              strokeLinecap="round"
              className="transition-all duration-300"
            />

            {/* Data Points */}
            {points.map((pt, i) => {
              const isHovered = hoveredChartPoint === i
              const activeColor = chartMetric === 'traffic' ? '#2563eb' : '#059669'

              return (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="16"
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredChartPoint(i)}
                    onMouseLeave={() => setHoveredChartPoint(null)}
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? '6' : '3.5'}
                    fill="white"
                    stroke={activeColor}
                    strokeWidth={isHovered ? '3' : '2'}
                    className="transition-all duration-150 pointer-events-none"
                  />
                  <text
                    x={pt.x}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    className="text-[10px] font-medium fill-zinc-400 dark:fill-zinc-500 select-none"
                  >
                    {pt.label}
                  </text>
                </g>
              )
            })}
          </svg>

          {/* Floating Tooltip */}
          {hoveredChartPoint !== null && (
            <div
              className="absolute pointer-events-none z-20 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 p-2.5 rounded-xl shadow-xl text-xs min-w-[140px] transition-all duration-75"
              style={{
                left: `${(points[hoveredChartPoint].x / svgWidth) * 100}%`,
                top: `${(points[hoveredChartPoint].y / svgHeight) * 100}%`,
                transform: 'translate(-50%, -125%)',
              }}
            >
              <div className="font-bold text-xs pb-1 border-b border-zinc-700 dark:border-zinc-200 mb-1">
                {points[hoveredChartPoint].label}
              </div>
              <div className="space-y-0.5 text-[11px]">
                <div className="flex justify-between gap-3">
                  <span className="text-zinc-400 dark:text-zinc-500">Visitors:</span>
                  <span className="font-bold">{points[hoveredChartPoint].visitors.toLocaleString()}</span>
                </div>
                <div className="flex justify-between gap-3 text-emerald-400 dark:text-emerald-600 font-bold">
                  <span>Inquiries:</span>
                  <span>{points[hoveredChartPoint].emailsSent} emails</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footnote stats - Balanced 4 metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 mt-3 border-t border-zinc-100 dark:border-zinc-800 text-center">
        <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80">
          <span className="block text-[11px] text-zinc-400">Peak Traffic</span>
          <span className="font-bold text-xs text-zinc-800 dark:text-zinc-200">2,420 / day</span>
        </div>
        <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80">
          <span className="block text-[11px] text-zinc-400">Daily Average</span>
          <span className="font-bold text-xs text-zinc-800 dark:text-zinc-200">1,935 / day</span>
        </div>
        <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80">
          <span className="block text-[11px] text-zinc-400">Peak Inquiries</span>
          <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400">26 / day</span>
        </div>
        <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80">
          <span className="block text-[11px] text-zinc-400">Conversion Rate</span>
          <span className="font-bold text-xs text-blue-600 dark:text-blue-400">
            {kpis.conversionRate}% ({kpis.totalInquiries})
          </span>
        </div>
      </div>
    </div>
  )
}
