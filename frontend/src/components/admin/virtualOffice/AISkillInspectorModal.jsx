import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  X,
  ExternalLink,
  Copy,
  Check,
  Puzzle,
  Bot,
  FileCode2,
  Loader2,
} from 'lucide-react'
import { virtualOfficeAiService } from '@/services'

export default function AISkillInspectorModal({
  skill,
  agents = [],
  onClose,
}) {
  const [detailState, setDetailState] = useState({ skillId: null, data: null })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!skill?.id) return undefined
    let active = true
    virtualOfficeAiService
      .getSkillDetail(skill.id)
      .then((res) => {
        if (!active) return
        setDetailState({ skillId: skill.id, data: res?.data || null })
      })
      .catch(() => {
        if (!active) return
        setDetailState({ skillId: skill.id, data: null })
      })
    return () => {
      active = false
    }
  }, [skill?.id])

  if (!skill) return null

  const loading = detailState.skillId !== skill.id
  const detail = detailState.skillId === skill.id ? detailState.data : null

  const merged = { ...skill, ...(detail || {}) }
  const assignedAgents = agents.filter(
    (a) => Array.isArray(a.installedSkills) && a.installedSkills.includes(skill.id)
  )
  const installCmd = merged.packageSlug ? `npx skills add ${merged.packageSlug}` : null

  const handleCopyInstall = async () => {
    if (!installCmd) return
    try {
      await navigator.clipboard.writeText(installCmd)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <motion.div
      key={`skill-inspector-${skill.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      onClick={onClose}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[82vh] flex flex-col rounded-2xl bg-[#18191f]/98 border border-white/12 text-zinc-100 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0 mt-0.5">
              <Puzzle className="w-4.5 h-4.5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold text-white truncate">{merged.name}</h3>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/18 text-emerald-300 border border-emerald-400/25 text-[9.5px] font-semibold">
                  {merged.category || 'Skill'}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono truncate mt-0.5">
                {merged.packageSlug || merged.id}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            aria-label="Close skill inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
          {merged.description && (
            <p className="text-zinc-200 leading-relaxed bg-white/[0.04] border border-white/8 rounded-xl p-3">
              {merged.description}
            </p>
          )}

          {/* Assigned AI Agents */}
          <div className="space-y-1.5">
            <span className="text-[10.5px] uppercase tracking-wider font-semibold text-zinc-400 flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-violet-400" />
              Dipakai oleh Karyawan AI ({assignedAgents.length})
            </span>
            {assignedAgents.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {assignedAgents.map((agent) => {
                  const shirtColor = `#${(agent.appearance?.outfitHex ?? agent.appearance?.shirtHex ?? 0x8b5cf6)
                    .toString(16)
                    .padStart(6, '0')}`
                  return (
                    <span
                      key={agent.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-500/14 border border-violet-400/25 text-[11px] text-violet-100 font-medium"
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: shirtColor }}
                      />
                      <span>{agent.name}</span>
                      <span className="text-violet-300/75 text-[10px]">· {agent.roleTitle}</span>
                    </span>
                  )
                })}
              </div>
            ) : (
              <p className="text-[11px] text-zinc-500 italic">
                Belum dipasang ke AI Employee mana pun. Aktifkan melalui menu Settings pada kartu AI.
              </p>
            )}
          </div>

          {/* skills.sh Link & CLI Command */}
          {(merged.skillsShUrl || installCmd) && (
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-black/30 border border-white/8">
              {installCmd && (
                <code className="flex-1 min-w-0 text-[10.5px] text-emerald-300 font-mono truncate">
                  {installCmd}
                </code>
              )}
              <div className="flex items-center gap-1.5 shrink-0">
                {installCmd && (
                  <button
                    type="button"
                    onClick={handleCopyInstall}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/8 hover:bg-white/14 text-zinc-200 text-[10.5px] font-medium cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Disalin' : 'Salin CLI'}</span>
                  </button>
                )}
                {merged.skillsShUrl && (
                  <a
                    href={merged.skillsShUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600/85 hover:bg-emerald-500 text-white text-[10.5px] font-semibold"
                  >
                    <span>skills.sh</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Full SKILL.md Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] uppercase tracking-wider font-semibold text-zinc-400 flex items-center gap-1.5">
                <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
                Instruksi Playbook (SKILL.md)
              </span>
              {merged.relativePath && (
                <span className="text-[10px] font-mono text-zinc-500">{merged.relativePath}</span>
              )}
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-10 rounded-xl bg-black/30 border border-white/8 text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                <span>Memuat isi SKILL.md...</span>
              </div>
            ) : merged.rawContent ? (
              <pre className="p-3 rounded-xl bg-black/40 border border-white/8 text-[11px] leading-relaxed text-zinc-200 whitespace-pre-wrap break-words font-mono max-h-72 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
                {merged.rawContent}
              </pre>
            ) : (
              <p className="p-3 rounded-xl bg-black/30 border border-white/8 text-[11px] text-zinc-500 italic">
                Konten SKILL.md lengkap tersedia saat backend Grove terhubung.
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
