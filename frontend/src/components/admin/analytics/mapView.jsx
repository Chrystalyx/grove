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
} from 'lucide-react'
import worldMapRaw from '@/assets/world-map.svg?raw'

const COUNTRY_DATA = {
  id: {
    name: 'Indonesia',
    flag: '🇮🇩',
    share: 64.0,
    visitors: '30,880',
    users: 312,
    inquiries: '245 emails',
    topCities: 'Jakarta, Bandung, Surabaya',
    type: 'Domestic',
    color: '#2563eb',
  },
  us: {
    name: 'United States',
    flag: '🇺🇸',
    share: 14.5,
    visitors: '6,950',
    users: 64,
    inquiries: '58 emails',
    topCities: 'California, New York',
    type: 'International',
    color: '#3b82f6',
  },
  sg: {
    name: 'Singapore',
    flag: '🇸🇬',
    share: 8.2,
    visitors: '3,950',
    users: 38,
    inquiries: '32 emails',
    topCities: 'Central Region',
    type: 'International',
    color: '#60a5fa',
  },
  my: {
    name: 'Malaysia',
    flag: '🇲🇾',
    share: 4.1,
    visitors: '1,980',
    users: 22,
    inquiries: '19 emails',
    topCities: 'Kuala Lumpur, Penang',
    type: 'International',
    color: '#93c5fd',
  },
  au: {
    name: 'Australia',
    flag: '🇦🇺',
    share: 3.2,
    visitors: '1,540',
    users: 18,
    inquiries: '14 emails',
    topCities: 'Sydney, Melbourne',
    type: 'International',
    color: '#93c5fd',
  },
  jp: {
    name: 'Japan',
    flag: '🇯🇵',
    share: 2.5,
    visitors: '1,210',
    users: 14,
    inquiries: '8 emails',
    topCities: 'Tokyo, Osaka',
    type: 'International',
    color: '#bfdbfe',
  },
  de: {
    name: 'Germany',
    flag: '🇩🇪',
    share: 1.8,
    visitors: '870',
    users: 9,
    inquiries: '5 emails',
    topCities: 'Berlin, Munich',
    type: 'International',
    color: '#dbeafe',
  },
  gb: {
    name: 'United Kingdom',
    flag: '🇬🇧',
    share: 1.7,
    visitors: '830',
    users: 8,
    inquiries: '3 emails',
    topCities: 'London, Manchester',
    type: 'International',
    color: '#dbeafe',
  },
}

const TOP_COUNTRIES = [
  { id: 'id', name: 'Indonesia', flag: '🇮🇩', share: 64.0, color: '#2563eb' },
  { id: 'us', name: 'United States', flag: '🇺🇸', share: 14.5, color: '#3b82f6' },
  { id: 'sg', name: 'Singapore', flag: '🇸🇬', share: 8.2, color: '#60a5fa' },
  { id: 'my', name: 'Malaysia', flag: '🇲🇾', share: 4.1, color: '#93c5fd' },
  { id: 'au', name: 'Australia', flag: '🇦🇺', share: 3.2, color: '#93c5fd' },
  { id: 'jp', name: 'Japan', flag: '🇯🇵', share: 2.5, color: '#bfdbfe' },
  { id: 'de', name: 'Germany', flag: '🇩🇪', share: 1.8, color: '#dbeafe' },
]

