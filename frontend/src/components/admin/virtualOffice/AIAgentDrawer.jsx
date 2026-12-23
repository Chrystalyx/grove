import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Bot,
  X,
  Check,
  Ban,
  Crosshair,
  Wrench,
  Clock,
  Puzzle,
  Download,
  ExternalLink,
} from 'lucide-react'
import { ChatComposer } from '@/components/ui/chat-composer'
import { STATUS_META } from './officeMapConfig'

const BACKEND_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .replace(/\/api\/?$/, '')
  .replace(/\/+$/, '')

function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return ''
  if (url.startsWith('/uploads')) return `${BACKEND_ORIGIN}${url}`
  return url
}

export default function AIAgentDrawer({
  agent,
  liveActor,
  officeUsers = [],
  skills = [],
  tasks = [],
  routerStatus = null,
  isOfflinePreview = false,
  onAssignTask,
  onApproveTask,
  onRejectTask,
  onChangeModel,
  onLocateAgent,
  onClose,
  onInputFocusChange,
}) {
  const [submitting, setSubmitting] = useState(false)
  const [actionBusyId, setActionBusyId] = useState(null)

  const orderedTasks = useMemo(() => [...tasks].reverse(), [tasks])

  const activeRunningTask = useMemo(
    () => orderedTasks.find((t) => t.status === 'thinking' || t.status === 'working') || null,
    [orderedTasks]
  )

  const chatMessages = useMemo(() => {
    const list = []
    for (const task of orderedTasks) {
      list.push({
        id: `${task.id}-u`,
        role: 'user',
        text: task.prompt || task.title,
      })

      const hasAssistantOutput =
        Boolean(task.result) ||
        task.status === 'waiting_approval' ||
        task.status === 'failed' ||
        task.status === 'rejected'

      if (hasAssistantOutput) {
        list.push({
          id: `${task.id}-a`,
          role: 'assistant',
          text:
            task.result ||
            (task.status === 'waiting_approval'
              ? `Saya memerlukan persetujuan untuk menjalankan tool "${task.pendingAction?.toolName || task.pendingAction?.toolId}".`
              : ''),
          isError: task.status === 'failed',
          stopped: task.status === 'rejected',
          task,
        })
      }
    }
    return list
  }, [orderedTasks])

  const mentionOptions = useMemo(() => {
    const seen = new Set()
    const list = []
    for (const u of officeUsers) {
      const handle = String(u.username || u.name || '')
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '')
      if (!handle || seen.has(handle)) continue
      seen.add(handle)
      const shirtHex = u.appearance?.shirtHex
      list.push({
        name: u.name || u.username,
        handle,
        color:
          typeof shirtHex === 'number'
            ? `#${shirtHex.toString(16).padStart(6, '0')}`
            : u.actorType === 'ai'
              ? '#8b5cf6'
              : '#10b981',
      })
    }
    return list
  }, [officeUsers])

  const modelOptions = useMemo(() => {
    const base = [
      {
        value: 'auto',
        label: 'auto',
        description: 'Smart multi-provider fallback via 9Router',
        level: 2,
      },
    ]
    const available = Array.isArray(routerStatus?.models) ? routerStatus.models : []
    for (const m of available) {
      if (m === 'auto') continue
      const [provider] = String(m).split('/')
      base.push({
        value: m,
        label: m,
        description: provider ? `Provider: ${provider}` : '9Router model',
      })
    }
    return base
  }, [routerStatus])

  const quickPrompts = useMemo(() => {
    const role = (agent?.roleTitle || '').toLowerCase()
    if (role.includes('visual') || role.includes('video')) {
      return [
        'Buatkan gambar feed Instagram 4:5 bertema kantor virtual futuristik yang hangat untuk Grove.',
        'Buatkan video pendek 9:16 berdurasi 5 detik untuk TikTok/Reels promosi fitur AI Team Grove.',
      ]
    }
    if (role.includes('social')) {
      return [
        'Buatkan Content Planner 3 hari ke depan untuk Instagram, Threads, dan TikTok tentang fitur AI Team & Virtual Office Grove, lalu simpan ke menu Content.',
        'Cek daftar blog Grove lalu buatkan Content Planner (Instagram, Threads, TikTok) untuk mempromosikannya.',
      ]
    }
    if (role.includes('project')) {
      return [
        'Cek daftar task yang ada di Grove sekarang dan buatkan ringkasan prioritasnya.',
        'Cek daftar proyek dan jadwal kalender terdekat.',
      ]
    }
    if (role.includes('seo') || role.includes('content')) {
      return [
        'Riset tren bisnis digital terbaru di internet, buat cover image, lalu tulis draft artikel lengkap (bold, quote, link sumber valid) untuk pengusaha tentang pentingnya website & sistem terintegrasi ke /admin/blog.',
        'Buat draft artikel edukasi "Apa itu SEO & AI Search untuk Pengusaha" lengkap dengan cover image dan referensi valid ke /admin/blog.',
      ]
    }
    if (role.includes('finance')) {
      return ['Rangkum kondisi cash flow (pemasukan vs pengeluaran) dan invoice yang masih pending.']
    }
    return ['Perkenalkan dirimu dan jelaskan tugas utama yang bisa kamu bantu di Grove.']
  }, [agent?.roleTitle])

  if (!agent) return null

  const statusMeta = STATUS_META[liveActor?.status || 'available'] || STATUS_META.available
  const shirtColor = `#${(agent.appearance?.shirtHex ?? 0x8b5cf6).toString(16).padStart(6, '0')}`
  const isBusy = submitting || Boolean(activeRunningTask)

  const handleSend = async ({ text, attachments }) => {
    const attachmentNote =
      attachments && attachments.length > 0
        ? `\n\n[Lampiran: ${attachments.map((a) => a.name).join(', ')}]`
        : ''
    const combined = `${text}${attachmentNote}`.trim()
    if (!combined || isBusy) return
    setSubmitting(true)
    try {
      await onAssignTask(agent.id, { prompt: combined })
    } finally {
      setSubmitting(false)
    }
  }

  const handleApprove = async (taskId) => {
    setActionBusyId(taskId)
    try {
      await onApproveTask(taskId)
    } finally {
      setActionBusyId(null)
    }
  }

  const handleReject = async (taskId) => {
    setActionBusyId(taskId)
    try {
      await onRejectTask(taskId)
    } finally {
      setActionBusyId(null)
    }
  }

  const noticeBanner = isOfflinePreview ? (
    <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">
      Mode Offline Preview: jalankan backend Grove + <span className="font-mono">9router</span> untuk mengirim pesan live.
    </p>
  ) : routerStatus?.online && !routerStatus?.hasApiKey ? (
    <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">
      9Router aktif, tapi <span className="font-mono">NINE_ROUTER_API_KEY</span> belum diisi di{' '}
      <span className="font-mono">backend/.env</span>.
    </p>
  ) : null

  return (
    <motion.div
      key={`ai-center-backdrop-${agent.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      onClick={onClose}
      className="pointer-events-auto absolute inset-0 z-35 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl select-text"
      >
        <ChatComposer
          className="max-h-[84vh]"
          title={agent.name}
          subtitle={`${agent.roleTitle} · ${agent.department}`}
          statusLabel={statusMeta.label}
          statusDotClass={statusMeta.dotClass}
          headerLeading={
            <div
              className="relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/15 shadow-inner"
              style={{ backgroundColor: shirtColor }}
            >
              <Bot className="w-5 h-5 text-white" />
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-[#16171d] ${statusMeta.dotClass}`}
              />
            </div>
          }
          headerBadges={
            <>
              <span className="px-1.5 py-0.5 rounded bg-violet-500/25 text-violet-200 border border-violet-400/30 text-[9px] font-bold">
                AI
              </span>
              {Array.isArray(agent.platforms) &&
                agent.platforms.map((p) => (
                  <span
                    key={p}
                    className="px-1.5 py-0.5 rounded bg-white/8 text-zinc-300 text-[9.5px] font-medium"
                  >
                    {p}
                  </span>
                ))}
              {Array.isArray(agent.installedSkills) &&
                agent.installedSkills.map((skillId) => {
                  const meta = skills.find((s) => s.id === skillId)
                  return (
                    <span
                      key={skillId}
                      title={meta?.description || `Skill terpasang: ${skillId}`}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/18 border border-emerald-400/25 text-emerald-200 text-[9.5px] font-medium"
                    >
                      <Puzzle className="w-2.5 h-2.5 text-emerald-400" />
                      <span>{meta?.name || skillId}</span>
                    </span>
                  )
                })}
            </>
          }
          headerActions={
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onLocateAgent?.(agent)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                title="Fokus kamera ke karakter"
              >
                <Crosshair className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close AI chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          }
          noticeBanner={noticeBanner}
          messages={chatMessages}
          mentions={mentionOptions}
          models={modelOptions}
          model={agent.routerModel || 'auto'}
          onModelChange={(nextModel) => onChangeModel?.(agent.id, { routerModel: nextModel })}
          isBusy={isBusy}
          busyLabel={liveActor?.statusNote || `${agent.name} sedang berpikir...`}
          disabled={isOfflinePreview}
          placeholder={`Kirim instruksi ke ${agent.name} atau @mention rekan tim…`}
          quickPrompts={quickPrompts}
          emptyState={
            <div className="h-[220px] flex flex-col items-center justify-center text-center px-6 text-zinc-400">
              <Clock className="w-6 h-6 text-zinc-500 mb-2" />
              <p className="text-xs font-semibold text-zinc-200">
                Mulai percakapan dengan {agent.name}
              </p>
              <p className="text-[11px] text-zinc-500 mt-1 max-w-sm">
                Pilih salah satu tombol ⚡ Quick Prompt di bawah, atau ketik perintah tugas secara langsung.
              </p>
            </div>
          }
          renderMessageExtra={(msg) => {
            const task = msg.task
            if (!task) return null
            const generatedMedia = Array.isArray(task.toolLogs)
              ? task.toolLogs
                  .map((log) => log?.output)
                  .filter((out) => out && out.ok && out.localUrl && (out.mediaType === 'image' || out.mediaType === 'video'))
              : []
            return (
              <div className="mt-1.5 w-full max-w-[88%] space-y-1.5">
                {generatedMedia.length > 0 && (
                  <div className="space-y-2">
                    {generatedMedia.map((media, idx) => {
                      const src = resolveMediaUrl(media.localUrl)
                      return (
                        <div
                          key={`${task.id}-media-${idx}`}
                          className="rounded-xl overflow-hidden bg-black/40 border border-white/10"
                        >
                          {media.mediaType === 'image' ? (
                            <a href={src} target="_blank" rel="noreferrer" className="block">
                              <img
                                src={src}
                                alt={media.prompt || 'Generated AI visual'}
                                className="w-full max-h-[320px] object-cover hover:opacity-95 transition-opacity"
                              />
                            </a>
                          ) : (
                            <video
                              src={src}
                              controls
                              playsInline
                              className="w-full max-h-[340px] bg-black"
                            />
                          )}
                          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[10px] text-zinc-400 bg-white/[0.03]">
                            <span className="truncate font-mono">
                              {media.model || media.mediaType}
                              {media.aspectRatio ? ` · ${media.aspectRatio}` : ''}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <a
                                href={src}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-zinc-300 hover:text-white"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Buka</span>
                              </a>
                              <a
                                href={src}
                                download
                                className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200"
                              >
                                <Download className="w-3 h-3" />
                                <span>Unduh</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {task.status === 'waiting_approval' && task.pendingAction && (
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-2">
                    <p className="text-[11px] font-semibold text-amber-200 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5" />
                      Izin Eksekusi Tool: {task.pendingAction.toolName || task.pendingAction.toolId}
                    </p>
                    <pre className="text-[10px] text-amber-100/90 bg-black/35 p-2 rounded-lg overflow-x-auto">
                      {JSON.stringify(task.pendingAction.args || {}, null, 2)}
                    </pre>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={actionBusyId === task.id}
                        onClick={() => handleApprove(task.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        disabled={actionBusyId === task.id}
                        onClick={() => handleReject(task.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                )}

                {Array.isArray(task.toolLogs) && task.toolLogs.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {task.toolLogs.map((log, idx) => (
                      <span
                        key={`${task.id}-log-${idx}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/8 text-[10px] text-zinc-400"
                      >
                        <Wrench className="w-2.5 h-2.5 text-violet-400" />
                        <span className="font-mono text-violet-300">{log.toolId}</span>
                        <span>· {log.status}</span>
                      </span>
                    ))}
                  </div>
                )}

                {(task.modelUsed || task.tokensUsed > 0) && (
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500 pl-1">
                    {task.modelUsed && <span className="font-mono">{task.modelUsed}</span>}
                    {task.tokensUsed > 0 && <span>· {task.tokensUsed} tokens</span>}
                  </div>
                )}
              </div>
            )
          }}
          onSend={handleSend}
          onInputFocusChange={onInputFocusChange}
        />
      </motion.div>
    </motion.div>
  )
}
