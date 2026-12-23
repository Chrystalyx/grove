import React, { useState, useRef, useCallback, useEffect } from 'react'
import {
  Building2,
  Maximize2,
  MapPin,
  MessageSquare,
  Users,
  Sparkles,
  Keyboard,
} from 'lucide-react'
import { useAuth } from '@/context/authContext'
import { useToast } from '@/context/toastContext'
import UserAvatar from '@/components/ui/userAvatar'
import PhaserOfficeCanvas from '@/components/admin/virtualOffice/PhaserOfficeCanvas'
import VirtualOfficeHUD from '@/components/admin/virtualOffice/VirtualOfficeHUD'
import { OFFICE_ZONES } from '@/components/admin/virtualOffice/officeMapConfig'
import useVirtualOfficeSocket from '@/hooks/useVirtualOfficeSocket'
import { virtualOfficeAiService, contentService } from '@/services'

const PREVIEW_AI_EMPLOYEES = [
  {
    id: 'ai-social-media-manager',
    name: 'Nadia',
    username: 'nadia',
    roleTitle: 'Social Media Manager',
    department: 'Marketing',
    platforms: ['Instagram', 'Threads', 'TikTok'],
    routerModel: 'auto',
    autonomyMode: 'reactive',
    homeDeskId: 'desk-b1',
    systemPrompt: 'Social Media Manager mengelola Content Planner Instagram, Threads, dan TikTok.',
    allowedTools: ['content.create_plan', 'content.list', 'blogs.list', 'tasks.list', 'calendar.list'],
    installedSkills: ['social', 'content-strategy', 'short-form-video-script'],
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x3e8958,
      hairStyle: 'wavy-long',
      hairHex: 0x8f5544,
      outfitStyle: 'cardigan',
      outfitHex: 0x7c5b9e,
      faceExtra: 'blush',
      glasses: 'round',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
    isActive: true,
    x: 1232,
    y: 528,
  },
  {
    id: 'ai-project-manager',
    name: 'Aria',
    username: 'aria',
    roleTitle: 'AI Project Manager',
    department: 'Operations',
    platforms: [],
    routerModel: 'auto',
    autonomyMode: 'reactive',
    homeDeskId: 'desk-b2',
    systemPrompt: 'AI Project Manager membantu memantau task dan proyek Grove.',
    allowedTools: ['tasks.list', 'tasks.create', 'projects.list', 'calendar.list'],
    installedSkills: ['task-management', 'sprint-planning', 'standup'],
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x2f75a8,
      hairStyle: 'bob',
      hairHex: 0x383945,
      outfitStyle: 'blazer',
      outfitHex: 0x4580d6,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'none',
      gloves: 'none',
      bag: 'messenger',
    },
    isActive: true,
    x: 1328,
    y: 528,
  },
  {
    id: 'ai-content-seo',
    name: 'Balmond',
    username: 'balmond',
    roleTitle: 'Content & SEO Writer',
    department: 'Content',
    platforms: [],
    routerModel: 'auto',
    autonomyMode: 'reactive',
    homeDeskId: 'desk-c5',
    systemPrompt: 'Content & SEO Writer membantu riset topik dan draf blog Grove.',
    allowedTools: ['blogs.list', 'blogs.create_draft', 'seo.list'],
    installedSkills: ['seo-audit', 'ai-seo', 'copywriting'],
    appearance: {
      skinHex: 0xe2b778,
      eyeHex: 0x3b2c35,
      hairStyle: 'messy',
      hairHex: 0x563d3a,
      outfitStyle: 'hoodie',
      outfitHex: 0x4ca678,
      faceExtra: 'none',
      glasses: 'none',
      hat: 'headphones',
      gloves: 'none',
      bag: 'backpack',
    },
    isActive: true,
    x: 1424,
    y: 528,
  },
  {
    id: 'ai-finance-analyst',
    name: 'Bima',
    username: 'bima',
    roleTitle: 'Finance Analyst',
    department: 'Finance',
    platforms: [],
    routerModel: 'auto',
    autonomyMode: 'manual',
    homeDeskId: 'desk-b4',
    systemPrompt: 'Finance Analyst (read-only) merangkum arus kas dan invoice.',
    allowedTools: ['finance.summary', 'invoices.list'],
    installedSkills: ['financial-statements', 'variance-analysis', 'finance-billing-ops'],
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x9a551c,
      hairStyle: 'classic',
      hairHex: 0x8f5544,
      outfitStyle: 'turtleneck',
      outfitHex: 0xd9923b,
      faceExtra: 'none',
      glasses: 'square',
      hat: 'none',
      gloves: 'none',
      bag: 'none',
    },
    isActive: true,
    x: 1232,
    y: 688,
  },
]

