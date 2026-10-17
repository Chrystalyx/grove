import React, { useState } from 'react'
import {
  SlidersHorizontal,
  Plus,
  X,
  Calendar,
  List as ListIcon,
  Kanban as KanbanIcon,
  ArrowLeft,
} from 'lucide-react'
import TaskList from './taskList'
import TaskKanban from './taskKanban'
import { initialTasks } from './taskData'
import CustomDropdown from '@/components/ui/customDropdown'

export default function TaskView({
  workspace = null,
  onBack = () => {},
  viewMode = 'kanban',
  onChangeViewMode = () => {},
}) {
  const [tasks, setTasks] = useState(initialTasks)
  const [activeFilter, setActiveFilter] = useState('all') // 'all' | 'todo' | 'in-progress' | 'completed'
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskStatus, setNewTaskStatus] = useState('todo')
  const [newTaskTag, setNewTaskTag] = useState('Marketing')
  const [newTaskDueDate, setNewTaskDueDate] = useState('Tomorrow')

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
  const handleToggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextCompleted = !t.completed
          return {
            ...t,
            completed: nextCompleted,
            status: nextCompleted ? 'completed' : 'todo',
          }
        }
        return t
      }),
    )
  }

  // Move task to different column or reorder in Kanban
  const handleMoveTask = (id, newStatus, targetIndex = null) => {
    setTasks((prev) => {
      const taskToMove = prev.find((t) => t.id === id)
      if (!taskToMove) return prev

      const updatedTask = {
        ...taskToMove,
        status: newStatus,
        completed: newStatus === 'completed',
      }

      const remainingTasks = prev.filter((t) => t.id !== id)

      if (targetIndex === null || targetIndex === undefined) {
        return [...remainingTasks, updatedTask]
      }

      const colTasks = remainingTasks.filter((t) => t.status === newStatus)
      if (targetIndex >= colTasks.length) {
        const lastColTask = colTasks[colTasks.length - 1]
        if (!lastColTask) return [...remainingTasks, updatedTask]
        const globalIdx = remainingTasks.indexOf(lastColTask)
        const copy = [...remainingTasks]
        copy.splice(globalIdx + 1, 0, updatedTask)
        return copy
      } else {
        const targetColTask = colTasks[targetIndex]
        const globalIdx = remainingTasks.indexOf(targetColTask)
        const copy = [...remainingTasks]
        copy.splice(globalIdx, 0, updatedTask)
        return copy
      }
    })
  }

  // Add new task
  const handleAddTask = (e) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    const tagColors = {
      Marketing:
        'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800/50',
      Template:
        'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50',
      Dev: 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
      Development:
        'bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-800/50',
    }

    const newTask = {
      id: `task-${Date.now()}`,
      title: newTaskTitle.trim(),
      status: newTaskStatus,
      tag: newTaskTag || null,
      tagColor: tagColors[newTaskTag] || tagColors.Marketing,
      dueDate: newTaskDueDate || 'Tomorrow',
      commentsCount: 0,
      attachmentsCount: 0,
      assignee: {
        name: 'Alex Morgan',
        avatar:
          'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
        initials: 'AM',
      },
      completed: newTaskStatus === 'completed',
    }

    setTasks([newTask, ...tasks])
    setNewTaskTitle('')
    setIsModalOpen(false)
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
      {workspace && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Workspaces</span>
            </button>
            <div className="h-4 w-px bg-zinc-300 dark:bg-zinc-700 hidden sm:block" />
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                {workspace.name}
              </h2>
              {workspace.category && (
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium border ${workspace.categoryColor}`}
                >
                  {workspace.category}
                </span>
              )}
            </div>
          </div>

          {/* Trigger Button: List vs Kanban Switcher */}
          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-500 self-start sm:self-auto shadow-2xs">
            <button
              type="button"
              onClick={() => onChangeViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                  : 'hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <KanbanIcon className="w-3.5 h-3.5" />
              <span>Kanban Board</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                  : 'hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <ListIcon className="w-3.5 h-3.5" />
              <span>Task List</span>
            </button>
          </div>
        </div>
      )}

      {/* Top Header Filter Bar (Matches Image 2 & Image 3) */}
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
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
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
          {/* Filter & Sort Button */}
          <button
            type="button"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-2xs"
          >
            <SlidersHorizontal className="w-4 h-4 text-zinc-400" />
            <span>Filter & Short</span>
          </button>

          {/* Add New Task Button */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs shadow-blue-600/20 transition-colors"
          >
            <span>Add New Task</span>
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area: List View vs Kanban View */}
      {viewMode === 'list' ? (
        <TaskList tasks={filteredTasks} onToggleTask={handleToggleTask} />
      ) : (
        <TaskKanban
          tasks={filteredTasks}
          onMoveTask={handleMoveTask}
          onOpenNewTask={(status) => {
            setNewTaskStatus(status)
            setIsModalOpen(true)
          }}
        />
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
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="space-y-4">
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
                    Category Tag
                  </label>
                  <CustomDropdown
                    value={newTaskTag}
                    onChange={setNewTaskTag}
                    className="w-full py-2"
                    popoverWidth="w-full"
                    options={[
                      { value: 'Marketing', label: 'Marketing' },
                      { value: 'Template', label: 'Template' },
                      { value: 'Dev', label: 'Dev' },
                      { value: 'Development', label: 'Development' },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Due Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    placeholder="e.g. Tomorrow or Jan 10, 2027"
                    className="w-full pl-9 pr-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
