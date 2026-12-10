import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Headphones,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
  Loader2,
  CloudRain,
  Waves,
  Search,
  Plus,
  Trash2,
  Radio,
  Sparkles,
} from 'lucide-react'
import { MUSIC_CATEGORIES } from '@/hooks/useOfficeMusicPlayer'

function EqualizerBars({ active = false }) {
  return (
    <span aria-hidden className="inline-flex items-end gap-[2px] h-3.5 w-3.5 justify-center">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full transition-all ${
            active
              ? 'bg-emerald-400 animate-pulse'
              : 'bg-zinc-500 h-1'
          }`}
          style={
            active
              ? {
                  height: i === 1 ? '100%' : i === 0 ? '62%' : '78%',
                  animationDelay: `${i * 180}ms`,
                  animationDuration: '850ms',
                }
              : undefined
          }
        />
      ))}
    </span>
  )
}

const DISCOVER_QUICK_TAGS = ['lofi', 'ambient', 'piano', 'jazz', 'study', 'rain']

export default function OfficeMusicPanel({
  player,
  onClose,
  onInputFocusChange,
}) {
  const [activeTab, setActiveTab] = useState('stations') // 'stations' | 'ambience' | 'discover'
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Live Radio-Browser search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  // Custom URL form state
  const [customName, setCustomName] = useState('')
  const [customUrl, setCustomUrl] = useState('')
  const [customError, setCustomError] = useState('')

  const {
    stations,
    currentStation,
    isPlaying,
    isBuffering,
    errorMessage,
    volume,
    isMuted,
    rainLevel,
    brownLevel,
    setRainLevel,
    setBrownLevel,
    togglePlay,
    selectStation,
    stepStation,
    setVolume,
    toggleMute,
    addCustomStation,
    removeCustomStation,
  } = player

  const filteredStations = useMemo(() => {
    if (selectedCategory === 'all') return stations
    return stations.filter((s) => s.category === selectedCategory || s.isCustom)
  }, [stations, selectedCategory])

  const runDirectorySearch = async (rawTag) => {
    const query = String(rawTag || searchQuery).trim()
    if (!query) return
    setSearchQuery(query)
    setIsSearching(true)
    setSearchError('')
    try {
      const endpoint = `https://de1.api.radio-browser.info/json/stations/search?tag=${encodeURIComponent(
        query.toLowerCase()
      )}&codec=mp3&hidebroken=true&order=votes&reverse=true&limit=18`
      const res = await fetch(endpoint)
      if (!res.ok) throw new Error('Directory tidak merespons')
      const data = await res.json()
      const secure = (Array.isArray(data) ? data : [])
        .filter((item) => item?.url_resolved && item.url_resolved.startsWith('https://'))
        .slice(0, 10)
        .map((item) => ({
          id: item.stationuuid || item.url_resolved,
          name: (item.name || 'Live Radio').trim().slice(0, 44),
          url: item.url_resolved,
          tags: (item.tags || query)
            .split(',')
            .slice(0, 3)
            .join(' · '),
          bitrate: item.bitrate ? `${item.bitrate}k` : 'MP3',
        }))
      setSearchResults(secure)
      if (secure.length === 0) {
        setSearchError('Tidak ditemukan stream HTTPS MP3 untuk kata kunci ini.')
      }
    } catch {
      setSearchError('Gagal memuat direktori radio. Anda tetap bisa tempel URL stream langsung.')
    } finally {
      setIsSearching(false)
    }
  }

  const handleAddCustomSubmit = (e) => {
    e.preventDefault()
    setCustomError('')
    const result = addCustomStation({
      name: customName,
      url: customUrl,
    })
    if (!result.ok) {
      setCustomError(result.message)
      return
    }
    setCustomName('')
    setCustomUrl('')
    setActiveTab('stations')
  }

  return (
    <motion.div
      key="panel-music"
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -14 }}
      transition={{ duration: 0.16 }}
      className="pointer-events-auto absolute top-3 bottom-16 sm:bottom-3 left-3 w-[calc(100%-1.5rem)] sm:w-84 flex flex-col rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/10 text-zinc-100 shadow-2xl z-30 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/18 border border-emerald-400/25 flex items-center justify-center">
            <Headphones className="w-3.5 h-3.5 text-emerald-300" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-white">Focus Radio</span>
              {isPlaying && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-bold tracking-wide uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              )}
            </div>
            <p className="text-[10px] text-zinc-400 leading-tight">
              Streaming santai · Tanpa download
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/8 cursor-pointer"
          aria-label="Close music panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Now Playing Card */}
      <div className="p-3 border-b border-white/10 shrink-0">
        <div
          className={`relative rounded-xl p-3 border border-white/10 bg-gradient-to-br ${
            currentStation?.accent || 'from-emerald-500/20 to-teal-500/10'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <EqualizerBars active={isPlaying} />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/90">
                  {isBuffering
                    ? 'Connecting stream...'
                    : isPlaying
                      ? 'Now Streaming'
                      : 'Ready to Play'}
                </span>
              </div>
              <p className="text-sm font-semibold text-white truncate">
                {currentStation?.name}
              </p>
              <p className="text-[11px] text-zinc-300/80 truncate">
                {currentStation?.subtitle}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-black/30 border border-white/10 text-[9px] font-semibold text-zinc-200 shrink-0">
              {currentStation?.badge}
            </span>
          </div>

          {errorMessage && (
            <p className="mt-2 px-2 py-1 rounded-lg bg-rose-500/18 border border-rose-400/30 text-[10px] text-rose-200">
              {errorMessage}
            </p>
          )}

          {/* Controls */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepStation(-1)}
                className="w-8 h-8 rounded-xl bg-black/25 hover:bg-black/40 border border-white/10 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
                title="Stasiun sebelumnya"
                aria-label="Previous station"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="w-10 h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center shadow-md shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer"
                title={isPlaying ? 'Pause' : 'Play'}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
              >
                {isBuffering ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => stepStation(1)}
                className="w-8 h-8 rounded-xl bg-black/25 hover:bg-black/40 border border-white/10 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
                title="Stasiun berikutnya"
                aria-label="Next station"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Volume Slider */}
            <div className="flex items-center gap-1.5 flex-1 max-w-[140px]">
              <button
                type="button"
                onClick={toggleMute}
                className="p-1 rounded-lg text-zinc-300 hover:text-white cursor-pointer shrink-0"
                title={isMuted ? 'Unmute' : 'Mute'}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full h-1.5 accent-emerald-400 cursor-pointer"
                aria-label="Music volume"
              />
              <span className="text-[10px] font-medium text-zinc-300 tabular-nums w-7 text-right shrink-0">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="mt-2.5 grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-white/[0.05] border border-white/[0.06]">
          {[
            { id: 'stations', label: 'Stations' },
            {
              id: 'ambience',
              label:
                rainLevel > 0 || brownLevel > 0 ? 'Ambience •' : 'Ambience',
            },
            { id: 'discover', label: 'Discover' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-zinc-900 shadow-2xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
        {activeTab === 'stations' && (
          <>
            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {MUSIC_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-500/22 text-emerald-200 border border-emerald-400/35'
                      : 'bg-white/[0.05] text-zinc-400 hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Station List */}
            <div className="space-y-1.5">
              {filteredStations.map((station) => {
                const isSelected = station.id === currentStation?.id
                const isActivePlaying = isSelected && isPlaying
                const isActiveLoading = isSelected && isBuffering
                return (
                  <div
                    key={station.id}
                    className={`group flex items-center gap-2 p-2 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-emerald-500/12 border-emerald-400/35'
                        : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.07]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectStation(station)}
                      className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isActivePlaying
                            ? 'bg-emerald-500 text-zinc-950'
                            : isSelected
                              ? 'bg-emerald-500/25 text-emerald-300'
                              : 'bg-white/[0.07] text-zinc-300 group-hover:bg-white/14'
                        }`}
                      >
                        {isActiveLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isActivePlaying ? (
                          <Pause className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p
                            className={`text-xs font-semibold truncate ${
                              isSelected ? 'text-white' : 'text-zinc-200'
                            }`}
                          >
                            {station.name}
                          </p>
                        </div>
                        <p className="text-[10px] text-zinc-400 truncate">
                          {station.subtitle}
                        </p>
                      </div>
                      <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] text-[9px] font-medium text-zinc-300 shrink-0">
                        {station.badge}
                      </span>
                    </button>

                    {station.isCustom && (
                      <button
                        type="button"
                        onClick={() => removeCustomStation(station.id)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer shrink-0"
                        title="Hapus stasiun custom"
                        aria-label={`Remove ${station.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            <p className="text-[10px] text-zinc-500 leading-relaxed px-1 pt-1">
              Musik tetap berjalan di latar belakang saat panel ditutup, dan otomatis jeda saat Anda bergabung ke video meeting.
            </p>
          </>
        )}

        {activeTab === 'ambience' && (
          <div className="space-y-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Suara latar ini dihasilkan langsung oleh Web Audio API (<strong className="text-white">100% bebas hak cipta</strong> & tanpa kuota). Bisa diputar sendiri atau digabung dengan musik Lo-Fi.
              </p>
            </div>

            {/* Soft Rain Mixer */}
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CloudRain className="w-4 h-4 text-sky-400" />
                  <div>
                    <p className="text-xs font-semibold text-white">Soft Rain</p>
                    <p className="text-[10px] text-zinc-400">Hujan rintik menenangkan</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-sky-300 tabular-nums">
                  {Math.round(rainLevel * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={rainLevel}
                onChange={(e) => setRainLevel(parseFloat(e.target.value))}
                className="w-full h-1.5 accent-sky-400 cursor-pointer"
                aria-label="Soft rain ambience level"
              />
              <div className="flex gap-1.5">
                {[
                  { label: 'Off', val: 0 },
                  { label: 'Light', val: 0.35 },
                  { label: 'Cozy', val: 0.65 },
                  { label: 'Heavy', val: 1 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setRainLevel(p.val)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-semibold cursor-pointer transition-colors ${
                      Math.abs(rainLevel - p.val) < 0.03
                        ? 'bg-sky-500/25 text-sky-200 border border-sky-400/35'
                        : 'bg-white/[0.05] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Warm Brown Noise Mixer */}
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Waves className="w-4 h-4 text-amber-400" />
                  <div>
                    <p className="text-xs font-semibold text-white">Deep Brown Noise</p>
                    <p className="text-[10px] text-zinc-400">Redam bising untuk fokus kerja</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-amber-300 tabular-nums">
                  {Math.round(brownLevel * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={brownLevel}
                onChange={(e) => setBrownLevel(parseFloat(e.target.value))}
                className="w-full h-1.5 accent-amber-400 cursor-pointer"
                aria-label="Deep brown noise level"
              />
              <div className="flex gap-1.5">
                {[
                  { label: 'Off', val: 0 },
                  { label: 'Subtle', val: 0.3 },
                  { label: 'Focus', val: 0.6 },
                  { label: 'Deep', val: 0.95 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setBrownLevel(p.val)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-semibold cursor-pointer transition-colors ${
                      Math.abs(brownLevel - p.val) < 0.03
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/35'
                        : 'bg-white/[0.05] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'discover' && (
          <div className="space-y-3">
            {/* Search Radio-Browser Directory */}
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-2">
              <div className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] font-semibold text-white">
                  Cari Radio Online Gratis
                </span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  runDirectorySearch(searchQuery)
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => onInputFocusChange?.(true)}
                  onBlur={() => onInputFocusChange?.(false)}
                  placeholder="Cari genre (mis. lofi, piano, jazz)..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white/8 border border-white/10 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  disabled={isSearching || !searchQuery.trim()}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer flex items-center gap-1"
                >
                  {isSearching ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Search className="w-3.5 h-3.5" />
                  )}
                </button>
              </form>

              <div className="flex flex-wrap gap-1">
                {DISCOVER_QUICK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => runDirectorySearch(tag)}
                    className="px-2 py-0.5 rounded-md bg-white/[0.06] hover:bg-white/12 text-[10px] font-medium text-zinc-300 cursor-pointer"
                  >
                    #{tag}
                  </button>
                ))}
              </div>

              {searchError && (
                <p className="text-[10px] text-amber-300">{searchError}</p>
              )}

              {searchResults.length > 0 && (
                <div className="space-y-1 pt-1 max-h-44 overflow-y-auto pr-0.5">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        addCustomStation({
                          name: item.name,
                          url: item.url,
                          subtitle: item.tags || 'Online Radio',
                        })
                        setActiveTab('stations')
                      }}
                      className="w-full flex items-center justify-between gap-2 p-2 rounded-lg bg-white/[0.04] hover:bg-emerald-500/15 border border-white/[0.06] text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-white truncate">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-zinc-400 truncate">
                          {item.tags} · {item.bitrate}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold shrink-0">
                        <Plus className="w-3 h-3" />
                        Play
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Manual Custom HTTPS Stream URL */}
            <form
              onSubmit={handleAddCustomSubmit}
              className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-2"
            >
              <p className="text-[11px] font-semibold text-white">
                Tambah URL Stream Sendiri
              </p>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                onFocus={() => onInputFocusChange?.(true)}
                onBlur={() => onInputFocusChange?.(false)}
                placeholder="Nama stasiun (mis. Jazz Kerja)"
                className="w-full px-2.5 py-1.5 rounded-lg bg-white/8 border border-white/10 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
              />
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                onFocus={() => onInputFocusChange?.(true)}
                onBlur={() => onInputFocusChange?.(false)}
                placeholder="https://.../stream.mp3"
                className="w-full px-2.5 py-1.5 rounded-lg bg-white/8 border border-white/10 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
              />
              {customError && (
                <p className="text-[10px] text-rose-300">{customError}</p>
              )}
              <button
                type="submit"
                disabled={!customUrl.trim()}
                className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Simpan &amp; Putar Stream</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </motion.div>
  )
}
