import { useState, useRef, useEffect, useCallback, useMemo } from 'react'

const STORAGE_KEY = 'grove_vo_music_prefs'
const CUSTOM_STATIONS_KEY = 'grove_vo_custom_stations'

/**
 * Curated 24/7 commercial-free / royalty-free friendly HTTPS audio streams
 * for relaxing work, deep focus, and ambient background listening.
 * Streamed directly via HTML5 Audio — zero local downloads.
 */
export const CURATED_MUSIC_STATIONS = [
  {
    id: 'reyfm-lofi',
    name: 'Lo-Fi Focus Beats',
    subtitle: 'Chill lo-fi hip-hop & study grooves',
    category: 'lofi',
    badge: '320k · Lo-Fi',
    url: 'https://listen.reyfm.de/lofi_320kbps.mp3',
    fallbackUrl: 'https://play.ilovemusic.de/ilm_ilovechillhop/mp3-192/',
    accent: 'from-violet-500/25 to-indigo-500/20',
  },
  {
    id: 'ilm-chillhop',
    name: 'Chillhop Study Radio',
    subtitle: 'Warm instrumental beats for coding & writing',
    category: 'lofi',
    badge: '192k · Chillhop',
    url: 'https://play.ilovemusic.de/ilm_ilovechillhop/mp3-192/',
    fallbackUrl: 'https://listen.reyfm.de/lofi_320kbps.mp3',
    accent: 'from-amber-500/25 to-orange-500/20',
  },
  {
    id: 'ilm-chillout',
    name: 'Chillout Work Beats',
    subtitle: 'Smooth downtempo electronic & relaxing rhythm',
    category: 'lofi',
    badge: '192k · Chillout',
    url: 'https://play.ilovemusic.de/ilm-ichillout_beats/mp3-192/',
    fallbackUrl: 'https://media-ssl.musicradio.com/ChillMP3',
    accent: 'from-teal-500/25 to-emerald-500/20',
  },
  {
    id: 'smooth-chill-ambient',
    name: 'Smooth Chill Ambient',
    subtitle: 'Calm ambient & downtempo soundscapes for work',
    category: 'ambient',
    badge: 'Chill · Ambient',
    url: 'https://media-ssl.musicradio.com/ChillMP3',
    fallbackUrl: 'https://stream.zeno.fm/689zc32y4x8uv',
    accent: 'from-emerald-500/25 to-cyan-500/20',
  },
  {
    id: 'rain-soft-instrumental',
    name: 'Rain & Soft Instrumental',
    subtitle: 'Gentle rainfall blended with serene melodies',
    category: 'ambient',
    badge: 'No Lyrics · Focus',
    url: 'https://stream.zeno.fm/689zc32y4x8uv',
    fallbackUrl: 'https://maggie.torontocast.com:2020/stream/natureradiorain',
    accent: 'from-sky-500/25 to-indigo-500/20',
  },
  {
    id: 'walm-classical',
    name: 'Classical & Piano HD',
    subtitle: 'Calm acoustic classical & solo piano',
    category: 'piano-jazz',
    badge: 'HD · Acoustic',
    url: 'https://icecast.walmradio.com:8443/walm2',
    fallbackUrl: 'https://icecast.walmradio.com:8443/classic',
    accent: 'from-rose-500/25 to-amber-500/20',
  },
  {
    id: 'smooth-jazz-lounge',
    name: 'Smooth Jazz Lounge',
    subtitle: 'Warm coffeehouse jazz & relaxing instrumental',
    category: 'piano-jazz',
    badge: '128k · Jazz',
    url: 'https://radio4.vip-radios.fm:18060/stream-128kmp3-SmoothJazzLounge',
    fallbackUrl: 'https://icecast.walmradio.com:8443/classic',
    accent: 'from-amber-500/25 to-yellow-500/20',
  },
  {
    id: 'classic-vinyl-jazz',
    name: 'Classic Vinyl Easy Jazz',
    subtitle: 'Mellow vintage jazz & warm lounge classics',
    category: 'piano-jazz',
    badge: 'HD · Lounge',
    url: 'https://icecast.walmradio.com:8443/classic',
    fallbackUrl: 'https://radio4.vip-radios.fm:18060/stream-128kmp3-SmoothJazzLounge',
    accent: 'from-orange-500/25 to-amber-500/20',
  },
  {
    id: 'nightride-chillsynth',
    name: 'ChillSynth Night Coding',
    subtitle: 'Soft retro synthwave for evening flow',
    category: 'synth',
    badge: 'Synth · Chill',
    url: 'https://stream.nightride.fm/chillsynth.mp3',
    fallbackUrl: 'https://radio.plaza.one/mp3',
    accent: 'from-purple-500/25 to-pink-500/20',
  },
  {
    id: 'nightwave-plaza',
    name: 'Nightwave Plaza',
    subtitle: 'Dreamy vaporwave & mellow lo-fi synths',
    category: 'synth',
    badge: 'Retro · Lo-Fi',
    url: 'https://radio.plaza.one/mp3',
    fallbackUrl: 'https://stream.nightride.fm/chillsynth.mp3',
    accent: 'from-indigo-500/25 to-fuchsia-500/20',
  },
  {
    id: 'nature-rain',
    name: 'Nature Rain Radio',
    subtitle: 'Continuous soothing rainfall soundscape',
    category: 'nature',
    badge: '24/7 · Rain',
    url: 'https://maggie.torontocast.com:2020/stream/natureradiorain',
    fallbackUrl: 'https://stream.zeno.fm/689zc32y4x8uv',
    accent: 'from-cyan-500/25 to-slate-500/20',
  },
]

