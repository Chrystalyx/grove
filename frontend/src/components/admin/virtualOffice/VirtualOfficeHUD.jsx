import React, { useState, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Map as MapIcon,
  MessageCircle,
  Monitor,
  Users,
  LogOut,
  HelpCircle,
  Sun,
  Moon,
  Palette,
  Bot,
  Headphones,
  Calendar,
  Clapperboard,
  Hammer,
} from 'lucide-react'
import groveLogo from '@/assets/Logo_Grove-Tab.png'
import UserAvatar from '@/components/ui/userAvatar'
import SharedWhiteboardModal from './SharedWhiteboardModal'
import AvatarCustomizerPanel from './AvatarCustomizerPanel'
import LayoutEditorToolbar from './LayoutEditorToolbar'
import AITeamPanel from './AITeamPanel'
import AIAgentDrawer from './AIAgentDrawer'
import JitsiMeetingStage from './JitsiMeetingStage'
import OfficeMusicPanel from './OfficeMusicPanel'
import OfficeCalendarPanel from './OfficeCalendarPanel'
import OfficeContentPanel from './OfficeContentPanel'
import OfficeChatPanel from './OfficeChatPanel'
import OfficeSidePanels from './hud/OfficeSidePanels'
import OfficePopovers from './hud/OfficePopovers'
import OfficeBottomDock from './hud/OfficeBottomDock'
import useOfficeMusicPlayer from '@/hooks/useOfficeMusicPlayer'
import {
  OFFICE_ZONES,
  STATUS_META,
} from './officeMapConfig'

const MEETING_ZONE_IDS = new Set([])

