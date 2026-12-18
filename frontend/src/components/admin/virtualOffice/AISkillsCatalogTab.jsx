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
    <div className="p-5 sm:p-6 space-y-5">
      {/* Quick Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => onInputFocusChange?.(true)}
          onBlur={() => onInputFocusChange?.(false)}
          placeholder="Cari skill terpasang (SEO, Finance, Social...)"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141519] border border-white/10 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400/60"
        />
      </div>

      {/* Direct Install from skills.sh */}
      {onInstallSkill && (
        <form
          onSubmit={handleInstall}
          className="p-4 rounded-2xl bg-emerald-500/[0.06] border border-emerald-400/20 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-emerald-200 flex items-center gap-1.5">
              <Download className="w-4 h-4" />
              Install Skill Baru dari skills.sh
            </span>
            <a
              href="https://www.skills.sh/"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1"
            >
              <span>Jelajahi</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={installSlug}
              onChange={(e) => setInstallSlug(e.target.value)}
              onFocus={() => onInputFocusChange?.(true)}
              onBlur={() => onInputFocusChange?.(false)}
              placeholder="owner/repo@skill"
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#141519] border border-white/10 text-sm font-mono text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              disabled={!installSlug.trim() || installing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-sm font-semibold cursor-pointer shrink-0"
            >
              {installing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{installing ? 'Pasang...' : 'Install'}</span>
            </button>
          </div>
          {installFeedback && (
            <p
              className={`text-xs leading-snug ${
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
        <div className="py-12 text-center text-zinc-400 text-sm">
          Tidak ada skill yang cocok dengan pencarian.
        </div>
      ) : (
        groupedSkills.map(([category, items]) => (
          <div key={category} className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-xs uppercase tracking-wider font-bold text-zinc-400">
                {category}
              </span>
              <span className="text-xs font-medium text-zinc-500">{items.length}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {items.map((skill) => {
                const usedBy = agentsBySkill.get(skill.id) || []
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => onInspectSkill?.(skill)}
                    className="w-full text-left p-4 rounded-2xl bg-[#141519] hover:bg-white/[0.05] border border-white/[0.08] hover:border-emerald-400/35 transition-colors cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Puzzle className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span className="text-[16px] leading-[1.35] font-semibold text-white truncate">
                            {skill.name}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-300 shrink-0">
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </span>
                      </div>

                      <p className="text-[14px] leading-[1.62] text-zinc-300 line-clamp-3">
                        {skill.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06] flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {usedBy.length > 0 ? (
                          usedBy.map((a) => (
                            <span
                              key={a.id}
                              className="px-2.5 py-0.5 rounded-full bg-violet-500/18 border border-violet-400/25 text-violet-200 text-xs font-medium"
                            >
                              {a.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-zinc-500 italic">Belum dipakai AI</span>
                        )}
                      </div>
                      <span className="text-xs font-mono text-zinc-500 truncate max-w-[180px]">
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