export const MUSIC_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'lofi', label: 'Lo-Fi' },
  { id: 'ambient', label: 'Ambient' },
  { id: 'piano-jazz', label: 'Piano & Jazz' },
  { id: 'synth', label: 'Synth' },
  { id: 'nature', label: 'Nature' },
]

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) || {}
  } catch {
    return {}
  }
}

function loadCustomStations() {
  try {
    const raw = localStorage.getItem(CUSTOM_STATIONS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Generates zero-copyright, zero-bandwidth Web Audio ambient noise textures
 * (Soft Rain & Warm Brown Noise) that can play solo or layered under music.
 */
function createNoiseBuffer(ctx, type) {
  const sampleRate = ctx.sampleRate
  const length = sampleRate * 4
  const buffer = ctx.createBuffer(2, length, sampleRate)

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch)
    let lastOut = 0
    let b0 = 0
    let b1 = 0
    let b2 = 0

    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      if (type === 'brown') {
        lastOut = (lastOut + 0.02 * white) / 1.02
        data[i] = Math.max(-1, Math.min(1, lastOut * 3.2))
      } else {
        // Pink-ish noise for natural soft rain texture
        b0 = 0.99765 * b0 + white * 0.099046
        b1 = 0.963 * b1 + white * 0.2965164
        b2 = 0.57 * b2 + white * 1.0526913
        const pink = (b0 + b1 + b2 + white * 0.1848) * 0.11
        data[i] = Math.max(-1, Math.min(1, pink))
      }
    }
  }
  return buffer
}

