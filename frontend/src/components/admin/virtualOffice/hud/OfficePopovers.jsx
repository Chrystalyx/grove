import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Crosshair,
  Hand,
  X,
  Armchair,
  BookmarkCheck,
} from 'lucide-react'
import UserAvatar from '@/components/ui/userAvatar'
import { ROLE_CONFIG } from '@/components/admin/users/userConstants'
import {
  STATUS_META,
  DESK_ITEM_OPTIONS,
  DESK_MONITOR_OPTIONS,
} from '../officeMapConfig'

export default function OfficePopovers({
  selfId,
  desks,
  selectedDesk,
  onClearSelectedDesk,
  onSitAtDesk,
  onClaimDesk,
  onDecorateDesk,
  selectedAvatar,
  liveSelectedUser,
  onClearSelectedAvatar,
  onPingUser,
  onSelectUserFromRoster,
}) {
  return (
    <>
      {/* Floating Desk Action Card (Claim / Sit / Decorate Desk) */}
      <AnimatePresence>
        {selectedDesk?.desk && (
          <motion.div
            key={selectedDesk.desk.deskId}
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ duration: 0.14 }}
            style={{
              left: Math.min(
                Math.max((selectedDesk.coords?.screenX || 200) - 136, 12),
                window.innerWidth - 380
              ),
              top: Math.min(
                Math.max((selectedDesk.coords?.screenY || 200) - 165, 16),
                window.innerHeight - 300
              ),
            }}
            className="pointer-events-auto absolute w-68 p-3.5 rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/12 text-zinc-100 shadow-2xl z-30 space-y-3"
          >
            {(() => {
              const desk = selectedDesk.desk
              const owner = desks[desk.deskId]
              const isMine = owner?.userId === selfId
              const isClaimedByOther = Boolean(owner && !isMine)
              const currentDecor = owner?.decor || { deskItem: 'none', monitor: 'default' }
              return (
                <>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-white">{desk.label || desk.deskId}</p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        {owner
                          ? isMine
                            ? 'Assigned to you'
                            : `Claimed by ${owner.name}`
                          : 'Available workstation'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onClearSelectedDesk}
                      className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                      aria-label="Close desk card"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSitAtDesk?.(desk)
                        onClearSelectedDesk?.()
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Armchair className="w-3.5 h-3.5" />
                      <span>Sit</span>
                    </button>

                    {!isClaimedByOther && (
                      <button
                        type="button"
                        onClick={() => {
                          onClaimDesk?.(isMine ? null : desk.deskId)
                          if (isMine) onClearSelectedDesk?.()
                        }}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          isMine
                            ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>{isMine ? 'Release' : 'Claim'}</span>
                      </button>
                    )}
                  </div>

                  {isMine && (
                    <div className="pt-2.5 border-t border-white/10 space-y-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                          Monitor Setup
                        </p>
                        <div className="grid grid-cols-3 gap-1">
                          {DESK_MONITOR_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onDecorateDesk?.(desk.deskId, {
                                  ...currentDecor,
                                  monitor: opt.id,
                                })
                              }
                              className={`py-1 px-1.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
                                currentDecor.monitor === opt.id
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white/8 text-zinc-300 hover:bg-white/14'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                          Desk Item
                        </p>
                        <div className="grid grid-cols-4 gap-1">
                          {DESK_ITEM_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onDecorateDesk?.(desk.deskId, {
                                  ...currentDecor,
                                  deskItem: opt.id,
                                })
                              }
                              className={`py-1 px-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
                                currentDecor.deskItem === opt.id
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white/8 text-zinc-300 hover:bg-white/14'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Profile Card when clicking an avatar on the floor */}
      <AnimatePresence>
        {liveSelectedUser && (
          <motion.div
            key={liveSelectedUser.id}
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            style={
              selectedAvatar?.coords
                ? {
                    left: Math.min(
                      Math.max(selectedAvatar.coords.screenX - 144, 12),
                      window.innerWidth - 396
                    ),
                    top: Math.min(
                      Math.max(selectedAvatar.coords.screenY - 190, 16),
                      window.innerHeight - 290
                    ),
                  }
                : { left: '50%', bottom: 82, transform: 'translateX(-50%)' }
            }
            className="pointer-events-auto absolute w-72 p-4 rounded-2xl bg-[#18191f]/95 backdrop-blur-xl border border-white/12 text-zinc-100 shadow-2xl z-30"
          >
            <button
              type="button"
              onClick={onClearSelectedAvatar}
              className="absolute top-3 right-3 p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Close profile card"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="relative">
                <UserAvatar user={liveSelectedUser} size="lg" />
                <span
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-[#18191f] ${
                    (STATUS_META[liveSelectedUser.status] || STATUS_META.available).dotClass
                  }`}
                />
              </div>
              <div className="min-w-0 pr-5">
                <h4 className="text-sm font-semibold text-white truncate">
                  {liveSelectedUser.name}
                </h4>
                <p className="text-xs text-zinc-400 truncate">
                  @{liveSelectedUser.username}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span
                className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${
                  ROLE_CONFIG[liveSelectedUser.role]?.badge ||
                  'bg-white/10 text-zinc-200 border-white/15'
                }`}
              >
                {liveSelectedUser.role}
              </span>
              <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-white/10 text-zinc-300">
                {liveSelectedUser.zone || 'Main Hall'}
              </span>
            </div>

            {liveSelectedUser.actorType === 'ai' &&
              Array.isArray(liveSelectedUser.installedSkills) &&
              liveSelectedUser.installedSkills.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {liveSelectedUser.installedSkills.map((skillId) => (
                    <span
                      key={skillId}
                      className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/25 text-emerald-200 text-[9.5px] font-medium"
                    >
                      🧩 {skillId}
                    </span>
                  ))}
                </div>
              )}

            {liveSelectedUser.statusNote && (
              <p className="mt-2.5 px-2.5 py-1.5 rounded-xl bg-white/8 text-xs text-zinc-200 italic">
                &ldquo;{liveSelectedUser.statusNote}&rdquo;
              </p>
            )}

            <div className="mt-3.5 flex items-center gap-2">
              {liveSelectedUser.id !== selfId && (
                <button
                  type="button"
                  onClick={() => onPingUser(liveSelectedUser.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>Wave / Ping</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectUserFromRoster(liveSelectedUser)}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/16 text-zinc-100 text-xs font-medium transition-colors cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Locate</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