export default function VirtualOfficeHUD({
  connectionStatus,
  connectionError,
  selfId,
  users = [],
  messages = [],
  desks = {},
  whiteboardStrokes = [],
  activeEmotes = {},
  currentZone = OFFICE_ZONES[0],
  nearbyUserIds = [],
  proximityContainerRef,
  worldLabelsContainerRef,
  selectedAvatar,
  selectedDesk,
  isWhiteboardOpen = false,
  zoomLevel = 1.12,
  isMapDark = false,
  seatPromptMode = null,
  onTriggerSeatToggle,
  onToggleMapTheme,
  onClearSelectedAvatar,
  onClearSelectedDesk,
  onSelectUserFromRoster,
  onTeleportZone,
  onChangeStatus,
  onCustomizeAvatar,
  onClaimDesk,
  onDecorateDesk,
  onSitAtDesk,
  onGoToMyDesk,
  onOpenWhiteboard,
  onCloseWhiteboard,
  onAddWhiteboardStroke,
  onClearWhiteboard,
  onSendChat,
  onSendEmote,
  onPingUser,
  onRecenter,
  onZoomChange,
  onExitOffice,
  onInputFocusChange,
  aiAgents = [],
  aiTools = [],
  aiSkills = [],
  routerStatus = null,
  isAiLoading = false,
  selectedAiAgent = null,
  selectedAiTasks = [],
  onRefreshAiTeam,
  onInstallAiSkill,
  onCreateAiAgent,
  onUpdateAiAgent,
  onDeleteAiAgent,
  onSelectAiAgent,
  onCloseAiDrawer,
  onAssignAiTask,
  onApproveAiTask,
  onRejectAiTask,
  onLocateAiAgent,
  activeMeeting = null,
  onJoinMeeting,
  onLeaveMeeting,
  contentItems = [],
  isContentLoading = false,
  contentSyncTick = 0,
  onRefreshContent,
  isLayoutEditMode = false,
  layoutEditTool = 'select',
  layoutPlacePresetId = 'plant',
  layoutWallPresetId = 'wall_v',
  layoutPatioPresetId = 'patio_paint',
  selectedLayoutTarget = null,
  onToggleLayoutEditMode,
  onChangeLayoutEditTool,
  onSelectLayoutPlacePreset,
  onSelectLayoutWallPreset,
  onSelectLayoutPatioPreset,
  onChangeZoneFloor,
  onChangeRugColor,
  onNudgeLayoutItem,
  onResizeLayoutWall,
  onToggleLayoutWallExterior,
  onDeleteLayoutItem,
  onResetLayoutDefault,
  children,
}) {
  // Left rail docked side panel: null | 'chat' | 'meetings' | 'people' | 'ai-team' | 'content' | 'music' | 'calendar' | 'office' | 'help' | 'customize'
  const [sidePanel, setSidePanel] = useState(null)
  const [calendarFocusDate, setCalendarFocusDate] = useState(null)
  const pendingContentCount = useMemo(
    () => contentItems.filter((it) => it.status === 'pending_approval').length,
    [contentItems]
  )
  const musicPlayer = useOfficeMusicPlayer({ autoPause: Boolean(activeMeeting) })
  // Bottom notch upward popover: null | 'status' | 'emotes' | 'view'
  const [notchPopover, setNotchPopover] = useState(null)
  const [chatScope, setChatScope] = useState('global') // 'global' | 'zone'
  const [chatInput, setChatInput] = useState('')
  const [statusNoteInput, setStatusNoteInput] = useState('')
  const [lastReadCount, setLastReadCount] = useState(0)
  const [customMeetingName, setCustomMeetingName] = useState('')
  const [jitsiDomain, setJitsiDomain] = useState(
    () => import.meta.env.VITE_JITSI_DOMAIN || 'meet.element.io'
  )

  const chatEndRef = useRef(null)

  const selfUser = useMemo(
    () => users.find((u) => u.id === selfId) || null,
    [users, selfId]
  )

  const myClaimedDesk = useMemo(
    () => Object.values(desks).find((d) => d.userId === selfId) || null,
    [desks, selfId]
  )

  const nearbyPeers = useMemo(
    () => users.filter((u) => nearbyUserIds.includes(u.id)),
    [users, nearbyUserIds]
  )

  const liveSelectedUser = useMemo(() => {
    if (!selectedAvatar?.user) return null
    return users.find((u) => u.id === selectedAvatar.user.id) || selectedAvatar.user
  }, [selectedAvatar, users])

  const filteredMessages = useMemo(() => {
    if (chatScope === 'zone') {
      return messages.filter((m) => m.scope === 'zone' && m.zone === currentZone?.name)
    }
    return messages
  }, [messages, chatScope, currentZone?.name])

  const isChatOpen = sidePanel === 'chat'
  const unreadCount = isChatOpen ? 0 : Math.max(0, messages.length - lastReadCount)

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [isChatOpen, filteredMessages.length])

  const selfStatusMeta = STATUS_META[selfUser?.status] || STATUS_META.available

  const toggleSidePanel = (panelName) => {
    if (panelName === 'chat') {
      setLastReadCount(messages.length)
    }
    setNotchPopover(null)
    setSidePanel((prev) => (prev === panelName ? null : panelName))
  }

  const toggleNotchPopover = (popoverName) => {
    if (popoverName === 'status') {
      setStatusNoteInput(selfUser?.statusNote || '')
    }
    setNotchPopover((prev) => (prev === popoverName ? null : popoverName))
  }

  const handleChatSubmit = (e) => {
    e.preventDefault()
    const trimmed = chatInput.trim()
    if (!trimmed) return
    onSendChat(trimmed, chatScope)
    setChatInput('')
  }

  const handleStatusNoteSubmit = (e) => {
    e.preventDefault()
    onChangeStatus(selfUser?.status || 'available', statusNoteInput.trim())
    setNotchPopover(null)
  }

  const connectionDot = {
    connected: 'bg-emerald-400',
    connecting: 'bg-amber-400 animate-pulse',
    disconnected: 'bg-amber-500',
    error: 'bg-rose-500',
  }[connectionStatus] || 'bg-zinc-400'

  const meetingZones = useMemo(
    () => OFFICE_ZONES.filter((z) => MEETING_ZONE_IDS.has(z.id)),
    []
  )

  const liveMeetingUsersCount = useMemo(
    () => users.filter((u) => u.status === 'meeting').length,
    [users]
  )

  const buildJitsiRoomSlug = (raw) => {
    const clean = String(raw || 'room')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 42)
    return `GroveVirtualOffice-${clean || 'general'}`
  }

  const handleStartCustomMeeting = (e) => {
    e.preventDefault()
    const title = customMeetingName.trim() || 'Quick Team Sync'
    onJoinMeeting?.({
      zoneId: null,
      title,
      roomSlug: buildJitsiRoomSlug(title),
      domain: jitsiDomain,
    })
    setCustomMeetingName('')
    setSidePanel(null)
  }

  return (
    <div className="vo-dark-shell fixed inset-0 z-[100] flex flex-col md:flex-row bg-[#111216] text-zinc-100 overflow-hidden select-none">
      {/* 1. Left Vertical Icon Rail (Matches TinyFloor AppShell) */}
      <aside className="pointer-events-auto relative z-40 hidden md:flex w-[84px] shrink-0 flex-col items-center justify-between py-2.5 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* Top Brand + Primary Nav */}
        <div className="flex flex-col items-center w-full">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => {
              setSidePanel(null)
              onRecenter()
            }}
            className="size-10 rounded-[12px] bg-white flex items-center justify-center shadow-lg hover:scale-105 transition-all cursor-pointer mb-2 overflow-hidden"
            title="Grove Virtual Office"
          >
            <img src={groveLogo} alt="Grove" className="w-8 h-8 object-contain" />
          </button>

          <span aria-hidden className="mb-2 h-px w-10 bg-white/10" />

          <div className="flex w-full flex-col items-center gap-1.5">
            {/* Floor */}
            <button
              type="button"
              onClick={() => toggleSidePanel('office')}
              className="group relative flex w-full flex-col items-center gap-1 outline-none cursor-pointer"
            >
              {sidePanel === 'office' && (
                <motion.span
                  layoutId="vo-rail-active"
                  className="absolute left-0 top-2 h-7 w-[3px] rounded-r-full bg-white"
                />
              )}
              <span
                className={`relative flex size-11 items-center justify-center rounded-[13px] transition-colors group-active:scale-95 ${
                  sidePanel === 'office'
                    ? 'bg-white/12 text-white shadow-[0_1px_2px_rgba(0,0,0,0.22),0_0_0_1px_rgba(255,255,255,0.08)]'
                    : 'text-zinc-400 group-hover:bg-white/[0.06] group-hover:text-zinc-100'
                }`}
              >
                <MapIcon className="w-[22px] h-[22px]" />
              </span>
              <span
                className={`max-w-full truncate px-1 text-xs leading-none tracking-tight ${
                  sidePanel === 'office' ? 'font-semibold text-white' : 'font-medium text-zinc-400 group-hover:text-zinc-100'
                }`}
              >
                Floor
              </span>
            </button>

            {/* Chat */}
            <button
              type="button"
              onClick={() => toggleSidePanel('chat')}
              className="group relative flex w-full flex-col items-center gap-1 outline-none cursor-pointer"
            >
              {sidePanel === 'chat' && (
                <motion.span
                  layoutId="vo-rail-active"
                  className="absolute left-0 top-2 h-7 w-[3px] rounded-r-full bg-white"
                />
              )}
              <span
                className={`relative flex size-11 items-center justify-center rounded-[13px] transition-colors group-active:scale-95 ${
                  sidePanel === 'chat'
                    ? 'bg-white/12 text-white shadow-[0_1px_2px_rgba(0,0,0,0.22),0_0_0_1px_rgba(255,255,255,0.08)]'
                    : 'text-zinc-400 group-hover:bg-white/[0.06] group-hover:text-zinc-100'
                }`}
              >
                <MessageCircle className="w-[22px] h-[22px]" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-semibold ring-2 ring-[#111216]">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </span>
              <span
                className={`max-w-full truncate px-1 text-xs leading-none tracking-tight ${
                  sidePanel === 'chat' ? 'font-semibold text-white' : 'font-medium text-zinc-400 group-hover:text-zinc-100'
                }`}
              >
                Chat
              </span>
            </button>

            {/* Meetings */}
            <button
              type="button"
              onClick={() => toggleSidePanel('meetings')}
              className="group relative flex w-full flex-col items-center gap-1 outline-none cursor-pointer"
            >
              {sidePanel === 'meetings' && (
                <motion.span
                  layoutId="vo-rail-active"
                  className="absolute left-0 top-2 h-7 w-[3px] rounded-r-full bg-white"
                />
              )}
              <span
                className={`relative flex size-11 items-center justify-center rounded-[13px] transition-colors group-active:scale-95 ${
                  sidePanel === 'meetings' || activeMeeting
                    ? 'bg-emerald-500/20 text-emerald-200 shadow-[0_1px_2px_rgba(0,0,0,0.22),0_0_0_1px_rgba(52,211,153,0.3)]'
                    : 'text-zinc-400 group-hover:bg-white/[0.06] group-hover:text-zinc-100'
                }`}
              >
                <Monitor className="w-[22px] h-[22px]" />
                {(activeMeeting || liveMeetingUsersCount > 0) && (
                  <span className="absolute -right-1 -top-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-emerald-500 text-white text-[10px] font-semibold ring-2 ring-[#111216]">
                    {Math.max(liveMeetingUsersCount, activeMeeting ? 1 : 0)}
                  </span>
                )}
              </span>
              <span
                className={`max-w-full truncate px-1 text-xs leading-none tracking-tight ${
                  sidePanel === 'meetings' ? 'font-semibold text-white' : 'font-medium text-zinc-400 group-hover:text-zinc-100'
                }`}
              >
                Meetings
              </span>
            </button>

            {/* AI Team */}
            <button
              type="button"
              onClick={() => toggleSidePanel('ai-team')}
              className="group relative flex w-full flex-col items-center gap-1 outline-none cursor-pointer"
            >
              {sidePanel === 'ai-team' && (
                <motion.span
                  layoutId="vo-rail-active"
                  className="absolute left-0 top-2 h-7 w-[3px] rounded-r-full bg-white"
                />
              )}
              <span
                className={`relative flex size-11 items-center justify-center rounded-[13px] transition-colors group-active:scale-95 ${
                  sidePanel === 'ai-team'
                    ? 'bg-violet-500/25 text-violet-200 shadow-[0_1px_2px_rgba(0,0,0,0.22),0_0_0_1px_rgba(167,139,250,0.3)]'
                    : 'text-zinc-400 group-hover:bg-white/[0.06] group-hover:text-zinc-100'
                }`}
              >
                <Bot className="w-[22px] h-[22px]" />
                {aiAgents.some((a) => a.isActive) && (
                  <span className="absolute right-1 top-1 w-2 h-2 rounded-full bg-violet-400 ring-2 ring-[#111216]" />
                )}
              </span>
              <span
                className={`max-w-full truncate px-1 text-xs leading-none tracking-tight ${
                  sidePanel === 'ai-team' ? 'font-semibold text-white' : 'font-medium text-zinc-400 group-hover:text-zinc-100'
                }`}
              >
                AI Team
              </span>
            </button>

            {/* Content Hub (Nadia Planner -> Approval -> Sena Production) */}
            <button
              type="button"
              onClick={() => toggleSidePanel('content')}
              className="group relative flex w-full flex-col items-center gap-1 outline-none cursor-pointer"
              title="Content Hub (Instagram, Threads, TikTok)"
            >
              {sidePanel === 'content' && (
                <motion.span
                  layoutId="vo-rail-active"
                  className="absolute left-0 top-2 h-7 w-[3px] rounded-r-full bg-white"
                />
              )}
              <span
                className={`relative flex size-11 items-center justify-center rounded-[13px] transition-colors group-active:scale-95 ${
                  sidePanel === 'content'
                    ? 'bg-pink-500/20 text-pink-200 shadow-[0_1px_2px_rgba(0,0,0,0.22),0_0_0_1px_rgba(244,114,182,0.35)]'
                    : 'text-zinc-400 group-hover:bg-white/[0.06] group-hover:text-zinc-100'
                }`}
              >
                <Clapperboard className="w-[22px] h-[22px]" />
                {pendingContentCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-[10px] font-bold text-zinc-950 flex items-center justify-center ring-2 ring-[#111216]">
                    {pendingContentCount > 9 ? '9+' : pendingContentCount}
                  </span>
                )}
              </span>
              <span
                className={`max-w-full truncate px-1 text-xs leading-none tracking-tight ${
                  sidePanel === 'content'
                    ? 'font-semibold text-white'
                    : 'font-medium text-zinc-400 group-hover:text-zinc-100'
                }`}
              >
                Content
              </span>
            </button>

            {/* Music / Focus Radio */}
            <button
              type="button"
              onClick={() => toggleSidePanel('music')}
              className="group relative flex w-full flex-col items-center gap-1 outline-none cursor-pointer"
              title={
                musicPlayer.isPlaying
                  ? `Now Playing: ${musicPlayer.currentStation?.name}`
                  : 'Focus Radio & Relaxing Music'
              }
            >
              {sidePanel === 'music' && (
                <motion.span
                  layoutId="vo-rail-active"
                  className="absolute left-0 top-2 h-7 w-[3px] rounded-r-full bg-white"
                />
              )}
              <span
                className={`relative flex size-11 items-center justify-center rounded-[13px] transition-colors group-active:scale-95 ${
                  sidePanel === 'music' || musicPlayer.isAnyAudioActive
                    ? 'bg-emerald-500/20 text-emerald-200 shadow-[0_1px_2px_rgba(0,0,0,0.22),0_0_0_1px_rgba(52,211,153,0.3)]'
                    : 'text-zinc-400 group-hover:bg-white/[0.06] group-hover:text-zinc-100'
                }`}
              >
                <Headphones className="w-[22px] h-[22px]" />
                {musicPlayer.isAnyAudioActive && (
                  <span className="absolute right-1 top-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse ring-2 ring-[#111216]" />
                )}
              </span>
              <span
                className={`max-w-full truncate px-1 text-xs leading-none tracking-tight ${
                  sidePanel === 'music' || musicPlayer.isAnyAudioActive
                    ? 'font-semibold text-white'
                    : 'font-medium text-zinc-400 group-hover:text-zinc-100'
                }`}
              >
                Music
              </span>
            </button>

            {/* Calendar */}
            <button
              type="button"
              onClick={() => toggleSidePanel('calendar')}
              className="group relative flex w-full flex-col items-center gap-1 outline-none cursor-pointer"
              title="Team & Content Calendar"
            >
              {sidePanel === 'calendar' && (
                <motion.span
                  layoutId="vo-rail-active"
                  className="absolute left-0 top-2 h-7 w-[3px] rounded-r-full bg-white"
                />
              )}
              <span
                className={`relative flex size-11 items-center justify-center rounded-[13px] transition-colors group-active:scale-95 ${
                  sidePanel === 'calendar'
                    ? 'bg-sky-500/20 text-sky-200 shadow-[0_1px_2px_rgba(0,0,0,0.22),0_0_0_1px_rgba(56,189,248,0.3)]'
                    : 'text-zinc-400 group-hover:bg-white/[0.06] group-hover:text-zinc-100'
                }`}
              >
                <Calendar className="w-[22px] h-[22px]" />
              </span>
              <span
                className={`max-w-full truncate px-1 text-xs leading-none tracking-tight ${
                  sidePanel === 'calendar'
                    ? 'font-semibold text-white'
                    : 'font-medium text-zinc-400 group-hover:text-zinc-100'
                }`}
              >
                Calendar
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Utility Actions */}
        <div className="flex flex-col items-center gap-1.5 w-full">
          {/* Edit Office Layout & Ornaments (above Customize Pixel Avatar) */}
          <button
            type="button"
            onClick={() => {
              if (!isLayoutEditMode) setSidePanel(null)
              onToggleLayoutEditMode?.()
            }}
            className={`relative flex size-11 items-center justify-center rounded-[13px] transition-colors cursor-pointer active:scale-95 ${
              isLayoutEditMode
                ? 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/50 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06]'
            }`}
            title={isLayoutEditMode ? 'Matikan Mode Edit Layout & Ornamen' : 'Edit Layout, Ornamen & Tembok'}
            aria-label="Edit office layout and ornaments"
          >
            <Hammer className="w-[21px] h-[21px]" />
            {isLayoutEditMode && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#111216]" />
            )}
          </button>

          {/* Customize Pixel Avatar */}
          <button
            type="button"
            onClick={() => toggleSidePanel('customize')}
            className={`flex size-11 items-center justify-center rounded-[13px] transition-colors cursor-pointer active:scale-95 ${
              sidePanel === 'customize'
                ? 'bg-white/12 text-emerald-400'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06]'
            }`}
            title="Customize Pixel Avatar"
            aria-label="Customize pixel avatar"
          >
            <Palette className="w-[22px] h-[22px]" />
          </button>

          {/* Day / Night Map Lighting Toggle */}
          <button
            type="button"
            onClick={onToggleMapTheme}
            className="flex size-11 items-center justify-center rounded-[13px] text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors cursor-pointer active:scale-95"
            title={isMapDark ? 'Switch to Daylight Map' : 'Switch to Night Map'}
            aria-label="Toggle map daylight or night theme"
          >
            {isMapDark ? (
              <Sun className="w-[22px] h-[22px] text-amber-400" />
            ) : (
              <Moon className="w-[22px] h-[22px]" />
            )}
          </button>

          {/* Exit Office */}
          <button
            type="button"
            onClick={onExitOffice}
            className="flex size-11 items-center justify-center rounded-[13px] text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer active:scale-95"
            title="Exit Virtual Office"
            aria-label="Exit Virtual Office"
          >
            <LogOut className="w-[22px] h-[22px]" />
          </button>

          {/* Self Avatar */}
          <button
            type="button"
            onClick={() => toggleNotchPopover('status')}
            className="relative mt-1 p-0.5 rounded-full hover:ring-2 hover:ring-emerald-400/60 transition-all cursor-pointer"
            title="Your Presence & Status"
          >
            <UserAvatar user={selfUser} size="md" />
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-[#111216] ${selfStatusMeta.dotClass}`}
            />
          </button>
        </div>
      </aside>

      {/* 2. Rounded Floor Frame ("Wadah", Matches TinyFloor AppShell <main>) */}
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#141519] md:my-2 md:mr-2 md:rounded-[18px] md:border md:border-white/[0.08] md:shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
        <div className="relative min-h-0 flex-1">
          {children}

          {/* Crisp Vector DOM World Labels (Avatar Nameplates, Meeting Badge, Desk Tags, [E] Sit) */}
          <div
            ref={worldLabelsContainerRef}
            className="pointer-events-none absolute inset-0 z-15 overflow-hidden"
          >
            {users.map((u) => {
              const st = STATUS_META[u.status] || STATUS_META.available
              const isAi = u.actorType === 'ai'
              const showLiveNote =
                isAi &&
                u.statusNote &&
                (u.status === 'thinking' || u.status === 'working' || u.status === 'waiting_approval')
              const activeEmote = activeEmotes[u.id] || null
              return (
                <div
                  key={`avatar-${u.id}`}
                  data-label-key={`avatar-${u.id}`}
                  style={{ transform: 'translate3d(-9999px, 0, 0)' }}
                  className="absolute top-0 left-0 flex flex-col items-center gap-1"
                >
                  <AnimatePresence mode="wait">
                    {activeEmote && (
                      <motion.div
                        key={activeEmote.token}
                        initial={{ opacity: 0, y: 8, scale: 0.45 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -12, scale: 0.78 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                        className="relative mb-0.5 flex items-center justify-center min-w-[40px] h-[38px] px-2.5 rounded-2xl bg-[#181920]/94 border border-white/18 shadow-[0_8px_22px_rgba(0,0,0,0.45)] backdrop-blur-md"
                      >
                        <span className="text-[22px] leading-none select-none drop-shadow-xs">
                          {activeEmote.emoji}
                        </span>
                        <span
                          aria-hidden
                          className="absolute -bottom-[5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#181920]/94 border-r border-b border-white/18"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {showLiveNote && (
                    <span className="max-w-44 truncate px-2 py-0.5 rounded-full bg-violet-950/92 border border-violet-400/35 text-violet-100 text-[10px] font-medium shadow-md">
                      {u.statusNote}
                    </span>
                  )}
                  {isAi ? (
                    <button
                      type="button"
                      onClick={() => {
                        const matched = aiAgents.find(
                          (a) => a.id === u.aiAgentId || `ai:${a.id}` === u.id
                        )
                        if (matched) onSelectAiAgent?.(matched)
                      }}
                      className={`group pointer-events-auto inline-flex items-center rounded-full text-white text-[11px] font-semibold tracking-tight whitespace-nowrap cursor-pointer transition-all duration-150 ${
                        showLiveNote
                          ? 'gap-1.5 px-2.5 py-0.5 bg-[#1a1c20]/92 shadow-[0_2px_8px_rgba(0,0,0,0.35)] backdrop-blur-xs hover:bg-violet-950/95 hover:ring-1 hover:ring-violet-400/60'
                          : 'p-1 bg-transparent hover:gap-1.5 hover:px-2.5 hover:py-0.5 hover:bg-[#1a1c20]/92 hover:shadow-[0_2px_8px_rgba(0,0,0,0.35)] hover:backdrop-blur-xs'
                      }`}
                      title={`Klik untuk membuka & memberi tugas ke ${u.name}`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-[#111216]/75 shadow-sm ${st.dotClass}`}
                      />
                      <span
                        className={
                          showLiveNote
                            ? 'inline'
                            : 'hidden group-hover:inline'
                        }
                      >
                        {u.name || u.username}
                      </span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1a1c20]/92 text-white text-[11px] font-semibold tracking-tight shadow-[0_2px_8px_rgba(0,0,0,0.35)] backdrop-blur-xs whitespace-nowrap">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${st.dotClass}`} />
                      <span>{u.name || u.username}</span>
                    </div>
                  )}
                </div>
              )
            })}

            {Object.values(desks).map((claim) => (
              <div
                key={`desk-${claim.deskId}`}
                data-label-key={`desk-${claim.deskId}`}
                style={{ transform: 'translate3d(-9999px, 0, 0)' }}
                className="absolute top-0 left-0 inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-900/92 text-emerald-50 text-[10px] font-semibold shadow-sm whitespace-nowrap"
              >
                {claim.name || claim.username}
              </div>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-0 z-20">
            {/* Top-Right Seat Action Pill ([E] Sit down / [E] Stand up) */}
            <AnimatePresence>
              {seatPromptMode && (
                <motion.button
                  key={seatPromptMode}
                  type="button"
                  onClick={onTriggerSeatToggle}
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  className="pointer-events-auto absolute top-3.5 right-3.5 z-30 inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[12px] bg-[#1a1c20]/92 hover:bg-[#23262c]/95 border border-white/12 text-white text-[13px] font-medium shadow-[0_6px_20px_rgba(0,0,0,0.34)] backdrop-blur-md cursor-pointer transition-colors"
                >
                  <kbd className="inline-flex items-center justify-center w-6 h-6 rounded-[7px] bg-white/[0.08] border border-white/[0.12] text-xs font-medium text-zinc-300">
                    E
                  </kbd>
                  <span>{seatPromptMode === 'stand' ? 'Stand up' : 'Sit down'}</span>
                </motion.button>
              )}
            </AnimatePresence>
            {/* Offline / Connection Warning Pill */}
            {(connectionStatus === 'error' || connectionStatus === 'disconnected') && (
              <div className="pointer-events-auto absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-950/90 border border-rose-500/40 text-rose-200 text-[11px] font-medium shadow-lg backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                <span>
                  Offline Preview · {connectionError || 'Socket.io server disconnected'}
                </span>
              </div>
            )}

      {/* 2. Docked Side Panels Next to Left Rail */}
      <OfficeSidePanels
        sidePanel={sidePanel}
        setSidePanel={setSidePanel}
        selfId={selfId}
        users={users}
        currentZone={currentZone}
        chatScope={chatScope}
        setChatScope={setChatScope}
        filteredMessages={filteredMessages}
        chatInput={chatInput}
        setChatInput={setChatInput}
        chatEndRef={chatEndRef}
        onChatSubmit={handleChatSubmit}
        onInputFocusChange={onInputFocusChange}
        activeMeeting={activeMeeting}
        onJoinMeeting={onJoinMeeting}
        onLeaveMeeting={onLeaveMeeting}
        meetingZones={meetingZones}
        customMeetingName={customMeetingName}
        setCustomMeetingName={setCustomMeetingName}
        jitsiDomain={jitsiDomain}
        setJitsiDomain={setJitsiDomain}
        buildJitsiRoomSlug={buildJitsiRoomSlug}
        onStartCustomMeeting={handleStartCustomMeeting}
        onOpenWhiteboard={onOpenWhiteboard}
        onSelectUserFromRoster={onSelectUserFromRoster}
        onTeleportZone={onTeleportZone}
      />

      <AnimatePresence>
        {sidePanel === 'customize' && (
          <AvatarCustomizerPanel
            appearance={selfUser?.appearance}
            onChangeAppearance={onCustomizeAvatar}
            onClose={() => setSidePanel(null)}
          />
        )}

        {sidePanel === 'music' && (
          <OfficeMusicPanel
            player={musicPlayer}
            onClose={() => setSidePanel(null)}
            onInputFocusChange={onInputFocusChange}
          />
        )}

        {sidePanel === 'content' && (
          <OfficeContentPanel
            items={contentItems}
            isLoading={isContentLoading}
            onRefresh={onRefreshContent}
            onOpenNadia={() => {
              const nadia = aiAgents.find(
                (a) => a.id === 'ai-social-media-manager' || a.username === 'nadia'
              )
              if (nadia) onSelectAiAgent?.(nadia)
              setSidePanel(null)
            }}
            onOpenMike={() => {
              const mike = aiAgents.find(
                (a) => a.id === 'ai-copywriter' || a.username === 'mike'
              )
              if (mike) onSelectAiAgent?.(mike)
              setSidePanel(null)
            }}
            onOpenSena={() => {
              const sena = aiAgents.find(
                (a) => a.id === 'ai-visual-video-producer' || a.username === 'sena'
              )
              if (sena) onSelectAiAgent?.(sena)
              setSidePanel(null)
            }}
            onOpenIxia={() => {
              const ixia = aiAgents.find(
                (a) => a.id === 'ai-video-producer' || a.username === 'ixia'
              )
              if (ixia) onSelectAiAgent?.(ixia)
              setSidePanel(null)
            }}
            onOpenCalendarDate={(dateStr) => {
              setCalendarFocusDate(dateStr || null)
              setSidePanel('calendar')
            }}
            onClose={() => setSidePanel(null)}
            onInputFocusChange={onInputFocusChange}
          />
        )}

        {sidePanel === 'chat' && (
          <OfficeChatPanel
            selfId={selfId}
            selfUser={selfUser}
            users={users}
            aiAgents={aiAgents}
            currentZone={currentZone}
            chatScope={chatScope}
            setChatScope={setChatScope}
            filteredMessages={filteredMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            chatEndRef={chatEndRef}
            onChatSubmit={handleChatSubmit}
            onSendQuickHello={() => onSendChat?.('👋 Halo semuanya!', chatScope)}
            onSelectAiAgent={onSelectAiAgent}
            onClose={() => setSidePanel(null)}
            onInputFocusChange={onInputFocusChange}
          />
        )}

        {sidePanel === 'calendar' && (
          <OfficeCalendarPanel
            initialDate={calendarFocusDate}
            contentSyncTick={contentSyncTick}
            onOpenContentPanel={() => setSidePanel('content')}
            onClose={() => setSidePanel(null)}
            onInputFocusChange={onInputFocusChange}
          />
        )}

        {sidePanel === 'ai-team' && (
          <AITeamPanel
            agents={aiAgents}
            liveUsers={users}
            tools={aiTools}
            skills={aiSkills}
            routerStatus={routerStatus}
            isLoading={isAiLoading}
            onRefresh={onRefreshAiTeam}
            onInstallSkill={onInstallAiSkill}
            onCreateAgent={onCreateAiAgent}
            onUpdateAgent={onUpdateAiAgent}
            onDeleteAgent={onDeleteAiAgent}
            onOpenAgentDrawer={(agent) => {
              onSelectAiAgent?.(agent)
              setSidePanel(null)
            }}
            onLocateAgent={(agent) => onLocateAiAgent?.(agent)}
            onClose={() => setSidePanel(null)}
            onInputFocusChange={onInputFocusChange}
          />
        )}
      </AnimatePresence>

      {/* 2a. Centered AI Employee Chat Composer Modal */}
      <AnimatePresence>
        {selectedAiAgent && (
          <AIAgentDrawer
            agent={selectedAiAgent}
            liveActor={users.find(
              (u) => u.aiAgentId === selectedAiAgent.id || u.id === `ai:${selectedAiAgent.id}`
            )}
            officeUsers={users}
            skills={aiSkills}
            tasks={selectedAiTasks}
            routerStatus={routerStatus}
            isOfflinePreview={connectionStatus !== 'connected'}
            onAssignTask={onAssignAiTask}
            onApproveTask={onApproveAiTask}
            onRejectTask={onRejectAiTask}
            onChangeModel={onUpdateAiAgent}
            onLocateAgent={(agent) => onLocateAiAgent?.(agent)}
            onClose={onCloseAiDrawer}
            onInputFocusChange={onInputFocusChange}
          />
        )}
      </AnimatePresence>

      {/* 2a-2. Live Jitsi Meet Stage / PiP Overlay */}
      {activeMeeting && (
        <JitsiMeetingStage
          meeting={activeMeeting}
          selfUser={selfUser}
          onLeave={onLeaveMeeting}
          onOpenWhiteboard={onOpenWhiteboard}
        />
      )}

      {/* 2b. Screen-Space Walk-Up Proximity Action Pills */}
      <div
        ref={proximityContainerRef}
        className="pointer-events-none absolute inset-0 z-25 overflow-hidden"
      >
        {nearbyPeers.map((peer) => {
          const st = STATUS_META[peer.status] || STATUS_META.available
          return (
            <div
              key={peer.id}
              data-peer-id={peer.id}
              style={{ transform: 'translate3d(-9999px, 0, 0)' }}
              className="pointer-events-auto absolute top-0 left-0 will-change-transform"
            >
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#18191f]/92 backdrop-blur-xl border border-white/15 text-white shadow-xl">
                <span className={`w-2 h-2 rounded-full ${st.dotClass}`} />
                <span className="text-[11px] font-semibold max-w-24 truncate">
                  {peer.name}
                </span>
                {peer.actorType === 'ai' ? (
                  <button
                    type="button"
                    onClick={() => {
                      const matched = aiAgents.find(
                        (a) => a.id === peer.aiAgentId || `ai:${a.id}` === peer.id
                      )
                      if (matched) onSelectAiAgent?.(matched)
                    }}
                    className="px-2 py-0.5 rounded-full bg-violet-600 hover:bg-violet-500 text-[10px] font-semibold transition-colors cursor-pointer"
                    title={`Beri tugas ke ${peer.name}`}
                  >
                    Task
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPingUser(peer.id)}
                    className="px-2 py-0.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-[10px] font-semibold transition-colors cursor-pointer"
                    title={`Wave at ${peer.name}`}
                  >
                    👋 Wave
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* 2c. Collaborative Shared Whiteboard Modal */}
      <AnimatePresence>
        {isWhiteboardOpen && (
          <SharedWhiteboardModal
            strokes={whiteboardStrokes}
            onAddStroke={onAddWhiteboardStroke}
            onClearBoard={onClearWhiteboard}
            onClose={onCloseWhiteboard}
          />
        )}
      </AnimatePresence>

      {/* 2. Floating Layout Editor Toolbar (only visible when Edit Layout Mode is active) */}
      <AnimatePresence>
        {isLayoutEditMode && (
          <LayoutEditorToolbar
            tool={layoutEditTool}
            placePresetId={layoutPlacePresetId}
            wallPresetId={layoutWallPresetId}
            patioPresetId={layoutPatioPresetId}
            selectedTarget={selectedLayoutTarget}
            onChangeTool={onChangeLayoutEditTool}
            onSelectPlacePreset={onSelectLayoutPlacePreset}
            onSelectWallPreset={onSelectLayoutWallPreset}
            onSelectPatioPreset={onSelectLayoutPatioPreset}
            onChangeZoneFloor={onChangeZoneFloor}
            onChangeRugColor={onChangeRugColor}
            onNudge={onNudgeLayoutItem}
            onResizeWall={onResizeLayoutWall}
            onToggleWallExterior={onToggleLayoutWallExterior}
            onDeleteSelected={onDeleteLayoutItem}
            onResetDefault={onResetLayoutDefault}
            onExitEditMode={onToggleLayoutEditMode}
          />
        )}
      </AnimatePresence>

      {/* 3. Floating Desk & Avatar Profile Popovers */}
      <OfficePopovers
        selfId={selfId}
        desks={desks}
        selectedDesk={selectedDesk}
        onClearSelectedDesk={onClearSelectedDesk}
        onSitAtDesk={onSitAtDesk}
        onClaimDesk={onClaimDesk}
        onDecorateDesk={onDecorateDesk}
        selectedAvatar={selectedAvatar}
        liveSelectedUser={liveSelectedUser}
        onClearSelectedAvatar={onClearSelectedAvatar}
        onPingUser={onPingUser}
        onSelectUserFromRoster={onSelectUserFromRoster}
      />

      {/* 4. Compact Bottom-Center Floating Dock */}
      <OfficeBottomDock
        selfUser={selfUser}
        selfStatusMeta={selfStatusMeta}
        currentZone={currentZone}
        connectionStatus={connectionStatus}
        connectionDot={connectionDot}
        myClaimedDesk={myClaimedDesk}
        nearbyUserIds={nearbyUserIds}
        notchPopover={notchPopover}
        setNotchPopover={setNotchPopover}
        toggleNotchPopover={toggleNotchPopover}
        sidePanel={sidePanel}
        toggleSidePanel={toggleSidePanel}
        statusNoteInput={statusNoteInput}
        setStatusNoteInput={setStatusNoteInput}
        onStatusNoteSubmit={handleStatusNoteSubmit}
        onChangeStatus={onChangeStatus}
        onSendEmote={onSendEmote}
        zoomLevel={zoomLevel}
        onZoomChange={onZoomChange}
        onRecenter={onRecenter}
        onGoToMyDesk={onGoToMyDesk}
        onInputFocusChange={onInputFocusChange}
        musicPlayer={musicPlayer}
      />
          </div>
        </div>
      </main>
    </div>
  )
}