export default function useOfficeMusicPlayer({ autoPause = false } = {}) {
  const [customStations, setCustomStations] = useState(() => loadCustomStations())
  const allStations = useMemo(
    () => [...CURATED_MUSIC_STATIONS, ...customStations],
    [customStations]
  )

  const [currentStationId, setCurrentStationId] = useState(() => {
    const saved = loadPrefs().stationId
    const combined = [...CURATED_MUSIC_STATIONS, ...loadCustomStations()]
    if (saved && combined.some((s) => s.id === saved)) return saved
    return CURATED_MUSIC_STATIONS[0].id
  })
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [volume, setVolumeState] = useState(() => {
    const savedVol = loadPrefs().volume
    return typeof savedVol === 'number' ? Math.max(0, Math.min(1, savedVol)) : 0.45
  })
  const [isMuted, setIsMuted] = useState(false)

  // Built-in Web Audio zero-copyright ambient mixer layers
  const [rainLevel, setRainLevel] = useState(0) // 0..1
  const [brownLevel, setBrownLevel] = useState(0) // 0..1

  const audioRef = useRef(null)
  const fallbackAttemptedRef = useRef(false)
  const activeStationRef = useRef(null)
  const webAudioRef = useRef({
    ctx: null,
    rainGain: null,
    brownGain: null,
  })

  const currentStation =
    allStations.find((s) => s.id === currentStationId) || CURATED_MUSIC_STATIONS[0]

  useEffect(() => {
    activeStationRef.current = currentStation
  }, [currentStation])

  // Persist lightweight preferences
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ stationId: currentStationId, volume })
      )
    } catch {
      // Ignore quota errors
    }
  }, [currentStationId, volume])

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_STATIONS_KEY, JSON.stringify(customStations))
    } catch {
      // Ignore quota errors
    }
  }, [customStations])

  const ensureAudioElement = useCallback(() => {
    if (audioRef.current) return audioRef.current

    const audio = new Audio()
    audio.preload = 'none'
    audio.volume = isMuted ? 0 : volume

    audio.addEventListener('playing', () => {
      setIsPlaying(true)
      setIsBuffering(false)
      setErrorMessage('')
    })
    audio.addEventListener('waiting', () => {
      setIsBuffering(true)
    })
    audio.addEventListener('pause', () => {
      setIsPlaying(false)
      setIsBuffering(false)
    })
    audio.addEventListener('error', () => {
      const st = activeStationRef.current
      if (st?.fallbackUrl && !fallbackAttemptedRef.current) {
        fallbackAttemptedRef.current = true
        audio.src = st.fallbackUrl
        audio.load()
        audio.play().catch(() => {
          setIsPlaying(false)
          setIsBuffering(false)
          setErrorMessage('Stream sedang sibuk. Coba pilih stasiun lain.')
        })
        return
      }
      setIsPlaying(false)
      setIsBuffering(false)
      setErrorMessage('Gagal memutar stream ini. Coba stasiun lain.')
    })

    audioRef.current = audio
    return audio
  }, [isMuted, volume])

  // Keep HTMLAudio volume synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume
    }
  }, [volume, isMuted])

  const playStation = useCallback(
    (station) => {
      const target = station || activeStationRef.current || CURATED_MUSIC_STATIONS[0]
      if (!target?.url) return

      const audio = ensureAudioElement()
      fallbackAttemptedRef.current = false
      activeStationRef.current = target
      setCurrentStationId(target.id)
      setErrorMessage('')
      setIsBuffering(true)

      if (audio.src !== target.url) {
        audio.src = target.url
        audio.load()
      }

      audio.volume = isMuted ? 0 : volume
      audio.play().catch((err) => {
        if (err?.name === 'AbortError') return
        setIsPlaying(false)
        setIsBuffering(false)
        setErrorMessage('Browser memblokir autoplay atau stream tidak merespons. Klik Play lagi.')
      })
    },
    [ensureAudioElement, isMuted, volume]
  )

  const pauseStream = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    // Reset src to stop background network buffering of live icecast streams
    audio.removeAttribute('src')
    audio.load()
    setIsPlaying(false)
    setIsBuffering(false)
  }, [])

  const togglePlay = useCallback(() => {
    if (isPlaying || isBuffering) {
      pauseStream()
    } else {
      playStation(activeStationRef.current)
    }
  }, [isPlaying, isBuffering, pauseStream, playStation])

  const selectStation = useCallback(
    (station) => {
      if (!station) return
      if (station.id === currentStationId && (isPlaying || isBuffering)) {
        pauseStream()
        return
      }
      playStation(station)
    },
    [currentStationId, isPlaying, isBuffering, pauseStream, playStation]
  )

  const stepStation = useCallback(
    (delta) => {
      if (allStations.length === 0) return
      const idx = allStations.findIndex((s) => s.id === currentStationId)
      const nextIdx = (idx + delta + allStations.length) % allStations.length
      playStation(allStations[nextIdx])
    },
    [allStations, currentStationId, playStation]
  )

  const setVolume = useCallback((nextVol) => {
    const clamped = Math.max(0, Math.min(1, Number(nextVol) || 0))
    setVolumeState(clamped)
    if (clamped > 0) setIsMuted(false)
  }, [])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev)
  }, [])

  // Auto-pause stream when entering a Jitsi video call so audio stays clear
  useEffect(() => {
    if (autoPause && (isPlaying || isBuffering)) {
      pauseStream()
    }
  }, [autoPause, isPlaying, isBuffering, pauseStream])

  // Web Audio ambient texture engine (Soft Rain & Brown Noise)
  const ensureAmbientNodes = useCallback(() => {
    const wa = webAudioRef.current
    if (wa.ctx) {
      if (wa.ctx.state === 'suspended') {
        wa.ctx.resume().catch(() => {})
      }
      return wa
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null

    const ctx = new AudioCtx()

    // Soft rain chain: pink noise -> gentle bandpass/lowpass filter -> gain
    const rainSource = ctx.createBufferSource()
    rainSource.buffer = createNoiseBuffer(ctx, 'rain')
    rainSource.loop = true
    const rainFilter = ctx.createBiquadFilter()
    rainFilter.type = 'lowpass'
    rainFilter.frequency.value = 1400
    const rainGain = ctx.createGain()
    rainGain.gain.value = 0
    rainSource.connect(rainFilter)
    rainFilter.connect(rainGain)
    rainGain.connect(ctx.destination)
    rainSource.start()

    // Brown focus noise chain: brown noise -> warm lowpass -> gain
    const brownSource = ctx.createBufferSource()
    brownSource.buffer = createNoiseBuffer(ctx, 'brown')
    brownSource.loop = true
    const brownFilter = ctx.createBiquadFilter()
    brownFilter.type = 'lowpass'
    brownFilter.frequency.value = 340
    const brownGain = ctx.createGain()
    brownGain.gain.value = 0
    brownSource.connect(brownFilter)
    brownFilter.connect(brownGain)
    brownGain.connect(ctx.destination)
    brownSource.start()

    wa.ctx = ctx
    wa.rainGain = rainGain
    wa.brownGain = brownGain
    return wa
  }, [])

  useEffect(() => {
    const anyAmbient = rainLevel > 0 || brownLevel > 0
    if (!anyAmbient && !webAudioRef.current.ctx) return

    const wa = ensureAmbientNodes()
    if (!wa?.ctx) return

    const now = wa.ctx.currentTime
    const effectiveRain = autoPause || isMuted ? 0 : rainLevel * 0.28
    const effectiveBrown = autoPause || isMuted ? 0 : brownLevel * 0.24
    wa.rainGain.gain.setTargetAtTime(effectiveRain, now, 0.08)
    wa.brownGain.gain.setTargetAtTime(effectiveBrown, now, 0.08)
  }, [rainLevel, brownLevel, isMuted, autoPause, ensureAmbientNodes])

  const addCustomStation = useCallback(
    ({ name, url, subtitle = 'Custom HTTPS stream' }) => {
      const cleanUrl = String(url || '').trim()
      const cleanName = String(name || '').trim()
      if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
        return { ok: false, message: 'URL stream harus diawali https:// atau http://' }
      }
      const existing = allStations.find((s) => s.url === cleanUrl)
      if (existing) {
        playStation(existing)
        return { ok: true, station: existing }
      }
      const created = {
        id: `custom-${Date.now().toString(36)}`,
        name: cleanName || 'Custom Stream',
        subtitle,
        category: 'lofi',
        badge: 'Custom · Live',
        url: cleanUrl,
        isCustom: true,
        accent: 'from-emerald-500/25 to-teal-500/20',
      }
      setCustomStations((prev) => [created, ...prev.slice(0, 14)])
      playStation(created)
      return { ok: true, station: created }
    },
    [allStations, playStation]
  )

  const removeCustomStation = useCallback(
    (id) => {
      if (id === currentStationId) {
        pauseStream()
        setCurrentStationId(CURATED_MUSIC_STATIONS[0].id)
      }
      setCustomStations((prev) => prev.filter((s) => s.id !== id))
    },
    [currentStationId, pauseStream]
  )

  // Clean shutdown when leaving Virtual Office
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.removeAttribute('src')
        audioRef.current.load()
        audioRef.current = null
      }
      if (webAudioRef.current.ctx) {
        webAudioRef.current.ctx.close().catch(() => {})
        webAudioRef.current = { ctx: null, rainGain: null, brownGain: null }
      }
    }
  }, [])

  const isAnyAudioActive = isPlaying || rainLevel > 0 || brownLevel > 0

  return {
    stations: allStations,
    currentStation,
    isPlaying,
    isBuffering,
    isAnyAudioActive,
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
  }
}
