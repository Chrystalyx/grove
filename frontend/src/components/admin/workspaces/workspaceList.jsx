import React, { useState, useEffect, useRef } from 'react'
import {
  Plus,
  Search,
  FolderKanban,
  ArrowRight,
  MoreVertical,
  CheckCircle2,
  Clock,
  Edit2,
  Trash2,
  X,
  Sparkles,
} from 'lucide-react'
import { initialWorkspaces } from './workspaceData'

export default function WorkspaceList({ onSelectWorkspace = () => {} }) {
  const [workspaces, setWorkspaces] = useState(initialWorkspaces)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingWorkspace, setEditingWorkspace] = useState(null)
  const [menuOpenId, setMenuOpenId] = useState(null)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpenId(null)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpenId(null)
    }

    if (menuOpenId) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpenId])

  // Form State
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')

  const filteredWorkspaces = workspaces.filter(
    (w) =>
      w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.description.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleOpenCreateModal = () => {
    setEditingWorkspace(null)
    setFormName('')
    setFormDesc('')
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (ws) => {
    setEditingWorkspace(ws)
    setFormName(ws.name)
    setFormDesc(ws.description)
    setIsModalOpen(true)
    setMenuOpenId(null)
  }

  const handleDeleteWorkspace = (id) => {
    setWorkspaces((prev) => prev.filter((w) => w.id !== id))
    setMenuOpenId(null)
  }

  const handleSaveWorkspace = (e) => {
    e.preventDefault()
    if (!formName.trim()) return

    if (editingWorkspace) {
      // Edit existing
      setWorkspaces((prev) =>
        prev.map((w) => {
          if (w.id === editingWorkspace.id) {
            return {
              ...w,
              name: formName.trim(),
              description: formDesc.trim(),
              updatedAt: 'Just updated',
            }
          }
          return w
        }),
      )
    } else {
      // Create new
      const newWs = {
        id: `ws-${Date.now()}`,
        name: formName.trim(),
        description: formDesc.trim() || 'No description provided.',
        iconColor: 'from-blue-600 to-indigo-600 text-white',
        tasksCount: 0,
        inProgressCount: 0,
        completedCount: 0,
        updatedAt: 'Created just now',
      }
      setWorkspaces([newWs, ...workspaces])
    }

    setIsModalOpen(false)
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Workspaces
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Select a workspace to manage its tasks, sprint backlog, and Kanban board.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search workspaces..."
              className="pl-9 pr-4 py-2 text-xs sm:text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden w-48 sm:w-64"
            />
          </div>

          {/* Create Button */}
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs shadow-blue-600/20 transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Workspace</span>
          </button>
        </div>
      </div>

      {/* Grid of Workspaces */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredWorkspaces.map((ws) => {
          const progressPercent =
            ws.tasksCount > 0
              ? Math.round((ws.completedCount / ws.tasksCount) * 100)
              : 0

          return (
            <div
              key={ws.id}
              onClick={() => onSelectWorkspace(ws)}
              className="group relative flex flex-col justify-between bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-lg transition-all duration-200 cursor-pointer"
            >
              <div className="space-y-4">
                {/* Header: Icon, Title, Updated, Options */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white border border-zinc-200 dark:border-zinc-700/80 shadow-xs shrink-0">
                      <FolderKanban className="w-5 h-5 text-zinc-900 dark:text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                        {ws.name}
                      </h3>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                        {ws.updatedAt}
                      </p>
                    </div>
                  </div>

                  {/* Dropdown Options Menu */}
                  <div
                    className="relative shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setMenuOpenId(menuOpenId === ws.id ? null : ws.id)
                      }
                      className={`p-1.5 rounded-lg transition-colors ${
                        menuOpenId === ws.id
                          ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                      title="Workspace actions"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {menuOpenId === ws.id && (
                      <div
                        ref={menuRef}
                        className="absolute right-0 mt-1.5 w-36 p-1.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xl z-30 animate-in fade-in zoom-in-95 duration-150 space-y-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(ws)}
                          className="flex items-center w-full gap-2 px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteWorkspace(ws.id)}
                          className="flex items-center w-full gap-2 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-2">
                  {ws.description}
                </p>

                {/* Developer Stats Row */}
                <div className="flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/60">
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-400 dark:text-zinc-500">Tasks:</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {ws.tasksCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                    <span className="text-zinc-400 dark:text-zinc-500">In Progress:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {ws.inProgressCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    <span className="text-zinc-400 dark:text-zinc-500">Completed:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {ws.completedCount}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">
                    <span>Completion Rate</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-zinc-900 dark:bg-white transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="mt-5 pt-3.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  Sprint Backlog & Kanban
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all">
                  <span>Open Board</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create / Edit Workspace Modal (CRUD UI) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                  {editingWorkspace ? 'Edit Workspace' : 'Create New Workspace'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWorkspace} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Workspace Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Design System Studio"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Short description of this workspace's mission or scope..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden resize-none"
                />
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
                  {editingWorkspace ? 'Save Changes' : 'Create Workspace'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
