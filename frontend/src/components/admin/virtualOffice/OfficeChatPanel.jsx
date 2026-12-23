import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Hash,
  Search,
  ChevronDown,
  ChevronRight,
  Send,
  X,
  Copy,
  Check,
  Bot,
  Users,
  Bold,
  Italic,
  Code,
  AtSign,
} from 'lucide-react'
import UserAvatar from '@/components/ui/userAvatar'
import { STATUS_META } from './officeMapConfig'

function formatMessageTime(ts) {
  if (!ts) return ''
  try {
    const d = new Date(ts)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

export default function OfficeChatPanel({
  selfId,
  selfUser,
  users = [],
  aiAgents = [],
  currentZone,
  chatScope = 'global',
  setChatScope,
  filteredMessages = [],
  chatInput = '',
  setChatInput,
  chatEndRef,
  onChatSubmit,
  onSendQuickHello,
  onSelectAiAgent,
  onClose,
  onInputFocusChange,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [channelsOpen, setChannelsOpen] = useState(true)
  const [dmsOpen, setDmsOpen] = useState(true)
  const [copiedId, setCopiedId] = useState(null)

  const zoneSlug = (currentZone?.name || 'room').toLowerCase().replace(/\s+/g, '-')
  const activeChannelName = chatScope === 'zone' ? zoneSlug : 'general'

  const selfStatusMeta = STATUS_META[selfUser?.status] || STATUS_META.available

  const visibleMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return filteredMessages
    return filteredMessages.filter((m) => {
      const text = String(m.content || '').toLowerCase()
      const sender = String(m.sender?.name || '').toLowerCase()
      return text.includes(q) || sender.includes(q)
    })
  }, [filteredMessages, searchQuery])

  const humanTeammates = useMemo(
    () => users.filter((u) => u.id !== selfId && u.actorType !== 'ai'),
    [users, selfId]
  )

  const handleCopy = async (id, text) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500)
    } catch {
      // ignore clipboard errors
    }
  }

  const insertFormat = (prefix, suffix = prefix) => {
    setChatInput(`${chatInput}${prefix}${suffix}`)
  }

  const insertMention = (username) => {
    const sep = chatInput && !chatInput.endsWith(' ') ? ' ' : ''
    setChatInput(`${chatInput}${sep}@${username} `)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      if (chatInput.trim()) {
        onChatSubmit?.(e)
      }
    }
  }

  return (
    <motion.div
      key="panel-chat-workspace"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="pointer-events-auto absolute inset-0 z-40 flex bg-[#16171d] text-zinc-100 overflow-hidden select-text"
    >
      {/* Left Sidebar: Channels & Direct Messages (Slack / TinyFloor Style) */}
      <aside className="hidden sm:flex w-64 lg:w-72 shrink-0 flex-col bg-[#121318] border-r border-white/[0.08] select-none">
        {/* Workspace Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-white/[0.06]">
          <span className="text-[15px] font-semibold tracking-tight text-white truncate">
            Grove Studio
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
            title="Kembali ke Floor"
            aria-label="Close chat workspace"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => onInputFocusChange?.(true)}
              onBlur={() => onInputFocusChange?.(false)}
              placeholder="Search messages…"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white/[0.05] border border-white/[0.08] text-zinc-100 placeholder:text-zinc-500 outline-hidden focus:border-white/25 focus:bg-white/[0.08] transition-colors select-text"
            />
          </div>
        </div>

        {/* Channels + Direct Messages List */}
        <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-4 [scrollbar-width:thin]">
          {/* Channels */}
          <div>
            <button
              type="button"
              onClick={() => setChannelsOpen((v) => !v)}
              className="w-full flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              {channelsOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>Channels</span>
            </button>

            {channelsOpen && (
              <div className="mt-1 space-y-0.5">
                <button
                  type="button"
                  onClick={() => setChatScope('global')}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] transition-colors cursor-pointer ${
                    chatScope === 'global'
                      ? 'bg-white/[0.1] text-white font-semibold'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Hash className="w-4 h-4 shrink-0 text-zinc-400" />
                    <span className="truncate">general</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setChatScope('zone')}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] transition-colors cursor-pointer ${
                    chatScope === 'zone'
                      ? 'bg-white/[0.1] text-white font-semibold'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Hash className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span className="truncate">{zoneSlug}</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                    Room
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Direct Messages (AI Team & Human Teammates) */}
          <div>
            <button
              type="button"
              onClick={() => setDmsOpen((v) => !v)}
              className="w-full flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              {dmsOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>Direct messages</span>
            </button>

            {dmsOpen && (
              <div className="mt-1 space-y-0.5">
                {aiAgents.map((agent) => (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => {
                      onSelectAiAgent?.(agent)
                      onClose?.()
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[13px] text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
                    title={`Buka chat langsung dengan ${agent.name}`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-violet-500/20 border border-violet-400/25 flex items-center justify-center shrink-0">
                        <Bot className="w-3.5 h-3.5 text-violet-300" />
                      </span>
                      <span className="truncate">{agent.name}</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-200 text-[9px] font-bold shrink-0">
                      AI
                    </span>
                  </button>
                ))}

                {humanTeammates.map((u) => {
                  const st = STATUS_META[u.status] || STATUS_META.available
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => insertMention(u.name?.split(' ')[0]?.toLowerCase() || 'team')}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[13px] text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
                    >
                      <div className="relative shrink-0">
                        <UserAvatar user={u} size="xs" />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-[#121318] ${st.dotClass}`}
                        />
                      </div>
                      <span className="truncate">{u.name}</span>
                    </button>
                  )
                })}

                {aiAgents.length === 0 && humanTeammates.length === 0 && (
                  <div className="mx-1 mt-1 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-zinc-500">
                    Just you so far.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Right Main Chat Stage */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#16171d]">
        {/* Top Channel Bar */}
        <header className="h-14 px-5 sm:px-6 shrink-0 border-b border-white/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Hash className="w-4 h-4 text-zinc-400 shrink-0" />
            <h2 className="text-[15px] font-semibold text-white truncate">
              {activeChannelName}
            </h2>
            <span className="hidden md:inline text-xs text-zinc-500 truncate">
              {chatScope === 'zone'
                ? `Room chat for ${currentZone?.name || 'current room'}`
                : 'Office-wide announcements, updates & AI team reports'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile Channel Switcher */}
            <div className="flex sm:hidden items-center gap-1 bg-white/[0.06] p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => setChatScope('global')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md ${
                  chatScope === 'global' ? 'bg-white text-zinc-950' : 'text-zinc-400'
                }`}
              >
                #general
              </button>
              <button
                type="button"
                onClick={() => setChatScope('zone')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md ${
                  chatScope === 'zone' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400'
                }`}
              >
                Room
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.08] text-xs text-zinc-300">
              <Users className="w-3.5 h-3.5 text-zinc-400" />
              <span>{users.length}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              title="Kembali ke Floor"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Message Thread (100% Selectable & Copyable) */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-5 select-text cursor-text [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
          {/* Channel Intro Header (matches reference screenshot) */}
          <div className="pb-4 border-b border-white/[0.07]">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.07] border border-white/[0.08] flex items-center justify-center mb-3">
              <Hash className="w-6 h-6 text-zinc-200" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Welcome to #{activeChannelName}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              {chatScope === 'zone'
                ? `This is the beginning of #${activeChannelName}. Teammates in ${currentZone?.name || 'this room'} can read it.`
                : 'This is the very beginning of #general. Everyone in the office and AI team can read it.'}
            </p>
            {visibleMessages.length === 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSendQuickHello?.()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer select-none"
                >
                  <span>👋</span>
                  <span>Say hello to everyone</span>
                </button>
              </div>
            )}
          </div>

          {/* Messages List */}
          <div className="space-y-4">
            {visibleMessages.map((msg) => {
              const isMine = msg.sender?.id === selfId
              const isAi =
                msg.sender?.actorType === 'ai' ||
                String(msg.sender?.id || '').startsWith('ai:')
              const timeStr = formatMessageTime(msg.createdAt || msg.timestamp)

              return (
                <div
                  key={msg.id}
                  className="group flex items-start gap-3.5 px-3 py-2 -mx-3 rounded-xl hover:bg-white/[0.03] transition-colors"
                >
                  <div className="shrink-0 mt-0.5">
                    {isAi ? (
                      <div className="w-9 h-9 rounded-xl bg-violet-500/20 border border-violet-400/30 flex items-center justify-center">
                        <Bot className="w-4.5 h-4.5 text-violet-300" />
                      </div>
                    ) : (
                      <UserAvatar user={msg.sender} size="sm" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13.5px] font-semibold text-white">
                          {isMine ? `${selfUser?.name || 'You'} (You)` : msg.sender?.name || 'Teammate'}
                        </span>
                        {isAi && (
                          <span className="px-1.5 py-0.5 rounded bg-violet-500/25 text-violet-200 border border-violet-400/30 text-[9.5px] font-bold">
                            AI
                          </span>
                        )}
                        {msg.scope === 'zone' && msg.zone && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-medium">
                            #{msg.zone}
                          </span>
                        )}
                        {timeStr && (
                          <span className="text-[11px] text-zinc-500">{timeStr}</span>
                        )}
                      </div>

                      {/* 1-Click Copy Button */}
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content)}
                        className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-[11px] text-zinc-300 hover:text-white transition-all cursor-pointer select-none shrink-0"
                        title="Salin pesan"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-300">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-1 text-[14px] leading-[1.6] text-zinc-200 whitespace-pre-wrap break-words select-text cursor-text max-w-[85ch]">
                      {String(msg.content || '')
                        .split(/(@\w+)/g)
                        .map((part, idx) =>
                          /^@\w+$/.test(part) ? (
                            <span
                              key={idx}
                              className="px-1 py-0.5 rounded bg-sky-500/15 text-sky-300 font-medium"
                            >
                              {part}
                            </span>
                          ) : (
                            part
                          )
                        )}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Bottom Rich Composer Box (matches reference screenshot) */}
        <form onSubmit={onChatSubmit} className="px-5 sm:px-6 pb-5 pt-2 shrink-0">
          <div className="rounded-2xl border border-white/[0.1] bg-[#1c1e26] focus-within:border-white/25 transition-colors overflow-hidden">
            {/* Formatting & Quick Mention Toolbar */}
            <div className="px-3 py-2 border-b border-white/[0.06] flex flex-wrap items-center gap-1 text-zinc-400 select-none">
              <button
                type="button"
                onClick={() => insertFormat('**')}
                className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-white cursor-pointer"
                title="Bold"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormat('_')}
                className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-white cursor-pointer"
                title="Italic"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormat('`')}
                className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-white cursor-pointer"
                title="Inline Code"
              >
                <Code className="w-3.5 h-3.5" />
              </button>

              {aiAgents.length > 0 && (
                <>
                  <span className="mx-1 h-4 w-px bg-white/10" />
                  <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 mr-1">
                    <AtSign className="w-3 h-3" />
                  </span>
                  {aiAgents.slice(0, 6).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => insertMention(a.username || a.name.toLowerCase())}
                      className="px-2 py-0.5 rounded-md bg-white/[0.05] hover:bg-violet-500/20 text-[11px] text-zinc-300 hover:text-violet-200 transition-colors cursor-pointer"
                    >
                      @{a.username || a.name.toLowerCase()}
                    </button>
                  ))}
                </>
              )}
            </div>

            {/* Textarea Input */}
            <textarea
              rows={2}
              maxLength={2000}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => onInputFocusChange?.(true)}
              onBlur={() => onInputFocusChange?.(false)}
              placeholder={`Message #${activeChannelName}`}
              className="w-full resize-none bg-transparent px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-hidden select-text"
            />

            {/* Bottom Action Bar */}
            <div className="px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] text-zinc-500 select-none">
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-white/[0.07] text-zinc-300 font-mono text-[10px]">
                  Enter
                </kbd>{' '}
                to send ·{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-white/[0.07] text-zinc-300 font-mono text-[10px]">
                  Shift + Enter
                </kbd>{' '}
                new line
              </span>

              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-35 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Kirim</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  )
}
