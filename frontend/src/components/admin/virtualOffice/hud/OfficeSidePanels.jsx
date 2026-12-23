import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users,
  Send,
  Sparkles,
  X,
  MapPin,
  PenTool,
  Video,
  PhoneOff,
} from 'lucide-react'
import UserAvatar from '@/components/ui/userAvatar'
import { OFFICE_ZONES, STATUS_META } from '../officeMapConfig'

export default function OfficeSidePanels({
  sidePanel,
  setSidePanel,
  selfId,
  users,
  currentZone,
  chatScope,
  setChatScope,
  filteredMessages,
  chatInput,
  setChatInput,
  chatEndRef,
  onChatSubmit,
  onInputFocusChange,
  activeMeeting,
  onJoinMeeting,
  onLeaveMeeting,
  meetingZones,
  customMeetingName,
  setCustomMeetingName,
  jitsiDomain,
  setJitsiDomain,
  buildJitsiRoomSlug,
  onStartCustomMeeting,
  onOpenWhiteboard,
  onSelectUserFromRoster,
  onTeleportZone,
}) {
  return (
    <AnimatePresence>
      {sidePanel === 'meetings' && (
        <motion.div
          key="panel-meetings"
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.16 }}
          className="pointer-events-auto absolute top-3 max-h-[calc(100%-5.5rem)] left-3 w-80 flex flex-col p-3.5 rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/10 text-zinc-100 shadow-2xl z-30"
        >
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold">Online Meetings (Jitsi)</span>
            </div>
            <button
              type="button"
              onClick={() => setSidePanel(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close meetings panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
            {activeMeeting && (
              <div className="p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-400/30 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    Sedang Aktif
                  </p>
                  <p className="text-xs font-semibold text-white truncate">
                    {activeMeeting.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onLeaveMeeting}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  <PhoneOff className="w-3 h-3" />
                  <span>Leave</span>
                </button>
              </div>
            )}

            {meetingZones.map((zone) => {
              const occupants = users.filter((u) => u.zone === zone.name)
              const isHere = currentZone?.id === zone.id
              const isThisMeetingActive = activeMeeting?.zoneId === zone.id
              return (
                <div
                  key={zone.id}
                  className="p-3 rounded-xl bg-white/6 border border-white/8 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{zone.name}</p>
                      <p className="text-[10px] text-zinc-400 truncate">{zone.description}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 shrink-0">
                      {occupants.length} in room
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onJoinMeeting?.({
                          zoneId: zone.id,
                          title: zone.name,
                          roomSlug: buildJitsiRoomSlug(zone.id),
                          domain: jitsiDomain,
                        })
                        setSidePanel(null)
                      }}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isThisMeetingActive
                          ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>{isThisMeetingActive ? 'In Call' : 'Join Video'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onTeleportZone(zone.id)
                        setSidePanel(null)
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-zinc-200 text-xs font-medium cursor-pointer transition-colors"
                    >
                      {isHere ? 'Here' : 'Walk'}
                    </button>
                  </div>
                </div>
              )
            })}

            <form
              onSubmit={onStartCustomMeeting}
              className="p-3 rounded-xl bg-white/[0.04] border border-white/8 space-y-2"
            >
              <p className="text-[11px] font-semibold text-zinc-200">Instant Video Meeting</p>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customMeetingName}
                  onChange={(e) => setCustomMeetingName(e.target.value)}
                  onFocus={() => onInputFocusChange?.(true)}
                  onBlur={() => onInputFocusChange?.(false)}
                  placeholder="Nama room (mis. Sprint Sync)"
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white/8 border border-white/10 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Start
                </button>
              </div>

              <label className="block space-y-1 pt-1">
                <span className="text-[10px] text-zinc-400">Jitsi Server</span>
                <select
                  value={jitsiDomain}
                  onChange={(e) => setJitsiDomain(e.target.value)}
                  className="w-full px-2 py-1 rounded-lg bg-[#23252d] border border-white/10 text-[11px] text-zinc-200 outline-none"
                >
                  <option value="meet.element.io">meet.element.io (Gratis · Iframe Ready)</option>
                  <option value="jitsi.riot.im">jitsi.riot.im (Gratis · Iframe Ready)</option>
                  <option value="meet.mayfirst.org">meet.mayfirst.org (Komunitas · Iframe Ready)</option>
                  <option value="meet.jit.si">meet.jit.si (Resmi · Login Moderator)</option>
                </select>
              </label>
            </form>

            <button
              type="button"
              onClick={() => {
                onOpenWhiteboard?.()
                setSidePanel(null)
              }}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Open Shared Whiteboard</span>
            </button>
          </div>
        </motion.div>
      )}

      {sidePanel === 'people' && (
        <motion.div
          key="panel-people"
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.16 }}
          className="pointer-events-auto absolute top-3 max-h-[calc(100%-5.5rem)] left-3 w-76 flex flex-col p-3.5 rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/10 text-zinc-100 shadow-2xl z-30"
        >
          <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold">People Online ({users.length})</span>
            </div>
            <button
              type="button"
              onClick={() => setSidePanel(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close people panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-0.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
            {users.map((peer) => {
              const st = STATUS_META[peer.status] || STATUS_META.available
              const isSelf = peer.id === selfId
              return (
                <button
                  key={peer.id}
                  type="button"
                  onClick={() => {
                    onSelectUserFromRoster(peer)
                    setSidePanel(null)
                  }}
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/8 transition-colors text-left cursor-pointer"
                >
                  <div className="relative shrink-0">
                    <UserAvatar user={peer} size="sm" />
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#18191f] ${st.dotClass}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white truncate">
                      {peer.name} {isSelf && <span className="text-emerald-400">(You)</span>}
                    </p>
                    <p className="text-[10px] text-zinc-400 truncate">
                      {peer.zone || 'Main Hall'} · {peer.role}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </motion.div>
      )}

      {sidePanel === 'office' && (
        <motion.div
          key="panel-office"
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.16 }}
          className="pointer-events-auto absolute top-3 max-h-[calc(100%-5.5rem)] left-3 w-80 flex flex-col p-3.5 rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/10 text-zinc-100 shadow-2xl z-30"
        >
          <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold">Grove Office Spaces</span>
            </div>
            <button
              type="button"
              onClick={() => setSidePanel(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close office spaces panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-0.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
            {OFFICE_ZONES.map((zone) => {
              const countInZone = users.filter((u) => u.zone === zone.name).length
              const isCurrent = currentZone?.id === zone.id
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    onTeleportZone(zone.id)
                    setSidePanel(null)
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'hover:bg-white/8 text-zinc-200'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-semibold truncate">{zone.name}</p>
                    <p className="text-[10px] text-zinc-400 truncate">{zone.description}</p>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-white/10 text-zinc-200 shrink-0">
                    {countInZone}
                  </span>
                </button>
              )
            })}
          </div>
        </motion.div>
      )}

      {sidePanel === 'help' && (
        <motion.div
          key="panel-help"
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.15 }}
          className="pointer-events-auto absolute bottom-3 left-3 w-68 p-3.5 rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/10 text-zinc-100 shadow-2xl z-30 space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Floor Controls</span>
            <button
              type="button"
              onClick={() => setSidePanel(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close help"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-1.5 text-[11px] text-zinc-300">
            <p><span className="font-semibold text-emerald-400">WASD / Arrows:</span> Walk around</p>
            <p><span className="font-semibold text-emerald-400">E (near chair):</span> Sit / Stand up</p>
            <p><span className="font-semibold text-emerald-400">Click Floor / Chair:</span> Auto-walk &amp; sit</p>
            <p><span className="font-semibold text-emerald-400">Drag Floor:</span> Pan camera</p>
            <p><span className="font-semibold text-emerald-400">Click Desk:</span> Sit, Claim &amp; Decorate</p>
            <p><span className="font-semibold text-emerald-400">Click Whiteboard:</span> Live drawing board</p>
            <p><span className="font-semibold text-emerald-400">Click Avatar:</span> Profile &amp; Wave ping</p>
            <p><span className="font-semibold text-emerald-400">Mouse Wheel:</span> Zoom in / out</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
