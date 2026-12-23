import React, { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Clapperboard,
  RefreshCw,
  X,
  Check,
  Ban,
  Calendar as CalendarIcon,
  Copy,
  Download,
  ExternalLink,
  Sparkles,
  Loader2,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Image as ImageIcon,
  Video as VideoIcon,
  FileText,
  Hash,
  FolderArchive,
  ChevronDown,
} from 'lucide-react'
import { contentService } from '@/services'

const BACKEND_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .replace(/\/api\/?$/, '')
  .replace(/\/+$/, '')

function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return ''
  if (url.startsWith('/uploads')) return `${BACKEND_ORIGIN}${url}`
  return url
}

const PLATFORM_META = {
  instagram: {
    label: 'Instagram',
    badge: 'bg-pink-500/15 text-pink-200 border-pink-400/25',
  },
  threads: {
    label: 'Threads',
    badge: 'bg-zinc-500/20 text-zinc-100 border-zinc-400/25',
  },
  tiktok: {
    label: 'TikTok',
    badge: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/25',
  },
}

const STATUS_META_MAP = {
  pending_approval: {
    label: 'Perlu Approval',
    badge: 'bg-amber-500/15 text-amber-200 border-amber-400/25',
  },
  copy_queued: {
    label: 'Antre ke Mike',
    badge: 'bg-teal-500/15 text-teal-200 border-teal-400/25',
  },
  copywriting: {
    label: 'Ditulis Mike',
    badge: 'bg-teal-500/20 text-teal-100 border-teal-400/35',
  },
  queued: {
    label: 'Antre ke Sena',
    badge: 'bg-violet-500/15 text-violet-200 border-violet-400/25',
  },
  in_production: {
    label: 'Diproses Sena',
    badge: 'bg-violet-500/20 text-violet-200 border-violet-400/35',
  },
  ready: {
    label: 'Siap Posting',
    badge: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25',
  },
  published: {
    label: 'Published',
    badge: 'bg-sky-500/15 text-sky-200 border-sky-400/25',
  },
  rejected: {
    label: 'Ditolak',
    badge: 'bg-rose-500/15 text-rose-200 border-rose-400/25',
  },
}

const FORMAT_ICON = {
  image: ImageIcon,
  video: VideoIcon,
  text: FileText,
}

/**
 * Golden Ratio Type Scale (base 16px, phi = 1.618, half-step = 1.272):
 * - Display / H1: 26px (1.625rem), leading 1.2
 * - Section / H2: 20px (1.25rem),  leading 1.3
 * - Body Reading: 16px (1rem),     leading 1.62, max-w-[65ch]
 * - UI Controls:  14px (0.875rem), leading 1.45
 * - Micro / Meta: 12px (0.75rem),  leading 1.35
 */
