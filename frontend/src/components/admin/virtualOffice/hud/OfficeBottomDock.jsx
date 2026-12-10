import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2,
  Crosshair,
  ZoomIn,
  ZoomOut,
  Smile,
  Radio,
  Palette,
  Laptop,
  ChevronRight,
  Headphones,
} from 'lucide-react'
import UserAvatar from '@/components/ui/userAvatar'
import { STATUS_META, QUICK_EMOTE_OPTIONS } from '../officeMapConfig'

export default function OfficeBottomDock({
  selfUser,
  selfStatusMeta,
  currentZone,
  connectionStatus,
  connectionDot,
  myClaimedDesk,
  nearbyUserIds,
  notchPopover,
  setNotchPopover,
  toggleNotchPopover,
  sidePanel,
  toggleSidePanel,
  statusNoteInput,
  setStatusNoteInput,
  onStatusNoteSubmit,
  onChangeStatus,
  onSendEmote,
  zoomLevel,
  onZoomChange,
  onRecenter,
  onGoToMyDesk,
  onInputFocusChange,
  musicPlayer,
}) {
  return (
    <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center max-w-[calc(100%-1.5rem)]">
      {/* Proximity Pill */}
      <AnimatePresence>
        {nearbyUserIds.length > 0 && !notchPopover && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="mb-2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18191f]/90 border border-white/10 text-white text-[11px] font-medium shadow-lg backdrop-blur-md"
          >
            <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
            <span>
              {nearbyUserIds.length} teammate{nearbyUserIds.length > 1 ? 's' : ''} nearby
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upward Notch Popovers */}
      <AnimatePresence>
        {notchPopover === 'status' && (
          <motion.div
            key="pop-status"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-auto mb-2.5 w-72 p-3 rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/12 text-zinc-100 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <UserAvatar user={selfUser} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {selfUser?.name || 'You'}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate">
                    {selfStatusMeta.label} · {currentZone?.name || 'Main Hall'}
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-medium text-zinc-400 shrink-0">
                <span className={`w-2 h-2 rounded-full ${connectionDot}`} />
                {connectionStatus === 'connected' ? 'Live' : connectionStatus}
              </span>
            </div>

            <div className="space-y-1">
              {Object.values(STATUS_META).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChangeStatus(item.id, statusNoteInput.trim())
                    setNotchPopover(null)
                  }}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    selfUser?.status === item.id
                      ? 'bg-white text-zinc-900 font-semibold'
                      : 'text-zinc-200 hover:bg-white/10'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${item.dotClass}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
            <form
              onSubmit={onStatusNoteSubmit}
              className="mt-2.5 pt-2 border-t border-white/10"
            >
              <input
                type="text"
                maxLength={80}
                value={statusNoteInput}
                onChange={(e) => setStatusNoteInput(e.target.value)}
                onFocus={() => onInputFocusChange?.(true)}
                onBlur={() => onInputFocusChange?.(false)}
                placeholder="Status note (Enter to save)..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white/8 border border-white/10 text-white placeholder:text-zinc-400 outline-hidden focus:ring-2 focus:ring-emerald-500/40"
              />
            </form>

            <div className="mt-2.5 pt-2 border-t border-white/10 space-y-1">
              {myClaimedDesk && (
                <button
                  type="button"
                  onClick={() => {
                    onGoToMyDesk?.(myClaimedDesk.deskId)
                    setNotchPopover(null)
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium text-emerald-300 hover:bg-white/8 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Laptop className="w-3.5 h-3.5" />
                    <span>Go to my desk</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setNotchPopover(null)
                  toggleSidePanel('customize')
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium text-zinc-200 hover:bg-white/8 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Palette className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Customize avatar</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
              </button>
            </div>
          </motion.div>
        )}

        {notchPopover === 'emotes' && (
          <motion.div
            key="pop-emotes"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-auto mb-2.5 w-[276px] p-2.5 rounded-2xl bg-[#181920]/96 backdrop-blur-xl border border-white/14 shadow-[0_14px_38px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center justify-between px-1 pb-2 mb-1.5 border-b border-white/8">
              <span className="text-[11px] font-semibold tracking-tight text-zinc-200">
                Quick Reactions
              </span>
              <span className="text-[10px] text-zinc-400">
                Tap to react
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {QUICK_EMOTE_OPTIONS.map(({ emoji, label }) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    onSendEmote(emoji)
                    setNotchPopover(null)
                  }}
                  title={label}
                  aria-label={`React with ${label}`}
                  className="group flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl bg-white/[0.03] hover:bg-emerald-500/16 border border-transparent hover:border-emerald-400/30 transition-all active:scale-92 cursor-pointer"
                >
                  <span className="text-[22px] leading-none transition-transform duration-150 group-hover:scale-115 group-hover:-translate-y-0.5">
                    {emoji}
                  </span>
                  <span className="text-[10px] font-medium text-zinc-400 group-hover:text-emerald-200 leading-tight">
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {notchPopover === 'view' && (
          <motion.div
            key="pop-view"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-auto mb-2.5 flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/12 text-zinc-100 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => onZoomChange(zoomLevel - 0.15)}
              className="p-1.5 rounded-xl text-zinc-300 hover:bg-white/10 cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-1.5 text-xs font-semibold text-white tabular-nums">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={() => onZoomChange(zoomLevel + 0.15)}
              className="p-1.5 rounded-xl text-zinc-300 hover:bg-white/10 cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-white/15 mx-0.5" />
            <button
              type="button"
              onClick={() => {
                onRecenter()
                setNotchPopover(null)
              }}
              className="flex items-center gap-1 px-2 py-1 rounded-xl text-xs font-medium text-zinc-200 hover:bg-white/10 cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Center</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Floating Dock Pill */}
      <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-2 rounded-[18px] bg-[#16171d]/94 backdrop-blur-md border border-white/[0.12] text-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.42)]">
        <button
          type="button"
          onClick={() => toggleNotchPopover('status')}
          className={`relative flex size-11 items-center justify-center rounded-[12px] transition-colors cursor-pointer ${
            notchPopover === 'status' ? 'ring-2 ring-emerald-400' : 'hover:bg-white/[0.06]'
          }`}
          title="Presence & Status"
        >
          <UserAvatar user={selfUser} size="md" />
          <span
            className={`absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full ring-2 ring-[#16171d] ${selfStatusMeta.dotClass}`}
          />
        </button>

        <div className="w-px h-6 bg-white/10 mx-0.5" />

        <button
          type="button"
          onClick={() => toggleNotchPopover('emotes')}
          className={`flex size-11 items-center justify-center rounded-[12px] transition-colors cursor-pointer ${
            notchPopover === 'emotes'
              ? 'bg-white/15 text-emerald-400'
              : 'text-zinc-300 hover:text-white hover:bg-white/[0.08]'
          }`}
          title="Send quick emote"
        >
          <Smile className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => toggleNotchPopover('view')}
          className={`flex size-11 items-center justify-center rounded-[12px] transition-colors cursor-pointer ${
            notchPopover === 'view'
              ? 'bg-white/15 text-white'
              : 'text-zinc-300 hover:text-white hover:bg-white/[0.08]'
          }`}
          title="Zoom & Center Camera"
        >
          <Crosshair className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => toggleSidePanel('music')}
          className={`relative flex size-11 items-center justify-center rounded-[12px] transition-colors cursor-pointer ${
            sidePanel === 'music' || musicPlayer.isAnyAudioActive
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'text-zinc-300 hover:text-white hover:bg-white/[0.08]'
          }`}
          title={
            musicPlayer.isPlaying
              ? `Playing: ${musicPlayer.currentStation?.name}`
              : 'Focus Radio & Relaxing Music'
          }
          aria-label="Open focus music player"
        >
          <Headphones className="w-5 h-5" />
          {musicPlayer.isAnyAudioActive && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>

        {myClaimedDesk && (
          <button
            type="button"
            onClick={() => onGoToMyDesk?.(myClaimedDesk.deskId)}
            className="flex size-11 items-center justify-center rounded-[12px] text-emerald-400 hover:text-emerald-300 hover:bg-white/[0.08] transition-colors cursor-pointer"
            title="Walk to my desk"
            aria-label="Go to my desk"
          >
            <Laptop className="w-5 h-5" />
          </button>
        )}

        <div className="w-px h-6 bg-white/10 mx-0.5" />

        <button
          type="button"
          onClick={() => toggleSidePanel('office')}
          className={`flex h-11 items-center gap-2 px-3.5 rounded-[12px] text-sm font-medium transition-colors cursor-pointer ${
            sidePanel === 'office'
              ? 'bg-white/15 text-white'
              : 'text-zinc-200 hover:text-white hover:bg-white/[0.08]'
          }`}
        >
          <Building2 className="w-[18px] h-[18px] text-zinc-400 shrink-0" />
          <span className="max-w-44 truncate">
            {currentZone?.name && currentZone.name !== 'Main Hall'
              ? currentZone.name
              : 'Main Hall'}
          </span>
        </button>
      </div>
    </div>
  )
}
