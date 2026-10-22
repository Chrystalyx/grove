import React, { useState, useMemo, useRef } from 'react'
import {
  Plus,
  Minus,
  RotateCcw,
  Globe,
  TrendingUp,
  Activity,
  Zap,
  ShieldCheck,
  MapPin,
} from 'lucide-react'
import worldMapRaw from '@/assets/world-map.svg?raw'

export default function MapView({
  countryData = {},
  topCountries = [],
  logs = [],
  onSelectLog = () => {},
}) {
  const [zoom, setZoom] = useState(1)
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [hoveredCountry, setHoveredCountry] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const mapContainerRef = useRef(null)

  const hasData = topCountries.length > 0 || Object.keys(countryData).length > 0

  // Extract clean SVG paths
  const svgInnerContent = useMemo(() => {
    if (!worldMapRaw) return ''
    const match = worldMapRaw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i)
    return match ? match[1] : worldMapRaw
  }, [])

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(Number((prev + 0.35).toFixed(2)), 3.0))
  }

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(Number((prev - 0.35).toFixed(2)), 1.0))
  }

  const handleResetZoom = () => {
    setZoom(1.0)
  }

  // Handle country hover via event delegation on SVG
  const handleMouseMove = (e) => {
    const target = e.target.closest('path[id], g[id]')
    if (!target || !target.id) {
      setHoveredCountry(null)
      return
    }

    const countryId = target.id.toLowerCase()
    const info = countryData[countryId]

    if (!info) {
      setHoveredCountry(null)
      return
    }

    if (mapContainerRef.current) {
      const rect = mapContainerRef.current.getBoundingClientRect()
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    }

    setHoveredCountry({
      id: countryId,
      ...info,
    })
  }

  const handleMouseLeave = () => {
    setHoveredCountry(null)
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
      {/* Card Header with Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Global Traffic Distribution
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Realtime worldwide visitor origins and regional telemetry
          </p>
        </div>

        {/* Global Summary Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50">
            <Activity className="w-3.5 h-3.5" />
            <span>{topCountries.length} Countries Active</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
            <Zap className="w-3.5 h-3.5" />
            <span>Telemetry Ready</span>
          </span>
        </div>
      </div>

      {/* Main Interactive Map Canvas Container */}
      <div
        ref={mapContainerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full h-[360px] sm:h-[420px] bg-zinc-50/50 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/80 rounded-2xl overflow-hidden flex items-center justify-center select-none"
      >
        <div
          className="w-full h-full flex items-center justify-center transition-transform duration-200 ease-out"
          style={{ transform: `scale(${zoom})` }}
        >
          <svg
            viewBox="0 0 1000 500"
            className="w-full h-full max-h-[380px] object-contain stroke-zinc-200 dark:stroke-zinc-800 fill-zinc-200 dark:fill-zinc-800"
            dangerouslySetInnerHTML={{ __html: svgInnerContent }}
          />
        </div>

        {/* Floating Tooltip */}
        {hoveredCountry && (
          <div
            className="absolute z-30 pointer-events-none p-3 rounded-2xl bg-zinc-900/95 dark:bg-white/95 text-white dark:text-zinc-900 backdrop-blur-md shadow-2xl border border-zinc-700 dark:border-zinc-200 text-xs transition-transform duration-75"
            style={{
              left: `${Math.min(
                tooltipPos.x + 14,
                (mapContainerRef.current?.offsetWidth || 600) - 190
              )}px`,
              top: `${Math.max(tooltipPos.y - 65, 12)}px`,
            }}
          >
            <div className="flex items-center gap-1.5 font-bold text-sm mb-1">
              <span>{hoveredCountry.flag}</span>
              <span>{hoveredCountry.name}</span>
            </div>
            <div className="space-y-0.5 text-[11px] text-zinc-300 dark:text-zinc-600">
              <div className="flex items-center justify-between gap-3">
                <span>Visitors:</span>
                <span className="font-semibold text-white dark:text-zinc-900">
                  {hoveredCountry.visitors || '0'} ({hoveredCountry.share || 0}%)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Floating Zoom Controls */}
        <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-20 flex flex-col items-center bg-white dark:bg-zinc-800 border border-zinc-200/90 dark:border-zinc-700/80 rounded-xl shadow-md overflow-hidden text-zinc-700 dark:text-zinc-200">
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 3.0}
            className="p-2 sm:p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-30 transition-colors cursor-pointer"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <Plus className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-zinc-700 dark:text-zinc-200 stroke-[2.2]" />
          </button>
          <div className="w-full h-px bg-zinc-200 dark:bg-zinc-700" />
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1.0}
            className="p-2 sm:p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-30 transition-colors cursor-pointer"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <Minus className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-zinc-700 dark:text-zinc-200 stroke-[2.2]" />
          </button>
        </div>

        {zoom > 1.0 && (
          <button
            type="button"
            onClick={handleResetZoom}
            className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 shadow-sm backdrop-blur-xs hover:bg-white dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-blue-500" />
            <span>Reset Zoom ({Math.round(zoom * 100)}%)</span>
          </button>
        )}
      </div>

      {/* Region Traffic Breakdown Cards */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">
            Top Global Traffic Contributors
          </span>
          <span className="text-zinc-400">
            {hasData
              ? `${topCountries.length} active regions recorded`
              : 'No geographical traffic recorded yet'}
          </span>
        </div>

        {!hasData ? (
          <div className="py-6 text-center text-xs text-zinc-400 bg-zinc-50/50 dark:bg-zinc-800/20 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
            No international visitor origins have been logged yet. Regional metrics will appear here dynamically.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {topCountries.map((item) => {
              const data = countryData[item.id] || {}
              const isSelected = selectedCountry?.id === item.id

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedCountry({ id: item.id, ...data })}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/30 border-blue-500/50 shadow-xs'
                      : 'bg-zinc-50/60 dark:bg-zinc-800/40 border-zinc-200/80 dark:border-zinc-800/80 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-sm">{item.flag}</span>
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    {data.visitors || 0}
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    {item.share || 0}% traffic
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