function FullscreenOfficeSession({ authUser, onExit }) {
  const toast = useToast()
  const sceneRef = useRef(null)
  const proximityContainerRef = useRef(null)
  const worldLabelsContainerRef = useRef(null)

  // Always open in crisp Daylight pixel-art mode by default (matching reference),
  // with an independent Day/Night toggle in the left icon rail.
  const [isMapDark, setIsMapDark] = useState(false)
  const [inputFocused, setInputFocused] = useState(false)
  const [currentZone, setCurrentZone] = useState(OFFICE_ZONES[0])
  const [nearbyUserIds, setNearbyUserIds] = useState([])
  const [selectedAvatar, setSelectedAvatar] = useState(null)
  const [selectedDesk, setSelectedDesk] = useState(null)
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false)
  const [isLayoutEditMode, setIsLayoutEditMode] = useState(false)
  const [layoutEditTool, setLayoutEditTool] = useState('select')
  const [layoutPlacePresetId, setLayoutPlacePresetId] = useState('plant')
  const [layoutWallPresetId, setLayoutWallPresetId] = useState('wall_v')
  const [layoutPatioPresetId, setLayoutPatioPresetId] = useState('patio_paint')
  const [selectedLayoutTarget, setSelectedLayoutTarget] = useState(null)
  const [zoomLevel, setZoomLevel] = useState(1.12)
  const [seatPromptMode, setSeatPromptMode] = useState(null)
  const [activeMeeting, setActiveMeeting] = useState(null)

  // Agentic AI Workforce state
  const [aiAgents, setAiAgents] = useState([])
  const [aiTools, setAiTools] = useState([])
  const [aiSkills, setAiSkills] = useState([])
  const [routerStatus, setRouterStatus] = useState(null)
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [selectedAiAgentId, setSelectedAiAgentId] = useState(null)
  const [tasksByAgent, setTasksByAgent] = useState({})

  const handleProximityPositions = useCallback((items) => {
    const container = proximityContainerRef.current
    if (!container) return
    const byId = new Map(items.map((item) => [item.id, item]))
    const children = container.children
    for (let i = 0; i < children.length; i += 1) {
      const el = children[i]
      const peerId = el.getAttribute('data-peer-id')
      const pos = byId.get(peerId)
      if (!pos) {
        el.style.transform = 'translate3d(-9999px, 0, 0)'
      } else {
        const maxWidth = container.clientWidth || window.innerWidth
        const px = Math.min(Math.max(pos.screenX - el.offsetWidth / 2, 12), maxWidth - el.offsetWidth - 12)
        const py = Math.max(pos.screenY - 76, 12)
        el.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0)`
      }
    }
  }, [])

  const handleWorldLabels = useCallback((items) => {
    const container = worldLabelsContainerRef.current
    if (!container) return
    const byKey = new Map(items.map((item) => [item.key, item]))
    const children = container.children
    for (let i = 0; i < children.length; i += 1) {
      const el = children[i]
      const labelKey = el.getAttribute('data-label-key')
      const pos = byKey.get(labelKey)
      if (!pos) {
        el.style.transform = 'translate3d(-9999px, 0, 0)'
      } else {
        const px = pos.screenX - el.offsetWidth / 2
        const py =
          pos.anchorY === 'bottom'
            ? pos.screenY - el.offsetHeight
            : pos.screenY - el.offsetHeight / 2
        el.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0)`
      }
    }
  }, [])

  const handlePingReceived = useCallback(
    (ping) => {
      toast.info(`${ping.from?.name || 'Teammate'}`, ping.message || 'waved at you!')
    },
    [toast]
  )

  const handleAiTaskUpdated = useCallback((task) => {
    if (!task?.agentId) return
    setTasksByAgent((prev) => {
      const existing = prev[task.agentId] || []
      const idx = existing.findIndex((t) => t.id === task.id)
      const nextList =
        idx >= 0
          ? existing.map((t) => (t.id === task.id ? { ...t, ...task } : t))
          : [task, ...existing]
      return { ...prev, [task.agentId]: nextList.slice(0, 25) }
    })
  }, [])

  const refreshAiWorkspace = useCallback(async () => {
    setIsAiLoading(true)
    try {
      const [agentsRes, toolsRes, statusRes] = await Promise.all([
        virtualOfficeAiService.getAgents(),
        virtualOfficeAiService.getTools(),
        virtualOfficeAiService.getRouterStatus(),
      ])
      setAiAgents(Array.isArray(agentsRes?.data) ? agentsRes.data : [])
      setAiTools(Array.isArray(toolsRes?.data?.tools) ? toolsRes.data.tools : [])
      setAiSkills(Array.isArray(toolsRes?.data?.skills) ? toolsRes.data.skills : [])
      setRouterStatus(statusRes?.data || null)
    } catch {
      // Offline preview fallback so user can inspect the AI workforce UI locally
      setAiAgents((prev) => (prev.length > 0 ? prev : PREVIEW_AI_EMPLOYEES))
    } finally {
      setIsAiLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      virtualOfficeAiService.getAgents(),
      virtualOfficeAiService.getTools(),
      virtualOfficeAiService.getRouterStatus(),
    ])
      .then(([agentsRes, toolsRes, statusRes]) => {
        if (!active) return
        setAiAgents(Array.isArray(agentsRes?.data) ? agentsRes.data : [])
        setAiTools(Array.isArray(toolsRes?.data?.tools) ? toolsRes.data.tools : [])
        setAiSkills(Array.isArray(toolsRes?.data?.skills) ? toolsRes.data.skills : [])
        setRouterStatus(statusRes?.data || null)
      })
      .catch(() => {
        if (!active) return
        setAiAgents((prev) => (prev.length > 0 ? prev : PREVIEW_AI_EMPLOYEES))
      })
    return () => {
      active = false
    }
  }, [])

  const loadTasksForAgent = useCallback(async (agentId) => {
    if (!agentId) return
    try {
      const res = await virtualOfficeAiService.getAgentTasks(agentId)
      if (Array.isArray(res?.data)) {
        setTasksByAgent((prev) => ({ ...prev, [agentId]: res.data }))
      }
    } catch {
      // Ignore in offline preview mode
    }
  }, [])

  const handleCreateAiAgent = useCallback(
    async (payload) => {
      try {
        const res = await virtualOfficeAiService.createAgent(payload)
        if (res?.data) {
          setAiAgents((prev) => [...prev, res.data])
          toast.success('AI Employee dibuat', `${res.data.name} sudah hadir di Virtual Office.`)
        }
      } catch (err) {
        toast.error('Gagal membuat AI', err?.response?.data?.message || err.message)
      }
    },
    [toast]
  )

  const handleUpdateAiAgent = useCallback(
    async (id, payload) => {
      try {
        const res = await virtualOfficeAiService.updateAgent(id, payload)
        if (res?.data) {
          setAiAgents((prev) => prev.map((a) => (a.id === id ? res.data : a)))
          toast.success('Pengaturan disimpan', `${res.data.name} diperbarui.`)
        }
      } catch (err) {
        toast.error('Gagal menyimpan', err?.response?.data?.message || err.message)
      }
    },
    [toast]
  )

  const handleDeleteAiAgent = useCallback(
    async (id) => {
      try {
        await virtualOfficeAiService.deleteAgent(id)
        setAiAgents((prev) => prev.filter((a) => a.id !== id))
        setSelectedAiAgentId((cur) => (cur === id ? null : cur))
        toast.success('AI Employee dihapus', 'Karakter telah dikeluarkan dari Virtual Office.')
      } catch (err) {
        toast.error('Gagal menghapus', err?.response?.data?.message || err.message)
      }
    },
    [toast]
  )

  const handleAssignAiTask = useCallback(
    async (agentId, payload) => {
      try {
        const res = await virtualOfficeAiService.assignTask(agentId, payload)
        if (res?.data) {
          handleAiTaskUpdated(res.data)
        }
      } catch (err) {
        toast.error('Gagal mengirim tugas', err?.response?.data?.message || err.message)
      }
    },
    [handleAiTaskUpdated, toast]
  )

  const handleApproveAiTask = useCallback(
    async (taskId) => {
      try {
        const res = await virtualOfficeAiService.approveTask(taskId)
        if (res?.data) handleAiTaskUpdated(res.data)
      } catch (err) {
        toast.error('Approval gagal', err?.response?.data?.message || err.message)
      }
    },
    [handleAiTaskUpdated, toast]
  )

  const handleRejectAiTask = useCallback(
    async (taskId) => {
      try {
        const res = await virtualOfficeAiService.rejectTask(taskId)
        if (res?.data) handleAiTaskUpdated(res.data)
      } catch (err) {
        toast.error('Gagal membatalkan', err?.response?.data?.message || err.message)
      }
    },
    [handleAiTaskUpdated, toast]
  )

  const handleLocateAiAgent = useCallback((agent) => {
    if (!agent?.id) return
    sceneRef.current?.focusOnUser(`ai:${agent.id}`)
  }, [])

  const [contentItems, setContentItems] = useState([])
  const [isContentLoading, setIsContentLoading] = useState(false)
  const [contentSyncTick, setContentSyncTick] = useState(0)

  const loadContentItems = useCallback(async () => {
    if (!localStorage.getItem('grove_token')) return
    setIsContentLoading(true)
    try {
      const res = await contentService.list()
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
      setContentItems(list)
    } catch {
      // ignore offline preview error
    } finally {
      setIsContentLoading(false)
    }
  }, [])

  useEffect(() => {
    loadContentItems()
  }, [loadContentItems])

  const handleContentUpdated = useCallback(
    (payload) => {
      setContentSyncTick((t) => t + 1)
      loadContentItems()
      if (payload?.action === 'plan_created') {
        const count = Array.isArray(payload.items) ? payload.items.length : 1
        toast.info(
          'Content Planner Baru dari Nadia',
          `${count} rencana konten menunggu Approval Anda di menu Content.`
        )
      } else if (payload?.action === 'ready') {
        const title = payload?.items?.[0]?.title || 'Konten baru'
        toast.success('Sena Selesai Produksi', `"${title}" siap diposting di menu Content!`)
      }
    },
    [loadContentItems, toast]
  )

  const {
    connectionStatus,
    connectionError,
    selfId,
    users,
    messages,
    desks,
    whiteboardStrokes,
    activeEmotes,
    syncSceneSnapshot,
    emitMove,
    emitStatus,
    emitCustomize,
    emitClaimDesk,
    emitDecorateDesk,
    emitWhiteboardStroke,
    emitWhiteboardClear,
    emitChat,
    emitEmote,
    emitPing,
    emitSummonAi,
  } = useVirtualOfficeSocket({
    sceneRef,
    onPingReceived: handlePingReceived,
    onAiTaskUpdated: handleAiTaskUpdated,
    onContentUpdated: handleContentUpdated,
  })

  const handleOpenAiDrawer = useCallback(
    (agent) => {
      if (!agent?.id) return
      setSelectedAvatar(null)
      setSelectedDesk(null)
      setSelectedAiAgentId(agent.id)
      emitSummonAi(agent.id)
      loadTasksForAgent(agent.id)
    },
    [emitSummonAi, loadTasksForAgent]
  )

  const handleSceneReady = useCallback(
    (scene) => {
      sceneRef.current = scene
      syncSceneSnapshot(scene)

      // Fallback local spawn if Socket.io state hasn't arrived yet or server is offline
      if (authUser && !scene.selfId) {
        scene.applyOfficeState({
          selfId: authUser.id || 'local-preview',
          users: [
            {
              id: authUser.id || 'local-preview',
              actorType: 'human',
              username: authUser.username || 'admin',
              name: authUser.name || authUser.username || 'Admin',
              role: authUser.role || 'Super Admin',
              avatar: authUser.avatar || null,
              x: 1056,
              y: 592,
              direction: 'down',
              isMoving: false,
              isSitting: false,
              zone: 'Main Hall',
              status: 'available',
              statusNote: '',
            },
            ...PREVIEW_AI_EMPLOYEES.map((a) => ({
              id: `ai:${a.id}`,
              actorType: 'ai',
              aiAgentId: a.id,
              username: a.username,
              name: a.name,
              role: a.roleTitle,
              department: a.department,
              platforms: a.platforms,
              routerModel: a.routerModel,
              homeDeskId: a.homeDeskId,
              x: a.x,
              y: a.y,
              direction: 'up',
              isMoving: false,
              isSitting: true,
              zone: 'Main Hall',
              status: 'available',
              statusNote: '',
              appearance: a.appearance,
            })),
          ],
          desks: Object.fromEntries(
            PREVIEW_AI_EMPLOYEES.map((a) => [
              a.homeDeskId,
              {
                deskId: a.homeDeskId,
                userId: `ai:${a.id}`,
                name: `${a.name} (AI)`,
                username: a.username,
                isAi: true,
                decor: { deskItem: 'mug', monitor: 'dual' },
              },
            ])
          ),
        })
      }
    },
    [syncSceneSnapshot, authUser]
  )

  const handleSelectUserFromRoster = useCallback(
    (peer) => {
      sceneRef.current?.focusOnUser(peer.id)
      if (peer.actorType === 'ai') {
        const matched = aiAgents.find(
          (a) => a.id === peer.aiAgentId || `ai:${a.id}` === peer.id
        )
        if (matched) {
          handleOpenAiDrawer(matched)
          return
        }
      }
      setSelectedAvatar({ user: peer, coords: null })
    },
    [aiAgents, handleOpenAiDrawer]
  )

  const handleTeleportZone = useCallback((zoneId) => {
    sceneRef.current?.teleportToZone(zoneId)
  }, [])

  const handleRecenter = useCallback(() => {
    sceneRef.current?.recenterOnSelf()
  }, [])

  const handleZoomChange = useCallback((nextZoom) => {
    sceneRef.current?.setZoomLevel(nextZoom)
  }, [])

  const handleSitAtDesk = useCallback((desk) => {
    if (desk?.seatTile) {
      sceneRef.current?.sitAtTile(desk.seatTile.x, desk.seatTile.y, desk.seatTile.faceDir || 'up')
    }
  }, [])

  const handleGoToMyDesk = useCallback((deskId) => {
    sceneRef.current?.walkToDesk(deskId)
  }, [])

  const handlePingUser = useCallback(
    (targetUserId) => {
      emitPing(targetUserId, 'waved at you in the Virtual Office!')
      toast.success('Wave sent', 'Your teammate received a gentle ping.')
    },
    [emitPing, toast]
  )

  const handleJoinMeeting = useCallback(
    (meetingConfig) => {
      setActiveMeeting(meetingConfig)
      emitStatus('meeting', `In ${meetingConfig.title}`)
      if (meetingConfig.zoneId) {
        sceneRef.current?.teleportToZone(meetingConfig.zoneId)
      }
      toast.info('Joined Video Meeting', `${meetingConfig.title} (${meetingConfig.domain})`)
    },
    [emitStatus, toast]
  )

  const handleLeaveMeeting = useCallback(() => {
    setActiveMeeting(null)
    emitStatus('available', '')
  }, [emitStatus])

  const displayUsers =
    users.length > 0
      ? users
      : authUser
        ? [
            {
              id: authUser.id || 'local-preview',
              actorType: 'human',
              username: authUser.username || 'admin',
              name: authUser.name || authUser.username || 'Admin',
              role: authUser.role || 'Super Admin',
              status: 'available',
            },
            ...PREVIEW_AI_EMPLOYEES.map((a) => ({
              id: `ai:${a.id}`,
              actorType: 'ai',
              aiAgentId: a.id,
              username: a.username,
              name: a.name,
              role: a.roleTitle,
              department: a.department,
              platforms: a.platforms,
              status: 'available',
            })),
          ]
        : []

  const selectedAiAgent = aiAgents.find((a) => a.id === selectedAiAgentId) || null
  const selectedAiTasks = selectedAiAgentId ? tasksByAgent[selectedAiAgentId] || [] : []

  return (
    <VirtualOfficeHUD
      connectionStatus={connectionStatus}
      connectionError={connectionError}
      selfId={selfId || authUser?.id || 'local-preview'}
      users={displayUsers}
      messages={messages}
      desks={desks}
      whiteboardStrokes={whiteboardStrokes}
      activeEmotes={activeEmotes}
      currentZone={currentZone}
      nearbyUserIds={nearbyUserIds}
      proximityContainerRef={proximityContainerRef}
      worldLabelsContainerRef={worldLabelsContainerRef}
      selectedAvatar={selectedAvatar}
      selectedDesk={selectedDesk}
      isWhiteboardOpen={isWhiteboardOpen}
      zoomLevel={zoomLevel}
      isMapDark={isMapDark}
      seatPromptMode={seatPromptMode}
      onTriggerSeatToggle={() => sceneRef.current?.triggerSeatToggle()}
      onToggleMapTheme={() => setIsMapDark((v) => !v)}
      onClearSelectedAvatar={() => setSelectedAvatar(null)}
      onClearSelectedDesk={() => setSelectedDesk(null)}
      onSelectUserFromRoster={handleSelectUserFromRoster}
      onTeleportZone={handleTeleportZone}
      onChangeStatus={emitStatus}
      onCustomizeAvatar={(app) => emitCustomize(app, authUser?.id || 'local-preview')}
      onClaimDesk={emitClaimDesk}
      onDecorateDesk={emitDecorateDesk}
      onSitAtDesk={handleSitAtDesk}
      onGoToMyDesk={handleGoToMyDesk}
      onOpenWhiteboard={() => setIsWhiteboardOpen(true)}
      onCloseWhiteboard={() => setIsWhiteboardOpen(false)}
      onAddWhiteboardStroke={emitWhiteboardStroke}
      onClearWhiteboard={emitWhiteboardClear}
      onSendChat={emitChat}
      onSendEmote={(emoji) => emitEmote(emoji, authUser?.id || 'local-preview')}
      onPingUser={handlePingUser}
      onRecenter={handleRecenter}
      onZoomChange={handleZoomChange}
      onExitOffice={onExit}
      onInputFocusChange={setInputFocused}
      aiAgents={aiAgents}
      aiTools={aiTools}
      aiSkills={aiSkills}
      routerStatus={routerStatus}
      isAiLoading={isAiLoading}
      selectedAiAgent={selectedAiAgent}
      selectedAiTasks={selectedAiTasks}
      onRefreshAiTeam={refreshAiWorkspace}
      onInstallAiSkill={async (packageSlug) => {
        const res = await virtualOfficeAiService.installSkill(packageSlug)
        if (Array.isArray(res?.catalog)) {
          setAiSkills(res.catalog)
        } else {
          await refreshAiWorkspace()
        }
        toast.success('Skill Terpasang', `${res?.data?.name || packageSlug} ditambahkan ke katalog.`)
        return res?.data
      }}
      onCreateAiAgent={handleCreateAiAgent}
      onUpdateAiAgent={handleUpdateAiAgent}
      onDeleteAiAgent={handleDeleteAiAgent}
      onSelectAiAgent={handleOpenAiDrawer}
      onCloseAiDrawer={() => setSelectedAiAgentId(null)}
      onAssignAiTask={handleAssignAiTask}
      onApproveAiTask={handleApproveAiTask}
      onRejectAiTask={handleRejectAiTask}
      onLocateAiAgent={handleLocateAiAgent}
      activeMeeting={activeMeeting}
      onJoinMeeting={handleJoinMeeting}
      onLeaveMeeting={handleLeaveMeeting}
      contentItems={contentItems}
      isContentLoading={isContentLoading}
      contentSyncTick={contentSyncTick}
      onRefreshContent={loadContentItems}
      isLayoutEditMode={isLayoutEditMode}
      layoutEditTool={layoutEditTool}
      layoutPlacePresetId={layoutPlacePresetId}
      layoutWallPresetId={layoutWallPresetId}
      layoutPatioPresetId={layoutPatioPresetId}
      selectedLayoutTarget={selectedLayoutTarget}
      onToggleLayoutEditMode={() => {
        setIsLayoutEditMode((prev) => {
          const next = !prev
          sceneRef.current?.setLayoutEditMode(next)
          if (next) {
            setSelectedAvatar(null)
            setSelectedDesk(null)
            sceneRef.current?.setLayoutEditTool(layoutEditTool, layoutEditTool === 'place' ? layoutPlacePresetId : layoutWallPresetId)
          } else {
            setSelectedLayoutTarget(null)
          }
          return next
        })
      }}
      onChangeLayoutEditTool={(tool) => {
        setLayoutEditTool(tool)
        sceneRef.current?.setLayoutEditTool(
          tool,
          tool === 'place' ? layoutPlacePresetId : layoutWallPresetId
        )
      }}
      onSelectLayoutPlacePreset={(presetId) => {
        setLayoutPlacePresetId(presetId)
        setLayoutEditTool('place')
        sceneRef.current?.setLayoutEditTool('place', presetId)
      }}
      onSelectLayoutWallPreset={(presetId) => {
        setLayoutWallPresetId(presetId)
        setLayoutEditTool('wall')
        sceneRef.current?.setLayoutEditTool('wall', presetId)
      }}
      onSelectLayoutPatioPreset={(presetId) => {
        setLayoutPatioPresetId(presetId)
        setLayoutEditTool('floor')
        sceneRef.current?.setLayoutEditTool('floor', presetId)
      }}
      onChangeZoneFloor={(zoneId, floorStyle) => {
        if (!floorStyle) {
          sceneRef.current.selectedLayoutTarget = { kind: 'zone', zoneId }
          sceneRef.current?.renderLayoutEditOverlay()
          sceneRef.current?.notifyLayoutSelection()
          return
        }
        sceneRef.current?.setZoneFloorStyle(zoneId, floorStyle)
      }}
      onChangeRugColor={(colorHex) => sceneRef.current?.setSelectedRugColor(colorHex)}
      onNudgeLayoutItem={(dx, dy) => sceneRef.current?.nudgeSelectedLayoutItem(dx, dy)}
      onResizeLayoutWall={(dw, dh) => sceneRef.current?.resizeSelectedWall(dw, dh)}
      onToggleLayoutWallExterior={() => sceneRef.current?.toggleSelectedWallExterior()}
      onDeleteLayoutItem={() => sceneRef.current?.deleteSelectedLayoutItem()}
      onResetLayoutDefault={() => {
        sceneRef.current?.resetLayoutToDefault()
        toast.success('Layout Direset', 'Ornamen & tembok kembali ke layout bawaan Grove.')
      }}
    >
      <PhaserOfficeCanvas
        isDark={isMapDark}
        inputFocused={inputFocused || isWhiteboardOpen}
        onSceneReady={handleSceneReady}
        onLayoutSelectionChange={setSelectedLayoutTarget}
        onSelfMove={emitMove}
        onZoneChange={setCurrentZone}
        onProximityChange={setNearbyUserIds}
        onProximityPositions={handleProximityPositions}
        onWorldLabels={handleWorldLabels}
        onSeatPromptChange={setSeatPromptMode}
        onAvatarClick={(user, coords) => {
          setSelectedDesk(null)
          if (user?.actorType === 'ai') {
            const matched = aiAgents.find(
              (a) => a.id === user.aiAgentId || `ai:${a.id}` === user.id
            )
            if (matched) {
              handleOpenAiDrawer(matched)
              return
            }
          }
          setSelectedAiAgentId(null)
          setSelectedAvatar({ user, coords })
        }}
        onDeskClick={() => {
          setSelectedAvatar(null)
          setSelectedDesk(null)
        }}
        onWhiteboardClick={() => {
          setSelectedAvatar(null)
          setSelectedDesk(null)
          setIsWhiteboardOpen(true)
        }}
        onCanvasEmptyClick={() => {
          setSelectedAvatar(null)
          setSelectedDesk(null)
        }}
        onZoomChange={setZoomLevel}
      />
    </VirtualOfficeHUD>
  )
}