export default function OfficeContentPanel({
  items = [],
  isLoading = false,
  onRefresh,
  onOpenNadia,
  onOpenMike,
  onOpenSena,
  onOpenIxia,
  onOpenCalendarDate,
  onClose,
  onInputFocusChange,
}) {
  const [statusTab, setStatusTab] = useState('all')
  const [platformFilter, setPlatformFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [rejectingId, setRejectingId] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [copiedKey, setCopiedKey] = useState(null)
  const [error, setError] = useState(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportingCategory, setExportingCategory] = useState(null)
  const [mediaSummary, setMediaSummary] = useState(null)

  const loadMediaSummary = async () => {
    try {
      const res = await contentService.getMediaSummary()
      setMediaSummary(res?.data || null)
    } catch {
      // non-fatal
    }
  }

  useEffect(() => {
    if (exportOpen) {
      loadMediaSummary()
    }
  }, [exportOpen])

  const handleExportBackup = async (category) => {
    setExportingCategory(category)
    setError(null)
    try {
      await contentService.exportBackup(category)
      setExportOpen(false)
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Gagal mengunduh backup ZIP.')
    } finally {
      setExportingCategory(null)
    }
  }

  const counts = useMemo(() => {
    const c = { all: items.length, pending: 0, producing: 0, ready: 0, rejected: 0 }
    for (const it of items) {
      if (it.status === 'pending_approval') c.pending += 1
      else if (
        it.status === 'copy_queued' ||
        it.status === 'copywriting' ||
        it.status === 'queued' ||
        it.status === 'in_production'
      ) {
        c.producing += 1
      } else if (it.status === 'ready' || it.status === 'published') c.ready += 1
      else if (it.status === 'rejected') c.rejected += 1
    }
    return c
  }, [items])

  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      if (platformFilter !== 'all' && it.platform !== platformFilter) return false
      if (statusTab === 'pending') return it.status === 'pending_approval'
      if (statusTab === 'producing') {
        return (
          it.status === 'copy_queued' ||
          it.status === 'copywriting' ||
          it.status === 'queued' ||
          it.status === 'in_production'
        )
      }
      if (statusTab === 'ready') return it.status === 'ready' || it.status === 'published'
      if (statusTab === 'rejected') return it.status === 'rejected'
      return true
    })
  }, [items, statusTab, platformFilter])

  useEffect(() => {
    if (filteredItems.length === 0) {
      setSelectedId(null)
      return
    }
    if (!selectedId || !filteredItems.some((it) => it.id === selectedId)) {
      setSelectedId(filteredItems[0].id)
    }
  }, [filteredItems, selectedId])

  const selectedItem = useMemo(
    () => filteredItems.find((it) => it.id === selectedId) || filteredItems[0] || null,
    [filteredItems, selectedId]
  )

  const handleCopy = async (key, text) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600)
    } catch {
      // ignore clipboard errors
    }
  }

  const runAction = async (id, fn) => {
    setBusyId(id)
    setError(null)
    try {
      await fn()
      await onRefresh?.()
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Aksi gagal dijalankan.')
    } finally {
      setBusyId(null)
    }
  }

  const handleApprove = (id) => runAction(id, () => contentService.approve(id))
  const handleConfirmReject = (id) =>
    runAction(id, async () => {
      await contentService.reject(id, rejectReason)
      setRejectingId(null)
      setRejectReason('')
    })
  const handlePublish = (id) => runAction(id, () => contentService.publish(id))
  const handleRetry = (id) => runAction(id, () => contentService.retry(id))
  const handleDelete = (id) => runAction(id, () => contentService.remove(id))

  return (
    <motion.div
      key="panel-content"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="pointer-events-auto absolute inset-0 z-40 flex flex-col bg-[#141519] text-zinc-100 overflow-hidden select-text"
    >
      {/* Top Header & Filter Bar */}
      <header className="shrink-0 border-b border-white/[0.08] bg-[#141519]">
        <div className="w-full max-w-[1320px] mx-auto px-6 sm:px-8 py-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-[26px] leading-[1.2] tracking-[-0.02em] font-semibold text-white">
                Content Hub
              </h1>
              <p className="text-[14px] leading-[1.45] text-zinc-400 mt-1">
                Nadia Planner → Approval → Mike Copywriter → Sena Visual / Ixia Video
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Export / Backup Media & Content Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setExportOpen((prev) => !prev)}
                  disabled={Boolean(exportingCategory)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.1] text-zinc-100 text-[14px] font-medium transition-colors cursor-pointer disabled:opacity-60"
                >
                  {exportingCategory ? (
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
                  ) : (
                    <FolderArchive className="w-4 h-4 text-emerald-300" />
                  )}
                  <span>{exportingCategory ? 'Menyiapkan ZIP…' : 'Export & Backup'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                </button>

                {exportOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setExportOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#1A1C22] border border-white/[0.12] shadow-2xl p-2 z-50 space-y-1">
                      <div className="px-3 py-2 border-b border-white/[0.08]">
                        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                          Backup Media & Content Hub
                        </p>
                        {mediaSummary && (
                          <p className="text-[12px] text-zinc-300 mt-0.5">
                            Total: {mediaSummary.totalFiles} file · {mediaSummary.totalMb} MB
                          </p>
                        )}
                      </div>

                      {[
                        {
                          id: 'all',
                          title: 'Backup Semua (ZIP)',
                          desc: 'Videos + Canva + Unsplash + JSON',
                          meta: mediaSummary ? `${mediaSummary.totalFiles} file · ${mediaSummary.totalMb} MB` : '',
                        },
                        {
                          id: 'videos',
                          title: 'Export Video Ixia',
                          desc: 'Folder uploads/ai-media/videos',
                          meta: mediaSummary?.categories?.videos
                            ? `${mediaSummary.categories.videos.count} file · ${mediaSummary.categories.videos.totalMb} MB`
                            : '',
                        },
                        {
                          id: 'canva',
                          title: 'Export Output Canva',
                          desc: 'Folder uploads/ai-media/canva',
                          meta: mediaSummary?.categories?.canva
                            ? `${mediaSummary.categories.canva.count} file · ${mediaSummary.categories.canva.totalMb} MB`
                            : '',
                        },
                        {
                          id: 'unsplash',
                          title: 'Export Assets Unsplash',
                          desc: 'Folder uploads/ai-media/unsplash',
                          meta: mediaSummary?.categories?.unsplash
                            ? `${mediaSummary.categories.unsplash.count} file · ${mediaSummary.categories.unsplash.totalMb} MB`
                            : '',
                        },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(exportingCategory)}
                          onClick={() => handleExportBackup(opt.id)}
                          className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-white/[0.08] transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-white truncate">
                              {opt.title}
                            </p>
                            <p className="text-[11px] text-zinc-400 truncate">{opt.desc}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {opt.meta && (
                              <span className="text-[11px] text-emerald-300 font-medium">
                                {opt.meta}
                              </span>
                            )}
                            <Download className="w-3.5 h-3.5 text-zinc-400" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenNadia?.()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-[14px] font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Minta Plan Nadia</span>
              </button>
              <button
                type="button"
                onClick={() => onRefresh?.()}
                disabled={isLoading}
                className="p-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                title="Kembali ke Floor"
                aria-label="Close content hub"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Clean Compact Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 bg-[#1b1c22] p-1 rounded-xl border border-white/[0.07]">
              {[
                { id: 'all', label: 'Semua', count: counts.all },
                { id: 'pending', label: 'Approval', count: counts.pending, highlight: counts.pending > 0 },
                { id: 'producing', label: 'Mike & Sena', count: counts.producing },
                { id: 'ready', label: 'Siap Post', count: counts.ready },
                { id: 'rejected', label: 'Ditolak', count: counts.rejected },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                    statusTab === tab.id
                      ? 'bg-white/14 text-white font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      tab.highlight && statusTab !== tab.id
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-white/[0.08] text-zinc-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 bg-[#1b1c22] p-1 rounded-xl border border-white/[0.07]">
              {[
                { id: 'all', label: 'All' },
                { id: 'instagram', label: 'Instagram' },
                { id: 'threads', label: 'Threads' },
                { id: 'tiktok', label: 'TikTok' },
              ].map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => setPlatformFilter(pf.id)}
                  className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                    platformFilter === pf.id
                      ? 'bg-white text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {pf.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-[14px] text-rose-200">
              {error}
            </div>
          )}
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 w-full max-w-[1320px] mx-auto px-6 sm:px-8 py-6 overflow-y-auto md:overflow-hidden">
        {filteredItems.length === 0 ? (
          <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center rounded-2xl bg-[#1a1b20] border border-dashed border-white/10 p-10 space-y-3">
            <Clapperboard className="w-10 h-10 text-zinc-500" />
            <h2 className="text-[20px] leading-[1.3] font-semibold text-white">
              Belum ada konten di kategori ini
            </h2>
            <p className="text-[16px] leading-[1.62] text-zinc-400 max-w-[48ch]">
              Minta <span className="text-violet-300 font-semibold">Nadia</span> membuat Content Planner untuk Instagram, Threads, dan TikTok.
            </p>
            <button
              type="button"
              onClick={() => onOpenNadia?.()}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-[14px] font-semibold cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Chat Nadia Sekarang</span>
            </button>
          </div>
        ) : (
          <div className="md:h-full grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
            {/* LEFT PANE: Clean Scannable Queue */}
            <aside className="md:col-span-4 lg:col-span-4 md:h-full md:overflow-y-auto pr-1 space-y-2.5">
              {filteredItems.map((item) => {
                const pf = PLATFORM_META[item.platform] || PLATFORM_META.instagram
                const st = STATUS_META_MAP[item.status] || STATUS_META_MAP.pending_approval
                const isSelected = selectedItem?.id === item.id

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id)
                      setRejectingId(null)
                      setRejectReason('')
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-[#22242c] border-white/25'
                        : 'bg-[#1a1b20] border-white/[0.06] hover:border-white/[0.15] hover:bg-[#1e2027]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full border text-[12px] leading-[1.35] font-medium ${pf.badge}`}>
                        {pf.label}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full border text-[12px] leading-[1.35] font-medium ${st.badge}`}>
                        {st.label}
                      </span>
                    </div>

                    <p className="text-[14px] leading-[1.45] font-semibold text-white line-clamp-2">
                      {item.title}
                    </p>

                    <div className="flex items-center justify-between text-[12px] leading-[1.35] text-zinc-400">
                      <span className="text-sky-300">
                        {item.scheduledDate} · {item.scheduledTime}
                      </span>
                      <span className="uppercase">{item.mediaFormat}</span>
                    </div>
                  </button>
                )
              })}
            </aside>

            {/* RIGHT PANE: Golden-Ratio Reading & Approval Stage */}
            {selectedItem && (() => {
              const item = selectedItem
              const pf = PLATFORM_META[item.platform] || PLATFORM_META.instagram
              const st = STATUS_META_MAP[item.status] || STATUS_META_MAP.pending_approval
              const FormatIcon = FORMAT_ICON[item.mediaFormat] || ImageIcon
              const isBusy = busyId === item.id
              const hashtags = Array.isArray(item.hashtags) ? item.hashtags : []
              const hashtagText = hashtags.join(' ')
              const mediaSrc = resolveMediaUrl(item.mediaUrl)

              return (
                <section className="md:col-span-8 lg:col-span-8 md:h-full md:overflow-y-auto rounded-2xl bg-[#1a1b20] border border-white/[0.08] p-6 sm:p-8 space-y-6">
                  {/* Meta & Delete */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-3 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full border text-[12px] leading-[1.35] font-semibold ${pf.badge}`}>
                          {pf.label}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-[12px] leading-[1.35] text-zinc-300">
                          <FormatIcon className="w-3.5 h-3.5" />
                          <span>{item.mediaFormat}</span>
                          {item.aspectRatio ? <span className="text-zinc-500">· {item.aspectRatio}</span> : null}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full border text-[12px] leading-[1.35] font-semibold ${st.badge}`}>
                          {st.label}
                        </span>
                      </div>

                      <h2 className="text-[20px] leading-[1.3] tracking-[-0.015em] font-semibold text-white">
                        {item.title}
                      </h2>

                      <button
                        type="button"
                        onClick={() => onOpenCalendarDate?.(item.scheduledDate)}
                        className="inline-flex items-center gap-2 text-[14px] leading-[1.45] text-sky-300 hover:text-sky-200 cursor-pointer"
                      >
                        <CalendarIcon className="w-4 h-4" />
                        <span>
                          {item.scheduledDate} · {item.scheduledTime}
                        </span>
                        {item.calendarEventId && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/25 text-[12px] leading-[1.35]">
                            Synced Calendar
                          </span>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer shrink-0"
                      title="Hapus konten"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Primary Decision / Status Banner */}
                  {item.status === 'pending_approval' && (
                    <div className="p-5 rounded-2xl bg-[#131418] border border-amber-400/25 space-y-3.5">
                      <p className="text-[14px] leading-[1.45] font-medium text-amber-200">
                        Setujui rencana ini agar otomatis masuk ke Calendar dan langsung diproduksi Sena.
                      </p>
                      {rejectingId === item.id ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            onFocus={() => onInputFocusChange?.(true)}
                            onBlur={() => onInputFocusChange?.(false)}
                            placeholder="Alasan penolakan (opsional)..."
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#1a1b20] border border-rose-400/40 text-[14px] text-white placeholder:text-zinc-500 focus:outline-none"
                          />
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleConfirmReject(item.id)}
                              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[14px] font-semibold cursor-pointer"
                            >
                              Konfirmasi Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectingId(null)
                                setRejectReason('')
                              }}
                              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-200 text-[14px] font-medium cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleApprove(item.id)}
                            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
                          >
                            {isBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Check className="w-4 h-4" />
                            )}
                            <span>Approve → Kirim ke Mike</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setRejectingId(item.id)}
                            className="px-5 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-rose-600/85 hover:bg-rose-500 disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
                          >
                            <Ban className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {(item.status === 'copy_queued' || item.status === 'copywriting') && (
                    <div className="p-4 rounded-2xl bg-teal-500/12 border border-teal-400/25 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Loader2 className="w-5 h-5 text-teal-300 animate-spin shrink-0" />
                        <p className="text-[14px] leading-[1.45] text-teal-100 font-medium">
                          {item.status === 'copy_queued'
                            ? 'Menunggu giliran di antrean Mike (Copywriter)...'
                            : 'Mike sedang menyusun teks per slide, caption & hashtag...'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenMike?.()}
                          className="px-3.5 py-1.5 rounded-xl bg-teal-500/25 hover:bg-teal-500/35 text-teal-100 text-[12px] font-semibold cursor-pointer"
                        >
                          Lihat Mike
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRetry(item.id)}
                          className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-teal-200 cursor-pointer"
                          title="Kirim ulang ke Mike"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {(item.status === 'queued' || item.status === 'in_production') && (() => {
                    const isVideoProducer =
                      item.mediaFormat === 'video' || item.producedByAgentId === 'ai-video-producer'
                    const producerName = isVideoProducer ? 'Ixia' : 'Sena'
                    return (
                      <div className="p-4 rounded-2xl bg-violet-500/12 border border-violet-400/25 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <Loader2 className="w-5 h-5 text-violet-300 animate-spin shrink-0" />
                          <p className="text-[14px] leading-[1.45] text-violet-100 font-medium">
                            {item.status === 'queued'
                              ? `Copy dari Mike selesai — menunggu giliran di antrean ${producerName}...`
                              : isVideoProducer
                                ? 'Ixia sedang merender video motion graphics + voiceover...'
                                : 'Sena sedang mendesain visual Canva berdasarkan teks Mike...'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => (isVideoProducer ? onOpenIxia?.() : onOpenSena?.())}
                            className="px-3.5 py-1.5 rounded-xl bg-violet-500/25 hover:bg-violet-500/35 text-violet-100 text-[12px] font-semibold cursor-pointer"
                          >
                            Lihat {producerName}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRetry(item.id)}
                            className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-violet-200 cursor-pointer"
                            title={`Kirim ulang ke ${producerName}`}
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })()}

                  {item.status === 'rejected' && item.rejectionReason && (
                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/25 text-[14px] leading-[1.5] text-rose-200">
                      <span className="font-semibold">Alasan ditolak:</span> {item.rejectionReason}
                    </div>
                  )}

                  {/* Brief dari Nadia (16px / 1.62 line-height / 65ch measure) */}
                  <div className="space-y-3">
                    <h3 className="text-[12px] leading-[1.35] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                      Rencana & Brief dari Nadia
                    </h3>
                    <div className="p-5 rounded-2xl bg-[#131418] border border-white/[0.07] space-y-4">
                      {item.hook && (
                        <div className="space-y-1">
                          <span className="text-[12px] leading-[1.35] font-semibold uppercase tracking-[0.06em] text-amber-300 block">
                            Hook
                          </span>
                          <p className="text-[16px] leading-[1.62] text-amber-100 font-medium max-w-[65ch]">
                            {item.hook}
                          </p>
                        </div>
                      )}
                      <div className="space-y-1">
                        <span className="text-[12px] leading-[1.35] font-semibold uppercase tracking-[0.06em] text-zinc-400 block">
                          Brief
                        </span>
                        <p className="text-[16px] leading-[1.62] text-zinc-200 whitespace-pre-wrap max-w-[65ch]">
                          {item.brief}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Teks per Slide dari Mike (Carousel / Single Post) */}
                  {Array.isArray(item.slideCopy) && item.slideCopy.length > 0 && (
                    <div className="space-y-3 pt-3 border-t border-white/[0.08]">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-[12px] leading-[1.35] font-semibold uppercase tracking-[0.08em] text-teal-300">
                          Teks per Slide dari Mike ({item.slideCopy.length} Slide)
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              `${item.id}-slides`,
                              item.slideCopy
                                .map(
                                  (s, idx) =>
                                    `Slide ${s.slideNumber || idx + 1}: ${s.headline}${s.highlightText ? ` ${s.highlightText}` : ''}\n${s.body || ''}`
                                )
                                .join('\n\n')
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-teal-300 hover:text-teal-200 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedKey === `${item.id}-slides` ? 'Tersalin!' : 'Salin Semua Slide'}</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {item.slideCopy.map((s, idx) => (
                          <div
                            key={`${item.id}-slide-${idx}`}
                            className="p-4 rounded-2xl bg-[#131418] border border-white/[0.07] space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-teal-300">
                                Slide {s.slideNumber || idx + 1}
                                {s.role ? ` · ${s.role}` : ''}
                              </span>
                            </div>
                            <p className="text-[15px] leading-[1.35] font-semibold text-white">
                              {s.headline}{' '}
                              {s.highlightText && (
                                <span className="text-[#B5F23E]">{s.highlightText}</span>
                              )}
                            </p>
                            {s.body && (
                              <p className="text-[13px] leading-[1.5] text-zinc-300 whitespace-pre-wrap">
                                {s.body}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hasil Produksi Mike & Sena */}
                  {(item.status === 'ready' || item.status === 'published') && (
                    <div className="space-y-4 pt-3 border-t border-white/[0.08]">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-[12px] leading-[1.35] font-semibold uppercase tracking-[0.08em] text-emerald-300">
                          {item.mediaType === 'none'
                            ? 'Hasil Copywriting Mike (Siap Posting)'
                            : item.mediaType === 'video' || item.producedByAgentId === 'ai-video-producer'
                              ? 'Hasil Produksi Mike & Ixia (Video)'
                              : 'Hasil Produksi Mike & Sena'}
                        </h3>
                        <div className="flex items-center gap-2">
                          {item.canvaEditUrl && (
                            <a
                              href={item.canvaEditUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-violet-600/85 hover:bg-violet-500 text-white text-[13px] font-semibold"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Edit di Canva</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                `${item.id}-all`,
                                [item.caption, hashtagText].filter(Boolean).join('\n\n')
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white text-[13px] font-medium cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>
                              {copiedKey === `${item.id}-all`
                                ? 'Semua Tersalin!'
                                : 'Salin Semua'}
                            </span>
                          </button>
                          {item.status === 'ready' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handlePublish(item.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[13px] font-semibold cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Tandai Published</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {mediaSrc && item.mediaType !== 'none' && (
                        <div className="rounded-2xl overflow-hidden bg-black/50 border border-white/10">
                          {item.mediaType === 'video' ? (
                            <video src={mediaSrc} controls playsInline className="w-full max-h-[420px] bg-black" />
                          ) : (
                            <a href={mediaSrc} target="_blank" rel="noreferrer" className="block">
                              <img
                                src={mediaSrc}
                                alt={item.title}
                                className="w-full max-h-[420px] object-contain bg-black/40 hover:opacity-95 transition-opacity"
                              />
                            </a>
                          )}
                          <div className="flex items-center justify-between px-4 py-2.5 text-[13px] text-zinc-300 bg-white/[0.04]">
                            <span>Media ({item.mediaType})</span>
                            <div className="flex items-center gap-4">
                              <a
                                href={mediaSrc}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-zinc-200 hover:text-white"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Buka</span>
                              </a>
                              <a
                                href={mediaSrc}
                                download
                                className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Unduh</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      )}

                      {item.caption && (
                        <div className="p-5 rounded-2xl bg-[#131418] border border-white/[0.07] space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[12px] leading-[1.35] font-semibold uppercase tracking-[0.06em] text-zinc-400">
                              Caption
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${item.id}-cap`, item.caption)}
                              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-300 hover:text-emerald-200 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{copiedKey === `${item.id}-cap` ? 'Tersalin!' : 'Salin'}</span>
                            </button>
                          </div>
                          <p className="text-[16px] leading-[1.62] text-zinc-100 whitespace-pre-wrap max-w-[65ch]">
                            {item.caption}
                          </p>
                        </div>
                      )}

                      {hashtags.length > 0 && (
                        <div className="p-5 rounded-2xl bg-[#131418] border border-white/[0.07] space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-[12px] leading-[1.35] font-semibold uppercase tracking-[0.06em] text-zinc-400">
                              <Hash className="w-3.5 h-3.5" />
                              Hashtags ({hashtags.length})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${item.id}-tag`, hashtagText)}
                              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-300 hover:text-emerald-200 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{copiedKey === `${item.id}-tag` ? 'Tersalin!' : 'Salin'}</span>
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {hashtags.map((tag, idx) => (
                              <span
                                key={`${item.id}-h-${idx}`}
                                className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-200 text-[13px] font-medium"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              )
            })()}
          </div>
        )}
      </div>
    </motion.div>
  )
}
