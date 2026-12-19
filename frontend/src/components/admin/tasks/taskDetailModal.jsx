import React, { useState, useEffect, useRef } from 'react'
import {
  X,
  Trash2,
  Send,
  MessageSquare,
  User,
  Ticket,
  Upload,
  Loader2,
  Clock,
} from 'lucide-react'
import {
  PRIORITY_THEMES,
  TICKET_TYPE_META,
  STATUS_COLUMNS,
  TICKET_CATEGORIES,
  computeSlaStatus,
} from './taskData'
import { taskService } from '@/services/index'
import { useToast } from '@/context/toastContext'
import TicketBarcode from './ticketBarcode'

function toDateInputValue(val) {
  if (!val) return ''
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function TaskDetailModal({
  task,
  users = [],
  isOpen,
  onClose,
  onMoveTask,
  onDeleteTask,
  onUpdateTask = () => {},
  onRequestOnHold = () => {},
  onCommentsChanged = () => {},
}) {
  const toast = useToast()
  const fileInputRef = useRef(null)
  const [description, setDescription] = useState(task?.description || '')
  const [title, setTitle] = useState(task?.title || '')
  const [comments, setComments] = useState([])
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [postingComment, setPostingComment] = useState(false)

  useEffect(() => {
    setDescription(task?.description || '')
    setTitle(task?.title || '')
  }, [task?.id, task?.description, task?.title])

  useEffect(() => {
    if (!isOpen || !task?.id) return
    let active = true
    setLoadingDetail(true)
    taskService
      .getTaskById(task.id)
      .then((res) => {
        if (!active) return
        const detail = res?.data || res
        setComments(Array.isArray(detail?.comments) ? detail.comments : [])
      })
      .catch(() => {
        if (active) setComments([])
      })
      .finally(() => {
        if (active) setLoadingDetail(false)
      })
    return () => {
      active = false
    }
  }, [isOpen, task?.id])

  if (!isOpen || !task) return null

  const pTheme = PRIORITY_THEMES[task.priority] || PRIORITY_THEMES.medium
  const typeMeta = TICKET_TYPE_META[task.ticketType] || TICKET_TYPE_META.task
  const sla = computeSlaStatus(task.slaDueAt || task.rawDueDate, task.completed)

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      onUpdateTask(task.id, { coverImage: event.target.result })
    }
    reader.readAsDataURL(file)
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    setPostingComment(true)
    try {
      const res = await taskService.addComment(task.id, { content: newComment.trim() })
      const created = res?.data || res
      setComments((prev) => [...prev, created])
      setNewComment('')
      onCommentsChanged()
      toast.success?.('Comment posted')
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to post comment')
    } finally {
      setPostingComment(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      await taskService.deleteComment(commentId)
      setComments((prev) => prev.filter((c) => c.id !== commentId))
      onCommentsChanged()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete comment')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Top Perforated Ticket Stub Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/90 dark:bg-zinc-900">
          <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-mono text-xs font-bold">
              <Ticket className="w-3 h-3" />
              #{task.ticketNumber || task.id.slice(0, 6).toUpperCase()}
            </span>
            <TicketBarcode
              code={task.ticketNumber || task.id}
              bars={16}
              height="h-4"
              className="hidden sm:inline-flex"
            />
            <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${typeMeta.badge}`}>
              {typeMeta.label}
            </span>
            {sla.label && (
              <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${sla.className}`}>
                {sla.label}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDeleteTask(task.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              title="Delete ticket"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Delete</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Two-Pane Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Pane: Subject, Description, Cover, Activity Thread */}
          <div className="lg:col-span-8 p-6 space-y-6 lg:border-r border-zinc-200/80 dark:border-zinc-800">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                Subject
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => {
                  if (title.trim() && title.trim() !== task.title) {
                    onUpdateTask(task.id, { title: title.trim() })
                  }
                }}
                className="w-full text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 bg-transparent border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 focus:border-blue-500 rounded-xl px-2 py-1 -mx-2 outline-hidden transition-colors"
              />
            </div>

            {/* Archived Banner */}
            {task.archivedAt && (
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs text-emerald-900 dark:text-emerald-200">
                  <p className="font-bold">Resolved &amp; Archived</p>
                  <p>Archived on {new Date(task.archivedAt).toLocaleString()}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onMoveTask(task.id, 'todo', 0)}
                  className="shrink-0 px-3 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-emerald-800 dark:text-emerald-300 cursor-pointer"
                >
                  Restore to Open
                </button>
              </div>
            )}

            {/* Active On Hold Banner */}
            {task.status === 'on-hold' && (
              <div className="rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 text-xs text-amber-900 dark:text-amber-200">
                  <p className="font-bold">Ticket is On Hold</p>
                  {task.onHoldReason && <p>Reason: {task.onHoldReason}</p>}
                  {task.onHoldUntil && (
                    <p>
                      Scheduled until <span className="font-semibold">{new Date(task.onHoldUntil).toLocaleString()}</span>
                      {' → auto-moves to '}
                      <span className="font-semibold">
                        {task.onHoldNextStatus === 'todo'
                          ? 'Open'
                          : task.onHoldNextStatus === 'completed'
                            ? 'Resolved'
                            : 'In Progress'}
                      </span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRequestOnHold(task, 0)}
                  className="shrink-0 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-amber-800 dark:text-amber-300 cursor-pointer"
                >
                  Edit Hold
                </button>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => {
                  if (description !== (task.description || '')) {
                    onUpdateTask(task.id, { description })
                  }
                }}
                placeholder="Describe the issue, request scope, or reproduction steps..."
                className="w-full p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 text-sm text-zinc-800 dark:text-zinc-200 outline-hidden focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 resize-y"
              />
            </div>

            {/* Optional Attachment / Cover Preview */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Screenshot / Cover Attachment
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>{task.coverImage ? 'Replace' : 'Upload'}</span>
                </button>
              </div>
              {task.coverImage && (
                <div className="relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                  <img src={task.coverImage} alt="Ticket attachment" className="w-full max-h-56 object-cover" />
                  <button
                    type="button"
                    onClick={() => onUpdateTask(task.id, { coverImage: null })}
                    className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-zinc-900/75 text-white text-[11px] font-semibold hover:bg-rose-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Live Comments / Conversation Thread */}
            <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-zinc-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                  Conversation & Notes ({comments.length})
                </h4>
              </div>

              {loadingDetail ? (
                <div className="flex items-center gap-2 text-xs text-zinc-500 py-3">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Loading conversation...</span>
                </div>
              ) : comments.length === 0 ? (
                <p className="text-xs text-zinc-400 dark:text-zinc-500 py-2">
                  No notes recorded yet. Add an internal update or reply below.
                </p>
              ) : (
                <div className="space-y-3">
                  {comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700 text-[10px] font-bold flex items-center justify-center text-zinc-700 dark:text-zinc-200">
                            {(comment.author?.name || comment.author?.username || 'A').slice(0, 2).toUpperCase()}
                          </span>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {comment.author?.name || comment.author?.username || 'Team Member'}
                          </span>
                          <span className="text-[11px] text-zinc-400">
                            {comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ''}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          className="p-1 text-zinc-400 hover:text-rose-500 cursor-pointer"
                          title="Delete note"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                        {comment.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a note or status update..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={postingComment || !newComment.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer disabled:opacity-50"
                >
                  {postingComment ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>

          {/* Right Pane: ManageEngine Ticket Properties */}
          <div className="lg:col-span-4 p-6 bg-zinc-50/60 dark:bg-zinc-950/40 space-y-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Ticket Properties
            </h4>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Status</label>
              <select
                value={task.status}
                onChange={(e) => {
                  if (e.target.value === 'on-hold') {
                    onRequestOnHold(task, 0)
                  } else {
                    onMoveTask(task.id, e.target.value, 0)
                  }
                }}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-800 dark:text-zinc-200 outline-hidden focus:border-blue-500"
              >
                {STATUS_COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Priority</label>
              <select
                value={task.priority}
                onChange={(e) => onUpdateTask(task.id, { priority: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-hidden ${pTheme.badge}`}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Request Type</label>
              <select
                value={task.ticketType || 'task'}
                onChange={(e) => onUpdateTask(task.id, { ticketType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 outline-hidden focus:border-blue-500"
              >
                <option value="incident">Incident</option>
                <option value="service-request">Service Request</option>
                <option value="change">Change</option>
                <option value="task">Task</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Category</label>
              <select
                value={task.category || 'General'}
                onChange={(e) => onUpdateTask(task.id, { category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 outline-hidden focus:border-blue-500"
              >
                {TICKET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-500 mb-1">
                Assigned Technician
              </label>
              <select
                value={task.assignee?.id || ''}
                onChange={(e) =>
                  onUpdateTask(task.id, {
                    assigneeId: e.target.value || null,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 outline-hidden focus:border-blue-500"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name || u.username}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1 text-[11px] font-semibold text-zinc-500 mb-1">
                <Clock className="w-3 h-3" />
                <span>SLA Due Date</span>
              </label>
              <input
                type="date"
                value={toDateInputValue(task.slaDueAt || task.rawDueDate)}
                onChange={(e) =>
                  onUpdateTask(task.id, {
                    slaDueAt: e.target.value ? `${e.target.value}T17:00:00Z` : null,
                    dueDate: e.target.value || null,
                    dueDateLabel: e.target.value || null,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-800 dark:text-zinc-200 outline-hidden focus:border-blue-500"
              />
            </div>

            <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                <User className="w-3 h-3" />
                <span>Requester</span>
              </div>
              <input
                type="text"
                defaultValue={task.requesterName || ''}
                onBlur={(e) => {
                  if (e.target.value !== (task.requesterName || '')) {
                    onUpdateTask(task.id, { requesterName: e.target.value || null })
                  }
                }}
                placeholder="Requester name"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-800 dark:text-zinc-200 outline-hidden focus:border-blue-500"
              />
              <input
                type="email"
                defaultValue={task.requesterEmail || ''}
                onBlur={(e) => {
                  if (e.target.value !== (task.requesterEmail || '')) {
                    onUpdateTask(task.id, { requesterEmail: e.target.value || null })
                  }
                }}
                placeholder="requester@company.com"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-800 dark:text-zinc-200 outline-hidden focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