export default function MapView({ logs = [], onSelectLog = () => {} }) {
  const [zoom, setZoom] = useState(1)
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [hoveredCountry, setHoveredCountry] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const mapContainerRef = useRef(null)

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
    const info = COUNTRY_DATA[countryId] || {
      name: countryId.toUpperCase(),
      flag: '🌐',
      share: 0.8,
      requests: '12,400',
      users: 8,
      latency: '110ms',
      bandwidth: '820 MB',
      status: 'Active Node',
    }

    if (mapContainerRef.current) {
      const rect = mapContainerRef.current.getBoundingClientRect()
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    }

    setHoveredCountry({ id: countryId, ...info })
  }

  const handleMouseLeave = () => {
    setHoveredCountry(null)
  }

  const handleClick = (e) => {
    const target = e.target.closest('path[id], g[id]')
    if (target && target.id) {
      const countryId = target.id.toLowerCase()
      const info = COUNTRY_DATA[countryId] || {
        name: countryId.toUpperCase(),
        flag: '🌐',
        share: 0.8,
        requests: '12,400',
        users: 8,
        latency: '110ms',
        bandwidth: '820 MB',
        status: 'Active Node',
      }
      setSelectedCountry({ id: countryId, ...info })
    }
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
      <style>{`
        .world-choropleth-svg path {
          fill: #cfd6de;
          stroke: #ffffff;
          stroke-width: 0.85px;
          stroke-linejoin: round;
          transition: fill 0.18s ease, filter 0.18s ease, opacity 0.18s ease;
          cursor: pointer;
        }
        .dark .world-choropleth-svg path {
          fill: #27272a;
          stroke: #18181b;
        }

        /* Indonesia (#1 Domestic Hub - 64.0%) - Deep Royal Sapphire Blue */
        .world-choropleth-svg #id path,
        .world-choropleth-svg #id {
          fill: #1d4ed8 !important;
        }
        .dark .world-choropleth-svg #id path,
        .dark .world-choropleth-svg #id {
          fill: #3b82f6 !important;
        }

        /* United States (Alaska + Mainland) - Deep Royal Blue */
        .world-choropleth-svg #us path,
        .world-choropleth-svg #us {
          fill: #2243d3 !important;
        }
        .dark .world-choropleth-svg #us path,
        .dark .world-choropleth-svg #us {
          fill: #2563eb !important;
        }

        /* Canada - Medium Blue */
        .world-choropleth-svg #ca path,
        .world-choropleth-svg #ca {
          fill: #7094ee !important;
        }
        .dark .world-choropleth-svg #ca path,
        .dark .world-choropleth-svg #ca {
          fill: #60a5fa !important;
        }

        /* Russia - Light Periwinkle Blue */
        .world-choropleth-svg #ru path,
        .world-choropleth-svg #ru {
          fill: #98b6f7 !important;
        }
        .dark .world-choropleth-svg #ru path,
        .dark .world-choropleth-svg #ru {
          fill: #93c5fd !important;
        }

        /* China - Medium Blue */
        .world-choropleth-svg #cn path,
        .world-choropleth-svg #cn {
          fill: #7094ee !important;
        }
        .dark .world-choropleth-svg #cn path,
        .dark .world-choropleth-svg #cn {
          fill: #60a5fa !important;
        }

        /* Brazil - Light Periwinkle Blue */
        .world-choropleth-svg #br path,
        .world-choropleth-svg #br {
          fill: #98b6f7 !important;
        }
        .dark .world-choropleth-svg #br path,
        .dark .world-choropleth-svg #br {
          fill: #93c5fd !important;
        }

        /* Australia - Light Periwinkle Blue */
        .world-choropleth-svg #au path,
        .world-choropleth-svg #au {
          fill: #98b6f7 !important;
        }
        .dark .world-choropleth-svg #au path,
        .dark .world-choropleth-svg #au {
          fill: #93c5fd !important;
        }

        /* France & Germany - Medium Vibrant Blue */
        .world-choropleth-svg #fr path,
        .world-choropleth-svg #fr,
        .world-choropleth-svg #de path,
        .world-choropleth-svg #de {
          fill: #5b83f0 !important;
        }
        .dark .world-choropleth-svg #fr path,
        .dark .world-choropleth-svg #fr,
        .dark .world-choropleth-svg #de path,
        .dark .world-choropleth-svg #de {
          fill: #3b82f6 !important;
        }

        /* Japan & Malaysia - Vibrant Blue */
        .world-choropleth-svg #jp path,
        .world-choropleth-svg #jp,
        .world-choropleth-svg #my path,
        .world-choropleth-svg #my {
          fill: #7094ee !important;
        }
        .dark .world-choropleth-svg #jp path,
        .dark .world-choropleth-svg #jp,
        .dark .world-choropleth-svg #my path,
        .dark .world-choropleth-svg #my {
          fill: #60a5fa !important;
        }

        /* Hover effect */
        .world-choropleth-svg path:hover {
          filter: brightness(0.9) contrast(1.1);
          opacity: 0.95;
        }
        .dark .world-choropleth-svg path:hover {
          filter: brightness(1.25) contrast(1.1);
          opacity: 0.95;
        }
      `}</style>

      {/* Header matching requested model */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Country Traffic Analytics
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Visualize traffic volume and engagement by region
          </p>
        </div>

        {/* Traffic Density Legend */}
        <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 self-start sm:self-auto">
          <span className="font-medium text-[11px] uppercase tracking-wider text-zinc-400">
            Traffic Volume:
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px]">Low</span>
            <div className="h-2.5 w-24 rounded-full bg-gradient-to-r from-[#cfd6de] via-[#98b6f7] to-[#2243d3] border border-zinc-200 dark:border-zinc-700" />
            <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
              High
            </span>
          </div>
        </div>
      </div>

      {/* Inner World Map Box matching model */}
      <div
        ref={mapContainerRef}
        className="relative rounded-2xl sm:rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-[#f8fafc]/70 dark:bg-zinc-950/40 p-4 sm:p-8 min-h-[360px] sm:min-h-[460px] flex items-center justify-center overflow-hidden select-none"
      >
        {/* Subtle grid background */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle, #3b82f6 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* SVG World Map */}
        <div className="w-full h-full flex items-center justify-center relative">
          <svg
            viewBox="30.767 241.591 784.077 458.627"
            className="world-choropleth-svg w-full h-auto max-h-[480px] transition-transform duration-300 ease-out origin-center"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleClick}
            dangerouslySetInnerHTML={{ __html: svgInnerContent }}
          />
        </div>

        {/* Hover Tooltip */}
        {hoveredCountry && (
          <div
            className="absolute z-30 pointer-events-none bg-zinc-900/95 dark:bg-zinc-100/95 text-white dark:text-zinc-900 px-3.5 py-2.5 rounded-xl shadow-2xl backdrop-blur-md border border-zinc-800 dark:border-zinc-200 text-xs transition-all duration-75 min-w-[170px]"
            style={{
              left: `${Math.min(tooltipPos.x + 14, (mapContainerRef.current?.offsetWidth || 600) - 190)}px`,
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
                  {hoveredCountry.visitors || hoveredCountry.requests} ({hoveredCountry.share}%)
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Contact Emails:</span>
                <span className="font-semibold text-emerald-400 dark:text-emerald-600">
                  {hoveredCountry.inquiries || 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Top Regions:</span>
                <span className="font-medium text-white dark:text-zinc-900">
                  {hoveredCountry.topCities || hoveredCountry.status}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Floating Zoom Controls (Bottom Right - Exactly as in the design) */}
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

        {/* Reset Zoom indicator badge when zoomed in */}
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
            Representing 94.2% of total incoming requests
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {TOP_COUNTRIES.map((item) => {
            const data = COUNTRY_DATA[item.id] || {}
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

                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    {item.share}%
                  </span>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                    {data.visitors}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 mt-2 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.share * 2}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
