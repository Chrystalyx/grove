import React, { useState, useMemo, useEffect } from 'react'
import {
  Plus,
  X,
  List as ListIcon,
  Kanban as KanbanIcon,
  ArrowLeft,
  Search,
  AlertCircle,
  Archive,
  RotateCcw,
} from 'lucide-react'
import TaskList from './taskList'
import TaskKanban from './taskKanban'
import TaskDetailModal from './taskDetailModal'
import OnHoldModal from './onHoldModal'
import { STATUS_COLUMNS, TICKET_CATEGORIES } from './taskData'
import { useToast } from '@/context/toastContext'
import { taskService, workspaceService, userService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

const getDefaultDueDate = () => {
  const d = new Date()
  d.setDate(d.getDate() + 2)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function TaskView({
  workspace = null,
  onBack = () => {},
  viewMode = 'kanban',
  onChangeViewMode = () => {},
}) {
  const toast = useToast()

  const [workspacesList, setWorkspacesList] = useState([])
  const [usersList, setUsersList] = useState([])
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(workspace?.id || null)

  useEffect(() => {
    if (workspace?.id) {
      setActiveWorkspaceId(workspace.id)
    } else {
      workspaceService
        .getWorkspaces({ limit: 100 })
        .then((res) => {
          const list = Array.isArray(res) ? res : res?.data || []
          setWorkspacesList(list)
          if (list.length > 0 && !activeWorkspaceId) {
            setActiveWorkspaceId(list[0].id)
          }
        })
        .catch(() => {})
    }
  }, [workspace?.id])

  useEffect(() => {
    userService
      .getUsers({ limit: 100 })
      .then((res) => {
        const list = Array.isArray(res?.data?.users)
          ? res.data.users
          : Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : []
        setUsersList(list)
      })
      .catch(() => {})
  }, [])

  const fetchTasksParam = useMemo(() => {
    const base = { archived: 'false' }
    if (workspace?.id) return { ...base, workspaceId: workspace.id }
    if (activeWorkspaceId) return { ...base, workspaceId: activeWorkspaceId }
    return base
  }, [workspace?.id, activeWorkspaceId])

  const fetchArchivedParam = useMemo(() => {
    const base = { archived: 'true' }
    if (workspace?.id) return { ...base, workspaceId: workspace.id }
    if (activeWorkspaceId) return { ...base, workspaceId: activeWorkspaceId }
    return base
  }, [workspace?.id, activeWorkspaceId])

  const {
    data: apiTasksData,
    loading,
    error,
    refetch,
  } = useApi(() => taskService.getTasks(fetchTasksParam), {
    deps: [workspace?.id, activeWorkspaceId],
  })

  const {
    data: apiArchivedData,
    loading: loadingArchived,
    refetch: refetchArchived,
  } = useApi(() => taskService.getTasks(fetchArchivedParam), {
    deps: [workspace?.id, activeWorkspaceId],
  })

  const refetchAll = () => {
    refetch()
    refetchArchived()
  }

  const tasks = useMemo(() => {
    if (!apiTasksData) return []
    const rows = Array.isArray(apiTasksData)
      ? apiTasksData
      : apiTasksData.data || []

    return rows.map((t) => {
      let assigneeObj = null
      if (t.assignee) {
        const name = t.assignee.name || t.assignee.username || 'Member'
        assigneeObj = {
          id: t.assignee.id,
          name,
          avatar: t.assignee.avatar || null,
          initials: name.slice(0, 2).toUpperCase(),
        }
      }

      return {
        id: t.id,
        workspaceId: t.workspaceId,
        ticketNumber: t.ticketNumber || null,
        ticketType: t.ticketType || 'task',
        category: t.category || 'General',
        requesterName: t.requesterName || '',
        requesterEmail: t.requesterEmail || '',
        slaDueAt: t.slaDueAt || null,
        rawDueDate: t.dueDate || null,
        title: t.title,
        description: t.description || '',
        coverImage: t.coverImage || null,
        status: t.status || 'todo',
        onHoldReason: t.onHoldReason || null,
        onHoldUntil: t.onHoldUntil || null,
        onHoldNextStatus: t.onHoldNextStatus || null,
        priority: t.priority || 'medium',
        dueDate: t.dueDateLabel || t.dueDate || 'No due date',
        completed: Boolean(t.completed || t.status === 'completed'),
        archivedAt: t.archivedAt || null,
        orderIndex: Number(t.orderIndex) || 0,
        assignee: assigneeObj,
        commentsCount: Number(t.commentsCount) || 0,
        attachmentsCount: Number(t.attachmentsCount) || 0,
      }
    })
  }, [apiTasksData])

  const archivedTasks = useMemo(() => {
    if (!apiArchivedData) return []
    const rows = Array.isArray(apiArchivedData)
      ? apiArchivedData
      : apiArchivedData.data || []

    return rows.map((t) => {
      let assigneeObj = null
      if (t.assignee) {
        const name = t.assignee.name || t.assignee.username || 'Member'
        assigneeObj = {
          id: t.assignee.id,
          name,
          avatar: t.assignee.avatar || null,
          initials: name.slice(0, 2).toUpperCase(),
        }
      }

      return {
        id: t.id,
        workspaceId: t.workspaceId,
        ticketNumber: t.ticketNumber || null,
        ticketType: t.ticketType || 'task',
        category: t.category || 'General',
        requesterName: t.requesterName || '',
        requesterEmail: t.requesterEmail || '',
        slaDueAt: t.slaDueAt || null,
        rawDueDate: t.dueDate || null,
        title: t.title,
        description: t.description || '',
        coverImage: t.coverImage || null,
        status: t.status || 'completed',
        onHoldReason: t.onHoldReason || null,
        onHoldUntil: t.onHoldUntil || null,
        onHoldNextStatus: t.onHoldNextStatus || null,
        priority: t.priority || 'medium',
        dueDate: t.dueDateLabel || t.dueDate || 'No due date',
        completed: Boolean(t.completed || t.status === 'completed'),
        archivedAt: t.archivedAt || null,
        orderIndex: Number(t.orderIndex) || 0,
        assignee: assigneeObj,
        commentsCount: Number(t.commentsCount) || 0,
        attachmentsCount: Number(t.attachmentsCount) || 0,
      }
    })
  }, [apiArchivedData])

  const [selectedTask, setSelectedTask] = useState(null)

  // Deep-link: open TaskDetailModal directly when ?ticketId=... is present (e.g. from email button)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search || '')
    const deepTicketId = params.get('ticketId')
    if (!deepTicketId) return

    let active = true
    taskService
      .getTaskById(deepTicketId)
      .then((res) => {
        if (!active) return
        const t = res?.data || res
        if (!t || !t.id) return
        let assigneeObj = null
        if (t.assignee) {
          const name = t.assignee.name || t.assignee.username || 'Member'
          assigneeObj = {
            id: t.assignee.id,
            name,
            avatar: t.assignee.avatar || null,
            initials: name.slice(0, 2).toUpperCase(),
          }
        }
        setSelectedTask({
          id: t.id,
          workspaceId: t.workspaceId,
          ticketNumber: t.ticketNumber || null,
          ticketType: t.ticketType || 'task',
          category: t.category || 'General',
          requesterName: t.requesterName || '',
          requesterEmail: t.requesterEmail || '',
          slaDueAt: t.slaDueAt || null,
          rawDueDate: t.dueDate || null,
          title: t.title,
          description: t.description || '',
          coverImage: t.coverImage || null,
          status: t.status || 'todo',
          onHoldReason: t.onHoldReason || null,
          onHoldUntil: t.onHoldUntil || null,
          onHoldNextStatus: t.onHoldNextStatus || null,
          priority: t.priority || 'medium',
          dueDate: t.dueDateLabel || t.dueDate || 'No due date',
          completed: Boolean(t.completed || t.status === 'completed'),
          archivedAt: t.archivedAt || null,
          orderIndex: Number(t.orderIndex) || 0,
          assignee: assigneeObj,
          commentsCount: Array.isArray(t.comments) ? t.comments.length : 0,
          attachmentsCount: Array.isArray(t.attachments) ? t.attachments.length : 0,
        })
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [workspace?.id])

  const closeDetailModal = () => {
    setSelectedTask(null)
    const url = new URL(window.location.href)
    if (url.searchParams.has('ticketId')) {
      url.searchParams.delete('ticketId')
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    }
  }
  const [internalViewMode, setInternalViewMode] = useState(viewMode || 'kanban')
  const currentViewMode = viewMode !== undefined ? viewMode : internalViewMode
  const handleViewModeChange = (mode) => {
    setInternalViewMode(mode)
    if (onChangeViewMode) onChangeViewMode(mode)
  }

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')

  // On-Hold Modal State (for dragging or switching status to 'on-hold')
  const [onHoldPrompt, setOnHoldPrompt] = useState(null) // { task, targetIndex }

  // Auto-refresh board while any ticket is on-hold so expired holds reflect live
  const hasOnHoldTickets = tasks.some((t) => t.status === 'on-hold')
  useEffect(() => {
    if (!hasOnHoldTickets) return undefined
    const timer = setInterval(() => {
      refetch()
    }, 30000)
    return () => clearInterval(timer)
  }, [hasOnHoldTickets, refetch])

  // Create Ticket Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newStatus, setNewStatus] = useState('todo')
  const [newOnHoldReason, setNewOnHoldReason] = useState('')
  const [newOnHoldUntil, setNewOnHoldUntil] = useState('')
  const [newOnHoldNextStatus, setNewOnHoldNextStatus] = useState('in-progress')
  const [newPriority, setNewPriority] = useState('medium')
  const [newTicketType, setNewTicketType] = useState('service-request')
  const [newCategory, setNewCategory] = useState('General')
  const [newRequesterName, setNewRequesterName] = useState('')
  const [newRequesterEmail, setNewRequesterEmail] = useState('')
  const [newAssigneeId, setNewAssigneeId] = useState('')
  const [newDueDate, setNewDueDate] = useState(getDefaultDueDate())
  const [targetModalWorkspaceId, setTargetModalWorkspaceId] = useState('')

  useEffect(() => {
    if (workspace?.id) setTargetModalWorkspaceId(workspace.id)
    else if (activeWorkspaceId) setTargetModalWorkspaceId(activeWorkspaceId)
    else if (workspacesList.length > 0) setTargetModalWorkspaceId(workspacesList[0].id)
  }, [workspace?.id, activeWorkspaceId, workspacesList])

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tasks.filter((t) => {
      const matchesSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.ticketNumber || '').toLowerCase().includes(q) ||
        (t.requesterName || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q)
      const matchesType = filterType === 'all' || t.ticketType === filterType
      const matchesPriority = filterPriority === 'all' || t.priority === filterPriority
      const matchesCategory = filterCategory === 'all' || t.category === filterCategory
      return matchesSearch && matchesType && matchesPriority && matchesCategory
    })
  }, [tasks, searchQuery, filterType, filterPriority, filterCategory])

  const openNewTicket = (defaultStatus = 'todo') => {
    setNewStatus(defaultStatus)
    setIsModalOpen(true)
  }

  const handleToggleTask = async (id) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    const nextCompleted = !task.completed
    const nextStatus = nextCompleted ? 'completed' : 'todo'
    try {
      await taskService.updateTask(id, { completed: nextCompleted, status: nextStatus })
      if (nextStatus === 'completed') {
        toast.success?.('Ticket resolved and moved to Archive')
      }
      refetchAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update ticket')
    }
  }

  const handleMoveTask = async (id, newStatusVal, targetIndex = 0) => {
    if (newStatusVal === 'on-hold') {
      const targetTask = tasks.find((t) => t.id === id) || archivedTasks.find((t) => t.id === id)
      if (targetTask) {
        setOnHoldPrompt({ task: targetTask, targetIndex: targetIndex ?? 0 })
      }
      return
    }
    try {
      const res = await taskService.reorderTask(id, {
        targetStatus: newStatusVal,
        targetIndex: targetIndex ?? 0,
      })
      const updated = res?.data || res
      if (newStatusVal === 'completed') {
        toast.success?.('Ticket resolved and moved to Archive')
        closeDetailModal()
      } else {
        setSelectedTask((prev) =>
          prev && prev.id === id
            ? {
                ...prev,
                status: newStatusVal,
                completed: false,
                archivedAt: updated?.archivedAt || null,
                onHoldReason: null,
                onHoldUntil: null,
                onHoldNextStatus: null,
              }
            : prev
        )
        if (archivedTasks.some((t) => t.id === id)) {
          toast.success?.('Ticket restored to active board')
        }
      }
      refetchAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to move ticket')
    }
  }

  const handleConfirmOnHold = async ({ onHoldReason, onHoldUntil, onHoldNextStatus }) => {
    if (!onHoldPrompt?.task) return
    const { task, targetIndex } = onHoldPrompt
    try {
      await taskService.reorderTask(task.id, {
        targetStatus: 'on-hold',
        targetIndex: targetIndex ?? 0,
        onHoldReason,
        onHoldUntil,
        onHoldNextStatus,
      })
      setSelectedTask((prev) =>
        prev && prev.id === task.id
          ? {
              ...prev,
              status: 'on-hold',
              completed: false,
              onHoldReason,
              onHoldUntil,
              onHoldNextStatus,
            }
          : prev
      )
      setOnHoldPrompt(null)
      toast.success?.('Ticket placed On Hold with scheduled auto-transition')
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to place ticket on hold')
    }
  }

  const handleUpdateTask = async (id, updates) => {
    try {
      const res = await taskService.updateTask(id, updates)
      const updated = res?.data || res
      setSelectedTask((prev) => {
        if (!prev || prev.id !== id) return prev
        const nextAssignee = updated?.assignee
          ? {
              id: updated.assignee.id,
              name: updated.assignee.name || updated.assignee.username,
              avatar: updated.assignee.avatar || null,
              initials: (updated.assignee.name || updated.assignee.username || 'M').slice(0, 2).toUpperCase(),
            }
          : updates.assigneeId === null
            ? null
            : prev.assignee
        return { ...prev, ...updates, assignee: nextAssignee }
      })
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update ticket')
    }
  }

  const handleDeleteTask = async (id) => {
    try {
      await taskService.deleteTask(id)
      setSelectedTask((prev) => (prev?.id === id ? null : prev))
      toast.success?.('Ticket deleted successfully')
      refetchAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete ticket')
    }
  }

  const handleCreateTicket = async (e) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    const wsId = targetModalWorkspaceId || workspace?.id || activeWorkspaceId
    if (!wsId) {
      toast.error?.('Please create or select a workspace first')
      return
    }

    if (newStatus === 'on-hold') {
      if (!newOnHoldReason.trim() || !newOnHoldUntil || !newOnHoldNextStatus) {
        toast.error?.('Please fill On Hold reason, expiry date/time, and auto-transition status')
        return
      }
      const parsedUntil = new Date(newOnHoldUntil)
      if (Number.isNaN(parsedUntil.getTime()) || parsedUntil.getTime() <= Date.now()) {
        toast.error?.('On Hold expiry date/time must be in the future')
        return
      }
    }

    try {
      await taskService.createTask({
        workspaceId: wsId,
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        status: newStatus,
        priority: newPriority,
        ticketType: newTicketType,
        category: newCategory,
        requesterName: newRequesterName.trim() || null,
        requesterEmail: newRequesterEmail.trim() || null,
        assigneeId: newAssigneeId || null,
        slaDueAt: newDueDate ? `${newDueDate}T17:00:00Z` : null,
        dueDate: newDueDate || null,
        dueDateLabel: newDueDate || null,
        completed: newStatus === 'completed',
        onHoldReason: newStatus === 'on-hold' ? newOnHoldReason.trim() : null,
        onHoldUntil: newStatus === 'on-hold' ? new Date(newOnHoldUntil).toISOString() : null,
        onHoldNextStatus: newStatus === 'on-hold' ? newOnHoldNextStatus : null,
      })

      setNewTitle('')
      setNewDescription('')
      setNewPriority('medium')
      setNewTicketType('service-request')
      setNewCategory('General')
      setNewRequesterName('')
      setNewRequesterEmail('')
      setNewAssigneeId('')
      setNewOnHoldReason('')
      setNewOnHoldUntil('')
      setNewOnHoldNextStatus('in-progress')
      setNewDueDate(getDefaultDueDate())
      setIsModalOpen(false)
      toast.success?.('Ticket created successfully')
      refetchAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to create ticket')
    }
  }

  const counts = STATUS_COLUMNS.map((c) => ({
    ...c,
    count: tasks.filter((t) => t.status === c.id).length,
  }))

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          {workspace && (
            <>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="h-4 w-px bg-zinc-300 dark:bg-zinc-700 hidden sm:block" />
            </>
          )}

          <div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {workspace?.name || 'Service Desk Tickets'}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              ManageEngine-style ticket queue with SLA tracking, priority lanes, and technician assignment.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
            <button
              type="button"
              onClick={() => handleViewModeChange('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                currentViewMode === 'kanban'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <KanbanIcon className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => handleViewModeChange('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                currentViewMode === 'list'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <ListIcon className="w-3.5 h-3.5" />
              <span>Queue</span>
            </button>
            <button
              type="button"
              onClick={() => handleViewModeChange('archived')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                currentViewMode === 'archived'
                  ? 'bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 font-semibold shadow-2xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archived ({archivedTasks.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openNewTicket('todo')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Ticket</span>
          </button>
        </div>
      </div>

      {/* Status Summary & Filter Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {counts.map((c) => (
            <span
              key={c.id}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums ${c.badgeColor}`}
            >
              <span>{c.label}</span>
              <span className="opacity-80">({c.count})</span>
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search #ID, subject, requester..."
              className="pl-8 pr-3 py-1.5 w-56 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300 outline-hidden"
          >
            <option value="all">All Types</option>
            <option value="incident">Incident</option>
            <option value="service-request">Service Request</option>
            <option value="change">Change</option>
            <option value="task">Task</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300 outline-hidden"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300 outline-hidden"
          >
            <option value="all">All Categories</option>
            {TICKET_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Board or Queue Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LiquidWaveSpinner size="md" />
          <p className="text-xs text-zinc-500 mt-3">Loading tickets...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-5 flex items-center gap-3 text-rose-700 dark:text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Failed to load tickets from server.</span>
        </div>
      ) : currentViewMode === 'archived' ? (
        loadingArchived ? (
          <div className="flex flex-col items-center justify-center py-20">
            <LiquidWaveSpinner size="md" />
            <p className="text-xs text-zinc-500 mt-3">Loading archived tickets...</p>
          </div>
        ) : archivedTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 p-12 text-center">
            <Archive className="w-7 h-7 text-zinc-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              No archived tickets yet
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Tickets moved to Resolved are automatically archived here.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-3">Subject</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Requester</th>
                  <th className="py-3 px-3">Technician</th>
                  <th className="py-3 px-3">Archived At</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
                {archivedTasks
                  .filter((t) => {
                    const q = searchQuery.trim().toLowerCase()
                    return (
                      !q ||
                      t.title.toLowerCase().includes(q) ||
                      (t.ticketNumber || '').toLowerCase().includes(q) ||
                      (t.requesterName || '').toLowerCase().includes(q)
                    )
                  })
                  .map((task) => (
                    <tr
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        #{task.ticketNumber || task.id.slice(0, 6).toUpperCase()}
                      </td>
                      <td className="py-3 px-3 font-semibold text-zinc-900 dark:text-zinc-100">
                        {task.title}
                      </td>
                      <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300">
                        {task.category || 'General'}
                      </td>
                      <td className="py-3 px-3 text-zinc-600 dark:text-zinc-400">
                        {task.requesterName || '-'}
                      </td>
                      <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300">
                        {task.assignee?.name || 'Unassigned'}
                      </td>
                      <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                        {task.archivedAt ? new Date(task.archivedAt).toLocaleString() : '-'}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleMoveTask(task.id, 'todo', 0)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore</span>
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )
      ) : currentViewMode === 'kanban' ? (
        <TaskKanban
          tasks={filteredTasks}
          onMoveTask={handleMoveTask}
          onOpenNewTask={openNewTicket}
          onSelectTask={setSelectedTask}
        />
      ) : (
        <TaskList
          tasks={filteredTasks}
          onToggleTask={handleToggleTask}
          onSelectTask={setSelectedTask}
        />
      )}

      {/* Create New Ticket Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Create New Ticket
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Fix checkout payment webhook timeout"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Request Type
                  </label>
                  <select
                    value={newTicketType}
                    onChange={(e) => setNewTicketType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden focus:border-blue-500"
                  >
                    <option value="incident">Incident</option>
                    <option value="service-request">Service Request</option>
                    <option value="change">Change</option>
                    <option value="task">Task</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden focus:border-blue-500"
                  >
                    {TICKET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden"
                  >
                    {STATUS_COLUMNS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Priority
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    SLA Due Date
                  </label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Requester Name
                  </label>
                  <input
                    type="text"
                    value={newRequesterName}
                    onChange={(e) => setNewRequesterName(e.target.value)}
                    placeholder="Client or staff name"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Assigned Technician
                  </label>
                  <select
                    value={newAssigneeId}
                    onChange={(e) => setNewAssigneeId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden"
                  >
                    <option value="">Unassigned</option>
                    {usersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name || u.username}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {newStatus === 'on-hold' && (
                <div className="rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/25 p-4 space-y-3">
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                    On Hold Schedule (Required)
                  </p>
                  <textarea
                    rows={2}
                    required
                    value={newOnHoldReason}
                    onChange={(e) => setNewOnHoldReason(e.target.value)}
                    placeholder="Reason for placing ticket on hold..."
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-white dark:bg-zinc-900 text-xs outline-hidden"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-amber-900/80 dark:text-amber-300 mb-1">
                        Hold Until *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={newOnHoldUntil}
                        onChange={(e) => setNewOnHoldUntil(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-white dark:bg-zinc-900 text-xs outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-amber-900/80 dark:text-amber-300 mb-1">
                        Auto-Transition To *
                      </label>
                      <select
                        value={newOnHoldNextStatus}
                        onChange={(e) => setNewOnHoldNextStatus(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-white dark:bg-zinc-900 text-xs outline-hidden"
                      >
                        <option value="in-progress">In Progress</option>
                        <option value="todo">Open</option>
                        <option value="completed">Resolved</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Provide details, impact, and expected outcome..."
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ManageEngine Ticket Detail Modal */}
      <TaskDetailModal
        task={selectedTask}
        users={usersList}
        isOpen={Boolean(selectedTask)}
        onClose={closeDetailModal}
        onMoveTask={handleMoveTask}
        onDeleteTask={handleDeleteTask}
        onUpdateTask={handleUpdateTask}
        onRequestOnHold={(task, targetIndex = 0) => setOnHoldPrompt({ task, targetIndex })}
        onCommentsChanged={refetch}
      />

      {/* Mandatory On-Hold Modal */}
      <OnHoldModal
        isOpen={Boolean(onHoldPrompt)}
        task={onHoldPrompt?.task || null}
        onClose={() => setOnHoldPrompt(null)}
        onConfirm={handleConfirmOnHold}
      />
    </div>
  )
}
