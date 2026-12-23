import React, { useCallback, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot,
  Plus,
  RefreshCw,
  Settings2,
  Crosshair,
  Send,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Power,
  Puzzle,
  Eye,
  Star,
} from 'lucide-react'
import {
  AVATAR_SHIRT_COLORS,
  AVATAR_ACCESSORIES,
  STATUS_META,
} from './officeMapConfig'
import AISkillInspectorModal from './AISkillInspectorModal'
import AISkillsCatalogTab from './AISkillsCatalogTab'

const DESK_OPTIONS = [
  'desk-c1', 'desk-c2', 'desk-c3', 'desk-c4', 'desk-c5', 'desk-c6',
  'desk-a1', 'desk-a2', 'desk-a3', 'desk-a4', 'desk-a5', 'desk-a6',
  'desk-b1', 'desk-b2', 'desk-b3', 'desk-b4', 'desk-b5', 'desk-b6',
]

const EMPTY_FORM = {
  name: '',
  roleTitle: '',
  department: 'Marketing',
  platformsText: '',
  routerModel: 'auto',
  autonomyMode: 'reactive',
  homeDeskId: 'desk-b5',
  systemPrompt: '',
  allowedTools: ['tasks.list'],
  installedSkills: [],
  appearance: {
    skinHex: 0xfde6d2,
    hairHex: 0x27272a,
    shirtHex: 0x8b5cf6,
    accessory: 'glasses',
  },
  isActive: true,
}