export default function VirtualOfficePage() {
  const { user } = useAuth()
  const [isEntered, setIsEntered] = useState(false)

  const handleOpenOffice = async () => {
    setIsEntered(true)
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen()
      }
    } catch {
      // Browser may block OS fullscreen in embedded frames; fixed inset-0 still fills viewport
    }
  }

  const handleExitOffice = async () => {
    setIsEntered(false)
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen()
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  }

  if (isEntered) {
    return <FullscreenOfficeSession authUser={user} onExit={handleExitOffice} />
  }

  const indoorZones = OFFICE_ZONES.filter((z) => !z.isOutdoorFallback)

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Hero Launcher Card */}
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm p-6 sm:p-10">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="space-y-4 max-w-xl">

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Step into the Grove Virtual Office
            </h2>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Walk around the daylight pixel-art studio in real time, see where teammates are
              collaborating, jump into the Developer Room or Cafeteria from the left rail, and chat
              across rooms in fullscreen.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleOpenOffice}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white text-sm font-semibold shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Open Virtual Office</span>
              </button>

              <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-zinc-100/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60">
                <UserAvatar user={user} size="sm" />
                <div className="text-left">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-none">
                    {user?.name || user?.username || 'Admin'}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-none">
                    {user?.role || 'Team Member'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Mini Floor Preview Illustration (Always Daylight Pixel Preview) */}
          <div className="w-full lg:w-84 shrink-0 rounded-2xl bg-[#141417] p-2 border border-zinc-800 shadow-xl flex gap-2">
            {/* Mini Left Rail */}
            <div className="w-6 rounded-lg bg-[#1c1d22] flex flex-col items-center py-2 gap-1.5 shrink-0">
              <div className="w-3.5 h-3.5 rounded bg-emerald-500" />
              <div className="w-2.5 h-2.5 rounded-xs bg-white/30" />
              <div className="w-2.5 h-2.5 rounded-xs bg-white/15" />
              <div className="w-2.5 h-2.5 rounded-xs bg-white/15" />
            </div>
            {/* Mini Daylight Campus */}
            <div className="flex-1 rounded-xl bg-[#64945e] p-3">
              <div className="rounded-lg bg-[#f2ece0] border-2 border-[#23242b] p-2.5 space-y-2">
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="h-10 rounded bg-[#f2ece0] border border-zinc-400/60 flex items-center justify-center text-[9px] font-bold text-zinc-800">
                    Dev Room
                  </div>
                  <div className="h-10 rounded bg-[#dbb98b] border border-amber-800/40 flex items-center justify-center text-[9px] font-bold text-zinc-900">
                    Cafeteria
                  </div>
                  <div className="h-10 rounded bg-[#c3a29a] border border-rose-900/30 flex items-center justify-center text-[9px] font-bold text-zinc-900">
                    Lounge
                  </div>
                </div>
                <div className="h-16 rounded bg-[#bcc0bf] border border-zinc-500/40 p-1.5 grid grid-cols-2 gap-1.5">
                  <div className="rounded-xs bg-[#7f897b] flex items-center justify-center text-[9px] font-semibold text-white">
                    Cubicles A
                  </div>
                  <div className="rounded-xs bg-[#7f897b] flex items-center justify-center text-[9px] font-semibold text-white">
                    Cubicles B
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <div className="px-2.5 py-0.5 rounded-t-md bg-[#18191f] text-[9px] font-semibold text-white">
                    Your office
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
