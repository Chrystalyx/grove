import React, { useState, useMemo, useEffect } from 'react'
import {
  SlidersHorizontal,
  Plus,
  X,
  List as ListIcon,
  Kanban as KanbanIcon,
  ArrowLeft,
  Loader2,
  FolderKanban,
  AlertCircle,
} from 'lucide-react'
import TaskList from './taskList'
import TaskKanban from './taskKanban'
import CustomDropdown from '@/components/ui/customDropdown'
import DatePicker from '@/components/ui/datePicker'
import TaskDetailModal from './taskDetailModal'
import { useToast } from '@/context/toastContext'
import { taskService, workspaceService } from '@/services/index'
import useApi from '@/hooks/useApi'

const getDefaultDueDate = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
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

  // Fetch workspaces list if we need a fallback workspace for task creation
  const [workspacesList, setWorkspacesList] = useState([])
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

  const fetchTasksParam = useMemo(() => {
    if (workspace?.id) return { workspaceId: workspace.id }
    if (activeWorkspaceId) return { workspaceId: activeWorkspaceId }
    return {}
  }, [workspace?.id, activeWorkspaceId])

  const {
    data: apiTasksData,
    loading,
    error,
    refetch,
  } = useApi(() => taskService.getTasks(fetchTasksParam), {
    deps: [workspace?.id, activeWorkspaceId],
  })

  const tasks = useMemo(() => {
    if (!apiTasksData) return []
    const rows = Array.isArray(apiTasksData)
      ? apiTasksData
      : apiTasksData.data || []

    return rows.map((t) => {
      let assigneeObj = { name: 'Unassigned', avatar: null, initials: 'NA' }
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
        title: t.title,
        description: t.description || '',
        coverImage: t.coverImage || null,
        status: t.status || 'todo',
        priority: t.priority || 'medium',
        dueDate: t.dueDateLabel || t.dueDate || 'No due date',
        completed: Boolean(t.completed || t.status === 'completed'),
        orderIndex: Number(t.orderIndex) || 0,
        assignee: assigneeObj,
        commentsCount: Number(t.commentsCount) || 0,
        attachmentsCount: Number(t.attachmentsCount) || 0,
      }
    })
  }, [apiTasksData])

  const [selectedTask, setSelectedTask] = useState(null)
  const [internalViewMode, setInternalViewMode] = useState(viewMode || 'kanban')
  const currentViewMode = viewMode !== undefined ? viewMode : internalViewMode
  const handleViewModeChange = (mode) => {
    setInternalViewMode(mode)
    if (onChangeViewMode) onChangeViewMode(mode)
  }

  const [activeFilter, setActiveFilter] = useState('all') // 'all' | 'todo' | 'in-progress' | 'completed'
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskStatus, setNewTaskStatus] = useState('todo')
  const [newTaskPriority, setNewTaskPriority] = useState('medium')
  const [newTaskDueDate, setNewTaskDueDate] = useState(getDefaultDueDate())
  const [targetModalWorkspaceId, setTargetModalWorkspaceId] = useState('')

  useEffect(() => {
    if (workspace?.id) {
      setTargetModalWorkspaceId(workspace.id)
    } else if (activeWorkspaceId) {
      setTargetModalWorkspaceId(activeWorkspaceId)
    } else if (workspacesList.length > 0) {
      setTargetModalWorkspaceId(workspacesList[0].id)
    }
  }, [workspace?.id, activeWorkspaceId, workspacesList])

  // Calculate counts
  const totalCount = tasks.length
  const todoCount = tasks.filter((t) => t.status === 'todo').length
  const inProgressCount = tasks.filter((t) => t.status === 'in-progress').length
  const completedCount = tasks.filter((t) => t.status === 'completed').length

  // Filter tasks based on activeFilter
  const filteredTasks = tasks.filter((t) => {
    if (activeFilter === 'all') return true
    return t.status === activeFilter
  })

  // Toggle task completed state
  const handleToggleTask = async (id) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    const nextCompleted = !task.completed
    const nextStatus = nextCompleted ? 'completed' : 'todo'

    try {
      await taskService.updateTask(id, {
        completed: nextCompleted,
        status: nextStatus,
      })
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update task')
    }
  }

  // Move task to different column or reorder in Kanban
  const handleMoveTask = async (id, newStatus, targetIndex = 0) => {
    try {
      await taskService.reorderTask(id, {
        targetStatus: newStatus,
        targetIndex: targetIndex ?? 0,
      })
      refetch()
    } catch {
      try {
        await taskService.updateTask(id, {
          status: newStatus,
          completed: newStatus === 'completed',
        })
        refetch()
      } catch (err) {
        toast.error?.(err?.response?.data?.message || 'Failed to move task')
      }
    }
  }

  // Update task attributes
  const handleUpdateTask = async (id, updates) => {
    try {
      await taskService.updateTask(id, updates)
      refetch()
      setSelectedTask((prev) => (prev && prev.id === id ? { ...prev, ...updates } : prev))
      if (toast?.success && updates.coverImage !== undefined) {
        toast.success(updates.coverImage ? 'Cover image updated' : 'Cover image removed')
      }
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update task')
    }
  }

  // Delete task
  const handleDeleteTask = async (id) => {
    try {
      await taskService.deleteTask(id)
      setSelectedTask((prev) => (prev?.id === id ? null : prev))
      toast.success?.('Task deleted successfully')
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete task')
    }
  }

  // Add new task
  const handleAddTask = async (e) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    const wsId = targetModalWorkspaceId || workspace?.id || activeWorkspaceId
    if (!wsId) {
      toast.error?.('Please create or select a workspace before creating a task')
      return
    }

    try {
      await taskService.createTask({
        workspaceId: wsId,
        title: newTaskTitle.trim(),
        status: newTaskStatus,
        priority: newTaskPriority,
        dueDate: newTaskDueDate || null,
        dueDateLabel: newTaskDueDate || null,
        completed: newTaskStatus === 'completed',
      })

      setNewTaskTitle('')
      setNewTaskPriority('medium')
      setNewTaskDueDate(getDefaultDueDate())
      setIsModalOpen(false)
      toast.success?.('Task created successfully')
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to create task')
    }
  }

  const filterTabs = [
    { id: 'all', label: 'All Tasks', count: totalCount },
    { id: 'todo', label: 'To do', count: todoCount },
    { id: 'in-progress', label: 'In Progress', count: inProgressCount },
    { id: 'completed', label: 'Completed', count: completedCount },
  ]

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Workspace Header & Trigger Switcher if inside a Workspace */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          {workspace && (
            <>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shadow-2xs cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Workspaces</span>
              </button>
              <div className="h-4 w-px bg-zinc-300 dark:bg-zinc-700 hidden sm:block" />
            </>
          )}

          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {workspace?.name || 'All Workspace Tasks'}
            </h2>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-500 self-start sm:self-auto shadow-2xs">
          <button
            type="button"
            onClick={() => handleViewModeChange('kanban')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              currentViewMode === 'kanban'
                ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                : 'hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <KanbanIcon className="w-3.5 h-3.5" />
            <span>Kanban Board</span>
          </button>
          <button
            type="button"
            onClick={() => handleViewModeChange('list')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              currentViewMode === 'list'
                ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                : 'hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <ListIcon className="w-3.5 h-3.5" />
            <span>Task List</span>
          </button>
        </div>
      </div>

      {/* Top Header Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        {/* Left Filter Pill Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl self-start">
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs px-2 py-0.2 rounded-full font-semibold ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
                      : 'bg-zinc-200/70 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs shadow-blue-600/20 transition-colors cursor-pointer"
          >
            <span>Add New Task</span>
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && tasks.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Loading tasks...</p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-between p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-rose-700 dark:text-rose-400 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && tasks.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-center">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-3">
            <FolderKanban className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            No tasks found
          </h3>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mt-1 mb-4">
            Get started by adding your first task to track sprints and deadlines.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Task</span>
          </button>
        </div>
      )}

      {/* Main Content Area: List View vs Kanban View */}
      {tasks.length > 0 && (
        currentViewMode === 'list' ? (
          <TaskList
            tasks={filteredTasks}
            onToggleTask={handleToggleTask}
            onMoveTask={handleMoveTask}
            onSelectTask={(task) => setSelectedTask(task)}
          />
        ) : (
          <TaskKanban
            tasks={filteredTasks}
            onMoveTask={handleMoveTask}
            onSelectTask={(task) => setSelectedTask(task)}
            onOpenNewTask={(status) => {
              setNewTaskStatus(status)
              setIsModalOpen(true)
            }}
          />
        )
      )}

      {/* Add Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                Create New Task
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="space-y-4">
              {/* Workspace Picker if not inside a single workspace */}
              {!workspace && workspacesList.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Target Workspace
                  </label>
                  <CustomDropdown
                    value={targetModalWorkspaceId}
                    onChange={setTargetModalWorkspaceId}
                    className="w-full py-2"
                    popoverWidth="w-full"
                    options={workspacesList.map((ws) => ({
                      value: ws.id,
                      label: ws.name,
                    }))}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Design mobile navbar component"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Initial Column
                  </label>
                  <CustomDropdown
                    value={newTaskStatus}
                    onChange={setNewTaskStatus}
                    className="w-full py-2"
                    popoverWidth="w-full"
                    options={[
                      { value: 'todo', label: 'To Do', dotColor: 'bg-zinc-400' },
                      { value: 'in-progress', label: 'In Progress', dotColor: 'bg-amber-500' },
                      { value: 'completed', label: 'Completed', dotColor: 'bg-emerald-500' },
                    ]}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Priority Level
                  </label>
                  <CustomDropdown
                    value={newTaskPriority}
                    onChange={setNewTaskPriority}
                    className="w-full py-2"
                    popoverWidth="w-full"
                    options={[
                      { value: 'low', label: 'Low', dotColor: 'bg-emerald-500' },
                      { value: 'medium', label: 'Medium', dotColor: 'bg-amber-500' },
                      { value: 'high', label: 'High', dotColor: 'bg-rose-500' },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Due Date
                </label>
                <DatePicker
                  value={newTaskDueDate}
                  onChange={(date) => setNewTaskDueDate(date)}
                  placeholder="Select due date"
                  popoverPlacement="top"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onMoveTask={handleMoveTask}
        onDeleteTask={handleDeleteTask}
        onUpdateTask={handleUpdateTask}
      />
    </div>
  )
}