export default function AITeamPanel({
  agents = [],
  liveUsers = [],
  tools = [],
  skills = [],
  routerStatus = null,
  isLoading = false,
  onRefresh,
  onInstallSkill,
  onCreateAgent,
  onUpdateAgent,
  onDeleteAgent,
  onOpenAgentDrawer,
  onLocateAgent,
  onClose,
  onInputFocusChange,
}) {
  const [activeTab, setActiveTab] = useState('agents') // 'agents' | 'skills'
  const [editingAgent, setEditingAgent] = useState(null) // null | 'new' | agent object
  const [inspectedSkill, setInspectedSkill] = useState(null)
  const [skillFilter, setSkillFilter] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const skillsById = useMemo(
    () => new Map(skills.map((s) => [s.id, s])),
    [skills]
  )

  const openNewForm = () => {
    setForm({ ...EMPTY_FORM })
    setSkillFilter('')
    setEditingAgent('new')
  }

  const openEditForm = (agent) => {
    setForm({
      name: agent.name || '',
      roleTitle: agent.roleTitle || '',
      department: agent.department || 'General',
      platformsText: Array.isArray(agent.platforms) ? agent.platforms.join(', ') : '',
      routerModel: agent.routerModel || 'auto',
      autonomyMode: agent.autonomyMode || 'reactive',
      homeDeskId: agent.homeDeskId || '',
      systemPrompt: agent.systemPrompt || '',
      allowedTools: Array.isArray(agent.allowedTools) ? agent.allowedTools : [],
      installedSkills: Array.isArray(agent.installedSkills) ? agent.installedSkills : [],
      appearance: agent.appearance || EMPTY_FORM.appearance,
      isActive: agent.isActive !== false,
    })
    setSkillFilter('')
    setEditingAgent(agent)
  }

  const toggleTool = (toolId) => {
    setForm((prev) => ({
      ...prev,
      allowedTools: prev.allowedTools.includes(toolId)
        ? prev.allowedTools.filter((id) => id !== toolId)
        : [...prev.allowedTools, toolId],
    }))
  }

  const toggleSkill = (skillId) => {
    setForm((prev) => ({
      ...prev,
      installedSkills: prev.installedSkills.includes(skillId)
        ? prev.installedSkills.filter((id) => id !== skillId)
        : [...prev.installedSkills, skillId],
    }))
  }

  const isSkillRecommendedForForm = useCallback(
    (skill) => {
      const recs = Array.isArray(skill.recommendedRoles) ? skill.recommendedRoles : []
      if (recs.length === 0) return false
      const roleLower = `${form.roleTitle || ''} ${form.department || ''}`.toLowerCase()
      return recs.some((r) => roleLower.includes(String(r).toLowerCase()))
    },
    [form.roleTitle, form.department]
  )

  const filteredFormSkills = useMemo(() => {
    const q = skillFilter.trim().toLowerCase()
    const list = skills.filter((s) => {
      if (!q) return true
      return (
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.id || '').toLowerCase().includes(q) ||
        String(s.category || '').toLowerCase().includes(q)
      )
    })
    return list.sort((a, b) => {
      const aChecked = form.installedSkills.includes(a.id) ? 1 : 0
      const bChecked = form.installedSkills.includes(b.id) ? 1 : 0
      if (aChecked !== bChecked) return bChecked - aChecked
      const aRec = isSkillRecommendedForForm(a) ? 1 : 0
      const bRec = isSkillRecommendedForForm(b) ? 1 : 0
      if (aRec !== bRec) return bRec - aRec
      return String(a.name || '').localeCompare(String(b.name || ''))
    })
  }, [skills, skillFilter, form.installedSkills, isSkillRecommendedForForm])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.roleTitle.trim() || !form.systemPrompt.trim()) return
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        roleTitle: form.roleTitle.trim(),
        department: form.department.trim() || 'General',
        platforms: form.platformsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        routerModel: form.routerModel.trim() || 'auto',
        autonomyMode: form.autonomyMode,
        homeDeskId: form.homeDeskId || null,
        systemPrompt: form.systemPrompt.trim(),
        allowedTools: form.allowedTools,
        installedSkills: form.installedSkills,
        appearance: form.appearance,
        isActive: form.isActive,
      }
      if (editingAgent === 'new') {
        await onCreateAgent(payload)
      } else {
        await onUpdateAgent(editingAgent.id, payload)
      }
      setEditingAgent(null)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!editingAgent || editingAgent === 'new') return
    setSaving(true)
    try {
      await onDeleteAgent(editingAgent.id)
      setEditingAgent(null)
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div
      key="panel-ai-team"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="pointer-events-auto absolute inset-0 z-40 flex flex-col bg-[#141519] text-zinc-100 overflow-hidden"
    >
      <div className="flex-1 overflow-y-auto">
        <div className="w-full max-w-[1320px] mx-auto px-6 sm:px-8 py-6 sm:py-8 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {editingAgent && (
                <button
                  type="button"
                  onClick={() => setEditingAgent(null)}
                  className="p-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white cursor-pointer transition-colors"
                  aria-label="Back to AI team"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div>
                <h1 className="text-[26px] leading-[1.2] tracking-[-0.02em] font-semibold text-white">
                  {editingAgent === 'new'
                    ? 'Tambah Karyawan AI'
                    : editingAgent
                      ? `Pengaturan · ${editingAgent.name}`
                      : `AI Workforce (${agents.length})`}
                </h1>
                <p className="text-[14px] leading-[1.45] text-zinc-400 mt-1">
                  {editingAgent
                    ? 'Atur peran, platform, system prompt, model 9Router, tools, dan skills agen AI'
                    : 'Kelola karyawan AI, katalog skills, dan koneksi 9Router di Virtual Office Grove'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!editingAgent && (
                <>
                  <button
                    type="button"
                    onClick={openNewForm}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-[14px] font-semibold cursor-pointer transition-colors shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={onRefresh}
                    className="p-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white cursor-pointer transition-colors"
                    title="Refresh 9Router & AI Team"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white cursor-pointer transition-colors text-[14px]"
                title="Kembali ke Floor"
                aria-label="Close AI Team panel"
              >
                ✕
              </button>
            </div>
          </div>

          {/* 9Router Live Status Banner */}
          <div className="px-5 py-3.5 rounded-2xl border border-white/[0.07] bg-[#1a1b20] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {routerStatus?.online && routerStatus?.hasApiKey ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-[14px] leading-[1.4] font-semibold text-zinc-100 truncate">
                  {routerStatus?.online
                    ? routerStatus?.hasApiKey
                      ? '9Router Connected & Ready'
                      : '9Router Online · API Key Belum Diisi'
                    : '9Router Standby / Offline'}
                </p>
                <p className="text-[12px] leading-[1.35] text-zinc-400 truncate mt-0.5">
                  {routerStatus?.online
                    ? routerStatus?.hasApiKey
                      ? `${routerStatus.models?.length || 0} model tersedia · ${routerStatus.baseUrl}`
                      : `Set NINE_ROUTER_API_KEY di backend/.env (${routerStatus.models?.length || 0} model terdeteksi)`
                    : 'Jalankan `9router` di terminal untuk eksekusi live'}
                </p>
              </div>
            </div>
            {routerStatus?.telegram && (
              <span
                className={`px-3 py-1 rounded-full text-[12px] font-semibold shrink-0 border ${
                  routerStatus.telegram.active
                    ? 'bg-sky-500/15 text-sky-300 border-sky-400/30'
                    : 'bg-white/5 text-zinc-400 border-white/10'
                }`}
                title={
                  routerStatus.telegram.active
                    ? `Telegram Bot @${routerStatus.telegram.botUsername} aktif (${routerStatus.telegram.whitelistedCount} chat diizinkan)`
                    : 'Set TELEGRAM_BOT_TOKEN & TELEGRAM_ALLOWED_CHAT_IDS di backend/.env'
                }
              >
                {routerStatus.telegram.active
                  ? `TG @${routerStatus.telegram.botUsername}`
                  : 'TG Off'}
              </span>
            )}
          </div>

          {/* Tab Switcher: AI Employees vs Skills Catalog */}
          {!editingAgent && (
            <div className="inline-flex items-center gap-1 bg-[#1a1b20] p-1 rounded-xl border border-white/[0.07]">
              <button
                type="button"
                onClick={() => setActiveTab('agents')}
                className={`inline-flex items-center gap-2 py-2 px-4 rounded-lg text-[14px] font-semibold transition-colors cursor-pointer ${
                  activeTab === 'agents'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <Bot className="w-4 h-4" />
                <span>Karyawan AI ({agents.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('skills')}
                className={`inline-flex items-center gap-2 py-2 px-4 rounded-lg text-[14px] font-semibold transition-colors cursor-pointer ${
                  activeTab === 'skills'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <Puzzle className="w-4 h-4" />
                <span>Katalog Skills ({skills.length})</span>
              </button>
            </div>
          )}

          {/* Body: Either Roster List, Skills Catalog, OR Settings Form */}
          {!editingAgent && activeTab === 'skills' ? (
            <div className="rounded-2xl bg-[#1a1b20] border border-white/[0.07] overflow-hidden">
              <AISkillsCatalogTab
                skills={skills}
                agents={agents}
                onInspectSkill={(s) => setInspectedSkill(s)}
                onInstallSkill={onInstallSkill}
                onInputFocusChange={onInputFocusChange}
              />
            </div>
          ) : !editingAgent ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pb-8">
              {agents.map((agent) => {
                const liveActor = liveUsers.find((u) => u.aiAgentId === agent.id || u.id === `ai:${agent.id}`)
                const st = STATUS_META[liveActor?.status || 'available'] || STATUS_META.available
                const shirtColor = `#${(agent.appearance?.shirtHex ?? 0x8b5cf6).toString(16).padStart(6, '0')}`
                return (
                  <div
                    key={agent.id}
                    className={`p-5 rounded-2xl border transition-colors flex flex-col justify-between gap-4 ${
                      agent.isActive
                        ? 'bg-[#1a1b20] border-white/[0.08] hover:border-white/[0.15]'
                        : 'bg-[#1a1b20]/60 border-white/[0.04] opacity-60'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="relative w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/15"
                            style={{ backgroundColor: shirtColor }}
                          >
                            <Bot className="w-5 h-5 text-white" />
                            {agent.isActive && (
                              <span
                                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-[#1a1b20] ${st.dotClass}`}
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h2 className="text-[20px] leading-[1.3] tracking-[-0.015em] font-semibold text-white truncate">
                                {agent.name}
                              </h2>
                              <span className="text-[12px] text-zinc-400">@{agent.username}</span>
                            </div>
                            <p className="text-[14px] leading-[1.45] text-violet-300 font-medium truncate mt-0.5">
                              {agent.roleTitle}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onUpdateAgent(agent.id, { isActive: !agent.isActive })}
                          className={`p-2 rounded-xl transition-colors cursor-pointer ${
                            agent.isActive
                              ? 'text-emerald-400 bg-emerald-500/12 hover:bg-emerald-500/20'
                              : 'text-zinc-500 bg-white/5 hover:text-zinc-300'
                          }`}
                          title={agent.isActive ? 'Nonaktifkan AI dari peta' : 'Aktifkan AI ke peta'}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Platforms + Model pills */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {Array.isArray(agent.platforms) &&
                          agent.platforms.map((plat) => (
                            <span
                              key={plat}
                              className="px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-400/25 text-violet-200 text-[11px] font-medium"
                            >
                              {plat}
                            </span>
                          ))}
                        <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-300 text-[11px] font-mono">
                          9R: {agent.routerModel || 'auto'}
                        </span>
                        {agent.homeDeskId && (
                          <span className="px-2 py-0.5 rounded-full bg-white/[0.05] text-zinc-400 text-[11px]">
                            {agent.homeDeskId}
                          </span>
                        )}
                      </div>

                      {/* Installed skills.sh Skills Badges (clickable to inspect SKILL.md) */}
                      {(() => {
                        const agentSkillIds = Array.isArray(agent.installedSkills)
                          ? agent.installedSkills
                          : []
                        return (
                          <div className="mt-3.5 pt-3 border-t border-white/[0.07] space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                                <Puzzle className="w-3.5 h-3.5 text-emerald-400" />
                                Skills Terpasang ({agentSkillIds.length})
                              </span>
                              <button
                                type="button"
                                onClick={() => openEditForm(agent)}
                                className="text-[11px] text-emerald-300/90 hover:text-emerald-200 font-medium cursor-pointer"
                              >
                                Atur
                              </button>
                            </div>
                            {agentSkillIds.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {agentSkillIds.map((skillId) => {
                                  const meta = skillsById.get(skillId) || {
                                    id: skillId,
                                    name: skillId,
                                  }
                                  return (
                                    <button
                                      key={skillId}
                                      type="button"
                                      onClick={() => setInspectedSkill(meta)}
                                      title={`Klik untuk melihat detail & SKILL.md dari "${meta.name}"`}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/12 hover:bg-emerald-500/22 border border-emerald-400/25 text-emerald-200 text-[11px] font-medium transition-colors cursor-pointer"
                                    >
                                      <Puzzle className="w-3 h-3 text-emerald-400 shrink-0" />
                                      <span className="truncate max-w-[180px]">{meta.name}</span>
                                    </button>
                                  )
                                })}
                              </div>
                            ) : (
                              <p className="text-xs text-zinc-500 italic">
                                Belum ada skill terpasang.
                              </p>
                            )}
                          </div>
                        )
                      })()}
                    </div>

                    {/* Actions */}
                    <div className="pt-2 border-t border-white/[0.06] flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenAgentDrawer(agent)}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-violet-600/90 hover:bg-violet-500 text-white text-[14px] font-semibold cursor-pointer transition-colors"
                      >
                        <Send className="w-4 h-4" />
                        <span>Test / Assign Task</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onLocateAgent(agent)
                          onClose?.()
                        }}
                        className="p-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-zinc-200 cursor-pointer"
                        title="Fokus kamera ke karyawan AI ini di peta"
                      >
                        <Crosshair className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditForm(agent)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-zinc-200 text-[14px] font-medium cursor-pointer"
                        title="Setting peran, prompt & 9Router model"
                      >
                        <Settings2 className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="w-full rounded-2xl bg-[#1a1b20] border border-white/[0.08] p-6 sm:p-8 space-y-5 text-sm mb-10"
            >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">Nama AI</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                onFocus={() => onInputFocusChange?.(true)}
                onBlur={() => onInputFocusChange?.(false)}
                placeholder="Mis. Nadia"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141519] border border-white/10 text-sm text-white outline-none focus:border-violet-400"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">Departemen</span>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                onFocus={() => onInputFocusChange?.(true)}
                onBlur={() => onInputFocusChange?.(false)}
                placeholder="Marketing"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141519] border border-white/10 text-sm text-white outline-none focus:border-violet-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">Peran / Jabatan</span>
              <input
                type="text"
                required
                value={form.roleTitle}
                onChange={(e) => setForm((p) => ({ ...p, roleTitle: e.target.value }))}
                onFocus={() => onInputFocusChange?.(true)}
                onBlur={() => onInputFocusChange?.(false)}
                placeholder="Social Media Manager"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141519] border border-white/10 text-sm text-white outline-none focus:border-violet-400"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">Platform Fokus (pisahkan dengan koma)</span>
              <input
                type="text"
                value={form.platformsText}
                onChange={(e) => setForm((p) => ({ ...p, platformsText: e.target.value }))}
                onFocus={() => onInputFocusChange?.(true)}
                onBlur={() => onInputFocusChange?.(false)}
                placeholder="Instagram, Threads, TikTok"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141519] border border-white/10 text-sm text-white outline-none focus:border-violet-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-400" /> 9Router Model / Combo
              </span>
              <input
                type="text"
                list="nine-router-models"
                value={form.routerModel}
                onChange={(e) => setForm((p) => ({ ...p, routerModel: e.target.value }))}
                onFocus={() => onInputFocusChange?.(true)}
                onBlur={() => onInputFocusChange?.(false)}
                placeholder="auto"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141519] border border-white/10 text-white font-mono text-sm outline-none focus:border-violet-400"
              />
              <datalist id="nine-router-models">
                <option value="auto" />
                {(routerStatus?.models || []).map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">Meja Kerja (Desk)</span>
              <select
                value={form.homeDeskId}
                onChange={(e) => setForm((p) => ({ ...p, homeDeskId: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141519] border border-white/10 text-sm text-white outline-none focus:border-violet-400"
              >
                <option value="">Roaming (Tanpa Meja)</option>
                {DESK_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">Mode Otonomi</span>
              <select
                value={form.autonomyMode}
                onChange={(e) => setForm((p) => ({ ...p, autonomyMode: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141519] border border-white/10 text-sm text-white outline-none focus:border-violet-400"
              >
                <option value="reactive">Reactive (Balas saat @mention atau diberi tugas)</option>
                <option value="manual">Manual (Hanya saat diberi tugas di drawer)</option>
                <option value="scheduled">Scheduled (Siap untuk tugas berkala)</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">System Prompt & SOP Tugas</span>
            <textarea
              rows={6}
              required
              value={form.systemPrompt}
              onChange={(e) => setForm((p) => ({ ...p, systemPrompt: e.target.value }))}
              onFocus={() => onInputFocusChange?.(true)}
              onBlur={() => onInputFocusChange?.(false)}
              placeholder="Jelaskan tugas, gaya bahasa, dan batasan karyawan AI ini..."
              className="w-full px-4 py-3 rounded-xl bg-[#141519] border border-white/10 text-white text-[16px] leading-[1.62] outline-none focus:border-violet-400 resize-y"
            />
          </label>

          {/* Skills & Tools Side-by-Side on Desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Installed Agent Skills (skills.sh) Picker */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-200 font-semibold flex items-center gap-1.5">
                  <Puzzle className="w-4 h-4 text-emerald-400" />
                  Skills Terpasang · skills.sh ({form.installedSkills.length})
                </span>
                <input
                  type="text"
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  onFocus={() => onInputFocusChange?.(true)}
                  onBlur={() => onInputFocusChange?.(false)}
                  placeholder="Filter skill..."
                  className="w-36 px-2.5 py-1 rounded-lg bg-[#141519] border border-white/10 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
                />
              </div>

              <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto pr-1">
                {filteredFormSkills.map((skill) => {
                  const checked = form.installedSkills.includes(skill.id)
                  const recommended = isSkillRecommendedForForm(skill)
                  return (
                    <div
                      key={skill.id}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${
                        checked
                          ? 'bg-emerald-500/14 border-emerald-400/35 text-white'
                          : 'bg-[#141519] border-white/[0.08] text-zinc-300'
                      }`}
                    >
                      <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSkill(skill.id)}
                          className="accent-emerald-500 w-4 h-4 shrink-0"
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-medium">{skill.name}</span>
                            {recommended && (
                              <span
                                title="Direkomendasikan untuk role ini"
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold shrink-0"
                              >
                                <Star className="w-2.5 h-2.5" />
                                Cocok
                              </span>
                            )}
                          </span>
                          <span className="block text-xs text-zinc-500 truncate">
                            {skill.category} · {skill.id}
                          </span>
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setInspectedSkill(skill)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-300 hover:bg-white/8 cursor-pointer shrink-0"
                        title="Lihat isi SKILL.md"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  )
                })}
                {filteredFormSkills.length === 0 && (
                  <p className="text-xs text-zinc-500 italic py-4 text-center">
                    Tidak ada skill ditemukan.
                  </p>
                )}
              </div>
            </div>

            {/* Allowed Grove Tools */}
            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-zinc-200 block">
                Akses Tool Internal Grove ({form.allowedTools.length})
              </span>
              <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto pr-1">
                {tools.map((tool) => {
                  const checked = form.allowedTools.includes(tool.id)
                  return (
                    <label
                      key={tool.id}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border cursor-pointer ${
                        checked
                          ? 'bg-violet-500/15 border-violet-400/35 text-white'
                          : 'bg-[#141519] border-white/[0.08] text-zinc-300'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTool(tool.id)}
                          className="accent-violet-500 w-4 h-4 shrink-0"
                        />
                        <span className="truncate text-sm">{tool.name}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase shrink-0 ${
                          tool.access === 'write'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {tool.access === 'write' ? 'write · izin' : 'read'}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Pixel Avatar Appearance Quick Picker */}
          <div className="space-y-2 pt-2 border-t border-white/[0.07]">
            <span className="text-xs font-medium text-zinc-300 block">Warna Baju & Aksesoris Avatar</span>
            <div className="flex items-center gap-2 flex-wrap">
              {AVATAR_SHIRT_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      appearance: { ...p.appearance, shirtHex: c.hex },
                    }))
                  }
                  className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                    form.appearance?.shirtHex === c.hex
                      ? 'ring-2 ring-white scale-110'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.css }}
                  title={c.label}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {AVATAR_ACCESSORIES.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      appearance: { ...p.appearance, accessory: acc.id },
                    }))
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    form.appearance?.accessory === acc.id
                      ? 'bg-violet-600 text-white'
                      : 'bg-white/8 text-zinc-300 hover:text-white'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-3 border-t border-white/10">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? 'Menyimpan...' : editingAgent === 'new' ? 'Tambahkan ke Kantor' : 'Simpan Perubahan'}
            </button>
            {editingAgent !== 'new' && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="p-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                title="Hapus AI Employee"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      )}
        </div>
      </div>

      <AnimatePresence>
        {inspectedSkill && (
          <AISkillInspectorModal
            skill={inspectedSkill}
            agents={agents}
            onClose={() => setInspectedSkill(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
