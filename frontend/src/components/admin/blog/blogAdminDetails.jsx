import React, { useState, useRef } from 'react'
import {
  ArrowLeft,
  Edit2,
  Trash2,
  ExternalLink,
  Loader2,
  Check,
  X,
  Upload,
  Plus,
  Image as ImageIcon,
  Calendar,
  Clock,
  User,
  Quote,
  Heading2,
  Heading3,
  AlignLeft,
  MoveUp,
  MoveDown,
  Sparkles,
} from 'lucide-react'
import { RemoteImage } from '@/components/user/shared'
import { useToast } from '@/context/toastContext'
import BlogDetailsQuote from '@/components/user/blog/blogDetails/blogDetailsQuote'
import BlogDetailsContent from '@/components/user/blog/blogDetails/blogDetailsContent'

/** Inline editable text or textarea wrapper with pencil toggle */
function InlineEditableField({
  label,
  value,
  onSave,
  type = 'text',
  rows = 3,
  placeholder = 'Click edit to set text...',
  className = '',
  displayClassName = '',
  emptyText = 'Not specified',
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(value || '')
  const [isSaving, setIsSaving] = useState(false)

  const handleStartEdit = () => {
    setDraft(value || '')
    setIsEditing(true)
  }

  const handleCancel = () => {
    setDraft(value || '')
    setIsEditing(false)
  }

  const handleCommit = async () => {
    setIsSaving(true)
    try {
      await onSave(draft)
      setIsEditing(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className={`group/field relative ${className}`}>
      {label && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {label}
          </span>
          {!isEditing && (
            <button
              type="button"
              onClick={handleStartEdit}
              className="opacity-0 group-hover/field:opacity-100 transition-opacity inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              <Edit2 className="w-3 h-3" />
              <span>Edit</span>
            </button>
          )}
        </div>
      )}

      {isEditing ? (
        <div className="space-y-2 mt-1">
          {type === 'textarea' ? (
            <textarea
              rows={rows}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-zinc-900 border-2 border-emerald-500 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden shadow-xs resize-y"
              autoFocus
            />
          ) : (
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-zinc-900 border-2 border-emerald-500 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden shadow-xs"
              autoFocus
            />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCommit}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
              <span>Save</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCancel}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={handleStartEdit}
          title="Click to edit inline"
          className={`cursor-pointer rounded-xl p-1 -m-1 transition-colors hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 hover:ring-1 hover:ring-emerald-400/30 ${displayClassName}`}
        >
          {value ? (
            <span>{value}</span>
          ) : (
            <span className="italic text-zinc-400 dark:text-zinc-500">{emptyText}</span>
          )}
        </div>
      )}
    </div>
  )
}

export default function BlogAdminDetails({
  blog,
  onBack,
  onUpdateBlog,
  onDelete,
  onToggleStatus,
  isDeleting = false,
}) {
  const toast = useToast()
  const fileInputRef = useRef(null)
  const [isUploading, setIsUploading] = useState(false)
  const [editingSectionIndex, setEditingSectionIndex] = useState(null)

  if (!blog) return null

  const sections = Array.isArray(blog.sections) ? blog.sections : []

  const formattedDate = blog.createdAt
    ? new Date(blog.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recent'

  // Cover image upload handler
  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const reader = new FileReader()
      reader.onload = async () => {
        const base64 = reader.result
        await onUpdateBlog({ coverImage: base64 })
        toast.success('Cover Image Updated', 'Article cover has been updated.')
      }
      reader.readAsDataURL(file)
    } catch (err) {
      toast.error?.('Failed to upload cover image')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Section manipulation
  const handleAddSection = async (type) => {
    let newBlock = {}
    if (type === 'heading2') {
      newBlock = { type: 'heading2', text: 'New Section Heading' }
    } else if (type === 'heading3') {
      newBlock = { type: 'heading3', text: 'Sub-heading Topic' }
    } else if (type === 'paragraph') {
      newBlock = {
        type: 'paragraph',
        text: 'Enter paragraph content here. You can highlight **bold text** with double asterisks.',
      }
    } else if (type === 'quote') {
      newBlock = {
        type: 'quote',
        text: 'Enter an inspiring quote or key architectural takeaway here...',
        author: blog.authorName || 'Grove Author',
      }
    }

    const updated = [...sections, newBlock]
    await onUpdateBlog({ sections: updated })
    setEditingSectionIndex(updated.length - 1)
  }

  const handleUpdateSectionContent = async (index, field, value) => {
    const updated = [...sections]
    updated[index] = { ...updated[index], [field]: value }
    await onUpdateBlog({ sections: updated })
  }

  const handleRemoveSection = async (index) => {
    if (!window.confirm('Delete this section block?')) return
    const updated = sections.filter((_, i) => i !== index)
    await onUpdateBlog({ sections: updated })
    if (editingSectionIndex === index) setEditingSectionIndex(null)
  }

  const handleMoveSection = async (index, direction) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= sections.length) return
    const updated = [...sections]
    const temp = updated[index]
    updated[index] = updated[targetIndex]
    updated[targetIndex] = temp
    await onUpdateBlog({ sections: updated })
    if (editingSectionIndex === index) setEditingSectionIndex(targetIndex)
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20 animate-in fade-in duration-200">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleCoverUpload}
        className="hidden"
      />

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 rounded-xl transition-colors cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Articles</span>
          </button>

          <span className="text-zinc-300 dark:text-zinc-700">|</span>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
              {blog.category || 'Technology'}
            </span>

            <button
              type="button"
              onClick={() => onToggleStatus(blog)}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                blog.status === 'published'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {blog.status === 'published' ? '● Live Published' : '○ Draft Mode'}
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {blog.slug && (
            <a
              href={`#blog - ${blog.title}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 rounded-xl transition-colors cursor-pointer shadow-2xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Live View</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>Change Cover</span>
          </button>

          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onDelete(blog.id, blog.title)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 border border-rose-200/80 dark:border-rose-900/60 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Helper Banner */}
      <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-800 border border-zinc-800 shadow-xs">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-medium">
            Live Inline Editing Active — Click on any title, summary, author details, or section blocks to edit directly in-place.
          </span>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">
          Slug: #{blog.slug}
        </span>
      </div>

      {/* Main Real Article Presentation Canvas */}
      <article className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 sm:p-10 lg:p-12 shadow-xs space-y-10">
        
        {/* Article Meta Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <InlineEditableField
              label=""
              value={blog.category}
              onSave={(val) => onUpdateBlog({ category: val })}
              type="text"
              displayClassName="px-2.5 py-0.5 rounded-full font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300"
            />
            <span>•</span>
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span>{formattedDate}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <InlineEditableField
                label=""
                value={blog.readTime}
                onSave={(val) => onUpdateBlog({ readTime: val })}
                type="text"
                displayClassName="font-medium"
              />
            </div>
          </div>

          {/* Title */}
          <InlineEditableField
            label="Article Title"
            value={blog.title}
            onSave={(val) => onUpdateBlog({ title: val })}
            type="text"
            displayClassName="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight"
          />

          {/* Summary */}
          <InlineEditableField
            label="Executive Summary"
            value={blog.summary}
            onSave={(val) => onUpdateBlog({ summary: val })}
            type="textarea"
            rows={2}
            displayClassName="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed italic"
          />

          {/* Author Card Info */}
          <div className="flex items-center gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            {blog.authorAvatar ? (
              <img
                src={blog.authorAvatar}
                alt=""
                className="w-11 h-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-zinc-100 dark:bg-zinc-800 grid place-items-center text-zinc-500">
                <User className="w-5 h-5" />
              </div>
            )}
            <div className="space-y-0.5">
              <InlineEditableField
                label=""
                value={blog.authorName}
                onSave={(val) => onUpdateBlog({ authorName: val })}
                type="text"
                displayClassName="text-sm font-bold text-zinc-900 dark:text-zinc-100"
              />
              <InlineEditableField
                label=""
                value={blog.authorRole}
                onSave={(val) => onUpdateBlog({ authorRole: val })}
                type="text"
                displayClassName="text-xs text-zinc-500 dark:text-zinc-400"
              />
            </div>
          </div>
        </div>

        {/* Hero Cover Image */}
        <div className="relative rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
          <div className="relative aspect-16/9 sm:aspect-21/9 w-full overflow-hidden">
            {blog.coverImage ? (
              <RemoteImage
                src={blog.coverImage}
                alt={blog.title}
                className="size-full object-cover"
              />
            ) : (
              <div className="size-full flex flex-col items-center justify-center text-zinc-400 text-sm gap-2 bg-zinc-100 dark:bg-zinc-800/80">
                <ImageIcon className="w-10 h-10 opacity-40" />
                <span>No cover image uploaded</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Cover Image</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 dark:bg-zinc-900/90 text-zinc-800 dark:text-zinc-200 backdrop-blur-md shadow-md hover:bg-white dark:hover:bg-zinc-900 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-600" />
            <span>Replace Photo</span>
          </button>
        </div>

        {/* Article Body Sections (Interactive Block Editor) */}
        <div className="space-y-6 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Article Content Blocks
            </h3>
            
            {/* Add Block Toolbar */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleAddSection('heading2')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                <Heading2 className="w-3.5 h-3.5" />
                <span>Heading</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddSection('paragraph')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                <AlignLeft className="w-3.5 h-3.5" />
                <span>Paragraph</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddSection('quote')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                <Quote className="w-3.5 h-3.5" />
                <span>Quote</span>
              </button>
            </div>
          </div>

          {/* Render Sections */}
          <div className="space-y-4">
            {sections.map((sec, idx) => {
              const isSelected = editingSectionIndex === idx

              return (
                <div
                  key={idx}
                  className={`group/sec relative p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10 shadow-xs'
                      : 'border-zinc-200/80 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  {/* Block Controls Header */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Block #{idx + 1} — {sec.type}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveSection(idx, -1)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 disabled:opacity-30 cursor-pointer"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveSection(idx, 1)}
                        disabled={idx === sections.length - 1}
                        title="Move Down"
                        className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 disabled:opacity-30 cursor-pointer"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSection(idx)}
                        title="Delete block"
                        className="p-1 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Section Content Editing */}
                  {sec.type === 'heading2' && (
                    <InlineEditableField
                      label=""
                      value={sec.text}
                      onSave={(val) => handleUpdateSectionContent(idx, 'text', val)}
                      type="text"
                      displayClassName="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100"
                    />
                  )}

                  {sec.type === 'heading3' && (
                    <InlineEditableField
                      label=""
                      value={sec.text}
                      onSave={(val) => handleUpdateSectionContent(idx, 'text', val)}
                      type="text"
                      displayClassName="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100"
                    />
                  )}

                  {sec.type === 'paragraph' && (
                    <InlineEditableField
                      label=""
                      value={sec.text}
                      onSave={(val) => handleUpdateSectionContent(idx, 'text', val)}
                      type="textarea"
                      rows={3}
                      displayClassName="text-base text-zinc-700 dark:text-zinc-300 leading-relaxed"
                    />
                  )}

                  {sec.type === 'quote' && (
                    <div className="space-y-2 border-l-2 border-emerald-500 pl-4 py-1">
                      <InlineEditableField
                        label="Quote Text"
                        value={sec.text}
                        onSave={(val) => handleUpdateSectionContent(idx, 'text', val)}
                        type="textarea"
                        rows={2}
                        displayClassName="text-base sm:text-lg italic font-serif text-zinc-800 dark:text-zinc-200"
                      />
                      <InlineEditableField
                        label="Attribution / Author"
                        value={sec.author}
                        onSave={(val) => handleUpdateSectionContent(idx, 'author', val)}
                        type="text"
                        displayClassName="text-xs font-semibold text-zinc-500 dark:text-zinc-400"
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

      </article>
    </div>
  )
}

