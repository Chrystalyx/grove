import React, { useMemo, useState } from 'react'
import {
  Puzzle,
  Search,
  Download,
  ExternalLink,
  Loader2,
  Eye,
} from 'lucide-react'

export default function AISkillsCatalogTab({
  skills = [],
  agents = [],
  onInspectSkill,
  onInstallSkill,
  onInputFocusChange,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [installSlug, setInstallSlug] = useState('')
  const [installing, setInstalling] = useState(false)
  const [installFeedback, setInstallFeedback] = useState(null)

  const agentsBySkill = useMemo(() => {
    const map = new Map()
    for (const agent of agents) {
      const list = Array.isArray(agent.installedSkills) ? agent.installedSkills : []
      for (const sId of list) {
        if (!map.has(sId)) map.set(sId, [])
        map.get(sId).push(agent)
      }
    }
    return map
  }, [agents])

  const groupedSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = skills.filter((s) => {
      if (!q) return true
      return (
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.id || '').toLowerCase().includes(q) ||
        String(s.category || '').toLowerCase().includes(q) ||
        String(s.description || '').toLowerCase().includes(q)
      )
    })

    const groups = new Map()
    for (const s of filtered) {
      const cat = s.category || 'General'
      if (!groups.has(cat)) groups.set(cat, [])
      groups.get(cat).push(s)
    }
    return Array.from(groups.entries())
  }, [skills, searchQuery])

  const handleInstall = async (e) => {
    e.preventDefault()
    const slug = installSlug.trim()
    if (!slug || !onInstallSkill || installing) return
    setInstalling(true)
    setInstallFeedback(null)
    try {
      const installed = await onInstallSkill(slug)
      setInstallSlug('')
      setInstallFeedback({
        type: 'success',
        text: `Skill "${installed?.name || slug}" berhasil dipasang ke katalog!`,
      })
    } catch (err) {
      setInstallFeedback({
        type: 'error',
        text: err?.response?.data?.message || err?.message || 'Gagal menginstal skill dari skills.sh.',
      })
    } finally {
      setInstalling(false)
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-3 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
      {/* Quick Search */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => onInputFocusChange?.(true)}
          onBlur={() => onInputFocusChange?.(false)}
          placeholder="Cari skill terpasang (SEO, Finance, Social...)"
          className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-white/6 border border-white/10 text-[11px] text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400/60"
        />
      </div>

      {/* Direct Install from skills.sh */}
      {onInstallSkill && (
        <form
          onSubmit={handleInstall}
          className="p-2.5 rounded-xl bg-emerald-500/[0.06] border border-emerald-400/20 space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold text-emerald-200 flex items-center gap-1">
              <Download className="w-3 h-3" />
              Install Skill Baru dari skills.sh
            </span>
            <a
              href="https://www.skills.sh/"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-emerald-300/90 hover:text-emerald-200 inline-flex items-center gap-0.5"
            >
              <span>Jelajahi</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={installSlug}
              onChange={(e) => setInstallSlug(e.target.value)}
              onFocus={() => onInputFocusChange?.(true)}
              onBlur={() => onInputFocusChange?.(false)}
              placeholder="owner/repo@skill"
              className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-black/35 border border-white/10 text-[10.5px] font-mono text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              disabled={!installSlug.trim() || installing}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-[10.5px] font-semibold cursor-pointer shrink-0"
            >
              {installing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
              <span>{installing ? 'Pasang...' : 'Install'}</span>
            </button>
          </div>
          {installFeedback && (
            <p
              className={`text-[10px] leading-snug ${
                installFeedback.type === 'error' ? 'text-rose-300' : 'text-emerald-300'
              }`}
            >
              {installFeedback.text}
            </p>
          )}
        </form>
      )}

      {/* Grouped Skill List */}
      {groupedSkills.length === 0 ? (
        <div className="py-10 text-center text-zinc-500 text-xs">
          Tidak ada skill yang cocok dengan pencarian.
        </div>
      ) : (
        groupedSkills.map(([category, items]) => (
          <div key={category} className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400">
                {category}
              </span>
              <span className="text-[10px] text-zinc-500">{items.length}</span>
            </div>

            <div className="space-y-1.5">
              {items.map((skill) => {
                const usedBy = agentsBySkill.get(skill.id) || []
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => onInspectSkill?.(skill)}
                    className="w-full text-left p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/8 hover:border-emerald-400/30 transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Puzzle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="text-[11.5px] font-semibold text-white truncate">
                          {skill.name}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300/80 shrink-0">
                        <Eye className="w-3 h-3" />
                        <span>Detail</span>
                      </span>
                    </div>

                    <p className="text-[10.5px] text-zinc-400 line-clamp-2 leading-relaxed">
                      {skill.description}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-0.5 flex-wrap">
                      <div className="flex items-center gap-1 flex-wrap">
                        {usedBy.length > 0 ? (
                          usedBy.map((a) => (
                            <span
                              key={a.id}
                              className="px-1.5 py-0.5 rounded bg-violet-500/18 border border-violet-400/25 text-violet-200 text-[9.5px] font-medium"
                            >
                              {a.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-[9.5px] text-zinc-500 italic">Belum dipakai AI</span>
                        )}
                      </div>
                      <span className="text-[9.5px] font-mono text-zinc-500 truncate max-w-[160px]">
                        {skill.id}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
