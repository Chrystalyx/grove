import { useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'

const RAW_API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const SOCKET_ORIGIN = RAW_API_URL.replace(/\/api\/?$/, '')
const VIRTUAL_OFFICE_URL = `${SOCKET_ORIGIN}/virtual-office`
const AVATAR_PREFS_KEY = 'grove_vo_avatar_prefs'

function loadSavedAppearance() {
  try {
    const raw = localStorage.getItem(AVATAR_PREFS_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * Manages the authenticated Socket.io connection to `/virtual-office`,
 * syncing presence, desks, avatar customization, chat, and shared whiteboard strokes.
 */
export default function useVirtualOfficeSocket({
  sceneRef,
  onPingReceived,
  onAiTaskUpdated,
  onContentUpdated,
}) {
  const socketRef = useRef(null)
  const onPingRef = useRef(onPingReceived)
  const onAiTaskRef = useRef(onAiTaskUpdated)
  const onContentRef = useRef(onContentUpdated)

  useEffect(() => {
    onPingRef.current = onPingReceived
  }, [onPingReceived])

  useEffect(() => {
    onAiTaskRef.current = onAiTaskUpdated
  }, [onAiTaskUpdated])

  useEffect(() => {
    onContentRef.current = onContentUpdated
  }, [onContentUpdated])

  const [connectionStatus, setConnectionStatus] = useState(() =>
    localStorage.getItem('grove_token') ? 'connecting' : 'error'
  )
  const [connectionError, setConnectionError] = useState(() =>
    localStorage.getItem('grove_token') ? '' : 'Missing session token'
  )
  const [selfId, setSelfId] = useState(null)
  const selfIdRef = useRef(null)
  const [users, setUsers] = useState([])
  const [messages, setMessages] = useState([])
  const [desks, setDesks] = useState({})
  const [whiteboardStrokes, setWhiteboardStrokes] = useState([])
  const [activeEmotes, setActiveEmotes] = useState({})
  const emoteTimersRef = useRef(new Map())
  const latestSnapshotRef = useRef(null)

  const triggerEmoteBubble = useCallback((userId, emoji) => {
    if (!userId || !emoji) return
    const timers = emoteTimersRef.current
    const prevTimer = timers.get(userId)
    if (prevTimer) window.clearTimeout(prevTimer)

    const token = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setActiveEmotes((prev) => ({
      ...prev,
      [userId]: { emoji, token },
    }))

    const timerId = window.setTimeout(() => {
      timers.delete(userId)
      setActiveEmotes((prev) => {
        if (prev[userId]?.token !== token) return prev
        const next = { ...prev }
        delete next[userId]
        return next
      })
    }, 2800)
    timers.set(userId, timerId)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('grove_token')
    if (!token) {
      return undefined
    }

    const socket = io(VIRTUAL_OFFICE_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 8,
      reconnectionDelay: 1200,
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setConnectionStatus('connected')
      setConnectionError('')
    })

    socket.on('disconnect', () => {
      setConnectionStatus('disconnected')
    })

    socket.on('connect_error', (err) => {
      setConnectionStatus('error')
      setConnectionError(err?.message || 'Unable to connect to Virtual Office server')
    })

    socket.on('office:state', (payload) => {
      selfIdRef.current = payload.selfId
      latestSnapshotRef.current = {
        selfId: payload.selfId,
        users: payload.users || [],
        desks: payload.desks || {},
      }
      setSelfId(payload.selfId)
      setUsers(payload.users || [])
      setMessages(payload.messages || [])
      setDesks(payload.desks || {})
      setWhiteboardStrokes(payload.whiteboardStrokes || [])
      sceneRef.current?.applyOfficeState(latestSnapshotRef.current)

      const savedAppearance = loadSavedAppearance()
      if (savedAppearance) {
        socket.emit('office:customize', savedAppearance)
      }
    })

    socket.on('office:user_joined', (newUser) => {
      if (latestSnapshotRef.current) {
        const list = latestSnapshotRef.current.users
        const idx = list.findIndex((u) => u.id === newUser.id)
        if (idx >= 0) list[idx] = { ...list[idx], ...newUser }
        else list.push(newUser)
      }
      setUsers((prev) => {
        const exists = prev.some((u) => u.id === newUser.id)
        return exists
          ? prev.map((u) => (u.id === newUser.id ? { ...u, ...newUser } : u))
          : [...prev, newUser]
      })
      sceneRef.current?.upsertAvatar(newUser, false)
    })

    socket.on('office:user_moved', (moved) => {
      sceneRef.current?.updateRemoteMove(moved)
      setUsers((prev) => {
        const target = prev.find((u) => u.id === moved.id)
        if (!target || target.zone === moved.zone) return prev
        return prev.map((u) => (u.id === moved.id ? { ...u, zone: moved.zone } : u))
      })
    })

    socket.on('office:user_status', (statusUpdate) => {
      sceneRef.current?.updateUserStatus(statusUpdate)
      setUsers((prev) =>
        prev.map((u) =>
          u.id === statusUpdate.id
            ? { ...u, status: statusUpdate.status, statusNote: statusUpdate.statusNote }
            : u
        )
      )
    })

    socket.on('office:user_customized', ({ id, appearance }) => {
      sceneRef.current?.updateUserAppearance(id, appearance)
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, appearance } : u))
      )
    })

    socket.on('office:desks_updated', (nextDesks) => {
      const normalized = nextDesks || {}
      if (latestSnapshotRef.current) {
        latestSnapshotRef.current.desks = normalized
      }
      setDesks(normalized)
      sceneRef.current?.updateDeskClaims(normalized)
    })

    socket.on('office:whiteboard_stroke', (stroke) => {
      setWhiteboardStrokes((prev) => [...prev.slice(-249), stroke])
    })

    socket.on('office:whiteboard_cleared', () => {
      setWhiteboardStrokes([])
    })

    socket.on('office:user_left', ({ id }) => {
      if (latestSnapshotRef.current) {
        latestSnapshotRef.current.users = latestSnapshotRef.current.users.filter((u) => u.id !== id)
      }
      sceneRef.current?.removeAvatar(id)
      setUsers((prev) => prev.filter((u) => u.id !== id))
    })

    socket.on('office:chat_message', (message) => {
      setMessages((prev) => [...prev.slice(-99), message])
    })

    socket.on('office:user_emote', ({ userId, emoji }) => {
      triggerEmoteBubble(userId, emoji)
    })

    socket.on('office:ping_received', (ping) => {
      onPingRef.current?.(ping)
    })

    socket.on('office:ai_task_updated', (task) => {
      onAiTaskRef.current?.(task)
    })

    socket.on('office:content_updated', (payload) => {
      onContentRef.current?.(payload)
    })

    const timers = emoteTimersRef.current
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId)
      }
      timers.clear()
      socket.disconnect()
      socketRef.current = null
    }
  }, [sceneRef, triggerEmoteBubble])

  const emitMove = useCallback((payload) => {
    socketRef.current?.emit('office:move', payload)
    const myId = selfIdRef.current
    if (!myId) return
    setUsers((prev) => {
      const me = prev.find((u) => u.id === myId)
      if (!me || me.zone === payload.zone) return prev
      return prev.map((u) => (u.id === myId ? { ...u, zone: payload.zone } : u))
    })
  }, [])

  const emitStatus = useCallback((status, statusNote) => {
    socketRef.current?.emit('office:status', { status, statusNote })
  }, [])

  const emitCustomize = useCallback(
    (appearance, fallbackSelfId) => {
      try {
        localStorage.setItem(AVATAR_PREFS_KEY, JSON.stringify(appearance))
      } catch {
        // Ignore storage quota errors
      }
      const myId = selfIdRef.current || fallbackSelfId
      if (myId) {
        sceneRef.current?.updateUserAppearance(myId, appearance)
        setUsers((prev) =>
          prev.map((u) => (u.id === myId ? { ...u, appearance } : u))
        )
      }
      socketRef.current?.emit('office:customize', appearance)
    },
    [sceneRef]
  )

  const emitClaimDesk = useCallback((deskId) => {
    socketRef.current?.emit('office:claim_desk', { deskId })
  }, [])

  const emitDecorateDesk = useCallback((deskId, decor) => {
    socketRef.current?.emit('office:decorate_desk', { deskId, decor })
  }, [])

  const emitWhiteboardStroke = useCallback((stroke) => {
    socketRef.current?.emit('office:whiteboard_stroke', stroke)
  }, [])

  const emitWhiteboardClear = useCallback(() => {
    socketRef.current?.emit('office:whiteboard_clear')
  }, [])

  const emitChat = useCallback((content, scope = 'global') => {
    socketRef.current?.emit('office:chat', { content, scope })
  }, [])

  const emitEmote = useCallback(
    (emoji, fallbackSelfId) => {
      if (!emoji) return
      const targetSelfId = selfIdRef.current || fallbackSelfId
      if (socketRef.current?.connected) {
        socketRef.current.emit('office:emote', { emoji })
      } else if (targetSelfId) {
        triggerEmoteBubble(targetSelfId, emoji)
      }
    },
    [triggerEmoteBubble]
  )

  const emitPing = useCallback((targetUserId, message) => {
    socketRef.current?.emit('office:ping', { targetUserId, message })
  }, [])

  const emitSummonAi = useCallback((agentId) => {
    if (!agentId) return
    socketRef.current?.emit('office:summon_ai', { agentId })
  }, [])

  const syncSceneSnapshot = useCallback((scene) => {
    if (scene && latestSnapshotRef.current) {
      scene.applyOfficeState(latestSnapshotRef.current)
    }
  }, [])

  return {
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
  }
}
