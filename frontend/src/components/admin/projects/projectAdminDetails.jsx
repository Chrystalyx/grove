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
  Layers,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Save,
  Languages,
  RefreshCw,
} from 'lucide-react'
import { RemoteImage } from '@/components/user/shared'
import { useToast } from '@/context/toastContext'
import { projectService } from '@/services/index'

/** Helper for **bold** text in results */
function RichText({ text }) {
  if (!text) return null
  return text.split('**').map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-emerald-600 dark:text-emerald-400">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

/** Inline editable text or textarea wrapper with pencil toggle */
function InlineEditableField({
  label,
  value,
  onSave,
  type = 'text', // 'text' | 'textarea'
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

export default function ProjectAdminDetails({
  project,
  onBack,
  onUpdateProject, // (partialPayload) => Promise<void>
  onDelete,
  onToggleStatus,
  isDeleting = false,
}) {
  const toast = useToast()
  const fileInputRef = useRef(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [editLang, setEditLang] = useState('id')
  const [isTranslating, setIsTranslating] = useState(false)
  const [localTranslations, setLocalTranslations] = useState(null)

  if (!project) return null

  const activeTranslations =
    localTranslations && localTranslations.projectId === project.id
      ? localTranslations.data
      : project.translations && typeof project.translations === 'object'
        ? project.translations
        : {}

  const langBlock = activeTranslations[editLang] || {}
  const saveField = (partial) => onUpdateProject({ ...partial, editLang })
  const localized = (key) =>
    editLang === 'en' && langBlock[key] !== undefined && langBlock[key] !== null && langBlock[key] !== ''
      ? langBlock[key]
      : editLang === 'id' && langBlock[key] !== undefined && langBlock[key] !== null && langBlock[key] !== ''
        ? langBlock[key]
        : project[key]

  const triggerAutoTranslate = async (nextLang, force = false) => {
    const block = activeTranslations[nextLang] || {}
    const hasContent = ['description', 'challenge', 'solution', 'services'].some((k) => {
      const v = block[k]
      return typeof v === 'string' && v.trim().length > 0
    })
    if (hasContent && !force) return

    setIsTranslating(true)
    try {
      const res = await projectService.translateProject(project.id, nextLang, force)
      const payload = res?.data || res
      const updatedProj = payload?.project
      if (updatedProj?.translations) {
        setLocalTranslations({ projectId: project.id, data: updatedProj.translations })
      }
      if (payload?.translated) {
        toast.success?.(`Translated to ${nextLang.toUpperCase()} (title kept shared)`)
      } else if (payload?.skippedReason) {
        toast.error?.(payload.skippedReason)
      }
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Auto-translate failed')
    } finally {
      setIsTranslating(false)
    }
  }

  const handleSwitchLang = (nextLang) => {
    setEditLang(nextLang)
    if (nextLang !== editLang) {
      triggerAutoTranslate(nextLang, false)
    }
  }

  // Ensure normalized gallery images array
  const gallery = Array.isArray(project.galleryImages) ? project.galleryImages : []
  const allImages = [
    ...(project.coverImage ? [project.coverImage] : []),
    ...gallery.filter((img) => img !== project.coverImage),
  ]

  const processList = Array.isArray(localized('process')) ? localized('process') : []
  const featuresList = Array.isArray(localized('features')) ? localized('features') : []

  // Handler for uploading new project image(s)
  const handleImageFileChange = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    setIsUploading(true)
    try {
      const readAsDataUrl = (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(file)
        })

      const newBase64Images = await Promise.all(files.map(readAsDataUrl))
      
      // First image becomes coverImage if none exists, rest added to gallery
      const updatedCover = project.coverImage || newBase64Images[0]
      const updatedGallery = Array.from(new Set([...gallery, ...newBase64Images]))

      await onUpdateProject({
        coverImage: updatedCover,
        galleryImages: updatedGallery,
      })

      toast.success('Images Uploaded', `${files.length} project image(s) saved successfully.`)
    } catch (err) {
      toast.error?.('Failed to upload image')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Set selected gallery image as primary cover image
  const handleSetAsCover = async (imgUrl) => {
    try {
      await onUpdateProject({ coverImage: imgUrl })
      toast.success('Cover Updated', 'Selected image is now the primary hero cover.')
    } catch (err) {
      toast.error?.('Failed to update cover image')
    }
  }

  // Remove image from project
  const handleRemoveImage = async (imgUrl) => {
    if (!window.confirm('Remove this image from project?')) return
    try {
      const newGallery = gallery.filter((item) => item !== imgUrl)
      const newCover =
        project.coverImage === imgUrl ? (newGallery[0] || null) : project.coverImage

      await onUpdateProject({
        coverImage: newCover,
        galleryImages: newGallery,
      })
      toast.success('Image Removed', 'Project gallery updated.')
      if (activeImageIndex >= allImages.length - 1) {
        setActiveImageIndex(Math.max(0, allImages.length - 2))
      }
    } catch (err) {
      toast.error?.('Failed to remove image')
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20 animate-in fade-in duration-200">
      {/* Hidden file input for uploading one or multiple images */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleImageFileChange}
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
            <span>Back to Projects</span>
          </button>

          <span className="text-zinc-300 dark:text-zinc-700">|</span>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
              {project.category || 'Development'}
            </span>

            <button
              type="button"
              onClick={() => onToggleStatus(project)}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                project.status === 'published'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {project.status === 'published' ? '● Live Published' : '○ Draft Mode'}
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[11px] font-bold">
            <Languages className="w-3.5 h-3.5 text-zinc-400 ml-1" />
            <button
              type="button"
              onClick={() => handleSwitchLang('id')}
              disabled={isTranslating}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors disabled:opacity-60 ${
                editLang === 'id'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-2xs'
                  : 'text-zinc-500'
              }`}
              title="Edit/view Indonesian content (Title stays shared)"
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLang('en')}
              disabled={isTranslating}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors disabled:opacity-60 ${
                editLang === 'en'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-2xs'
                  : 'text-zinc-500'
              }`}
              title="Edit/view English content (Title stays shared)"
            >
              EN
            </button>
            <button
              type="button"
              disabled={isTranslating}
              onClick={() => triggerAutoTranslate(editLang, true)}
              title={`Re-translate ${editLang.toUpperCase()} via 9Router`}
              className="p-1 rounded-lg text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer disabled:opacity-50"
            >
              {isTranslating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          {project.slug && (
            <a
              href={`#project/${project.slug}`}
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
            <span>Upload Images</span>
          </button>

          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onDelete(project.id, project.title)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 border border-rose-200/80 dark:border-rose-900/60 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Interactive Helper Banner */}
      <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-800 border border-zinc-800 shadow-xs">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-medium">
            Live Inline Editing Active — Hover on any text, title, or image to edit directly in-place.
          </span>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">
          Order Index: #{project.orderIndex || 0}
        </span>
      </div>

      {/* Main Real Presentation Canvas */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 sm:p-10 lg:p-14 shadow-xs space-y-14">
        
        {/* Header Section: Title & Description (Inline Editable) */}
        <div className="space-y-4 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-900/50">
            <span>Project Case Study</span>
            <span>•</span>
            <span className="font-mono">#{project.slug}</span>
          </div>

          <InlineEditableField
            label="Project Title (Shared ID / EN)"
            value={project.title}
            onSave={(val) => onUpdateProject({ title: val })}
            type="text"
            displayClassName="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight"
          />

          <InlineEditableField
            label={`Overview Description (${editLang.toUpperCase()})`}
            value={localized('description')}
            onSave={(val) => saveField({ description: val })}
            type="textarea"
            rows={3}
            displayClassName="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed"
          />
        </div>

        {/* Cover Gallery & Floating Facts Card */}
        <div className="space-y-4">
          <div className="relative rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 group/gallery">
            <div className="relative aspect-16/9 sm:aspect-21/9 w-full overflow-hidden">
              {allImages.length > 0 ? (
                <RemoteImage
                  src={allImages[activeImageIndex] || allImages[0]}
                  alt={project.title}
                  className="size-full object-cover transition-all duration-300"
                />
              ) : (
                <div className="size-full flex flex-col items-center justify-center text-zinc-400 text-sm gap-2 bg-zinc-100 dark:bg-zinc-800/80">
                  <ImageIcon className="w-10 h-10 opacity-40" />
                  <span>No hero cover images uploaded yet</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-xl cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload First Image</span>
                  </button>
                </div>
              )}

              {/* Upload Button Overlay right on the Hero Media */}
              <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload additional images to this project"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 dark:bg-zinc-900/90 text-zinc-800 dark:text-zinc-200 backdrop-blur-md shadow-md hover:bg-white dark:hover:bg-zinc-900 transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Add / Upload Photos</span>
                </button>
              </div>

              {/* Carousel Arrows if multiple images */}
              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length)
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm text-zinc-800 dark:text-zinc-200 shadow-md hover:bg-white transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev + 1) % allImages.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm text-zinc-800 dark:text-zinc-200 shadow-md hover:bg-white transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Floating Key Facts (Inline Editable) */}
            <div className="p-6 md:absolute md:bottom-6 md:right-6 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-2xl md:max-w-xs w-full border border-zinc-200/80 dark:border-zinc-800 shadow-xl space-y-3 z-10">
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5" />
                <span>Project Snapshot</span>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <InlineEditableField
                  label="Client"
                  value={project.client}
                  onSave={(val) => onUpdateProject({ client: val })}
                  type="text"
                  displayClassName="font-semibold text-zinc-900 dark:text-zinc-100"
                />

                <InlineEditableField
                  label={`Industry (${editLang.toUpperCase()})`}
                  value={localized('industry')}
                  onSave={(val) => saveField({ industry: val })}
                  type="text"
                  displayClassName="font-semibold text-zinc-900 dark:text-zinc-100"
                />

                <InlineEditableField
                  label={`Duration (${editLang.toUpperCase()})`}
                  value={localized('duration')}
                  onSave={(val) => saveField({ duration: val })}
                  type="text"
                  displayClassName="font-semibold text-zinc-900 dark:text-zinc-100"
                />

                <InlineEditableField
                  label={`Services (${editLang.toUpperCase()})`}
                  value={localized('services')}
                  onSave={(val) => saveField({ services: val })}
                  type="text"
                  displayClassName="font-semibold text-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>
          </div>

          {/* Project Gallery Thumbnails Tray & Quick Cover Selector */}
          {allImages.length > 0 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-14 rounded-xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 flex flex-col items-center justify-center text-zinc-400 hover:text-emerald-600 hover:border-emerald-500 transition-colors shrink-0 cursor-pointer"
                title="Add more photos"
              >
                <Plus className="w-4 h-4" />
                <span className="text-[10px] font-medium">Add</span>
              </button>

              {allImages.map((imgUrl, i) => {
                const isCover = project.coverImage === imgUrl
                const isSelected = activeImageIndex === i

                return (
                  <div
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    className={`group/thumb relative w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'border-zinc-200 dark:border-zinc-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <RemoteImage src={imgUrl} alt="" className="size-full object-cover" />
                    
                    {/* Badge Cover */}
                    {isCover && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8px] font-bold bg-emerald-600 text-white">
                        Cover
                      </span>
                    )}

                    {/* Actions on Thumb hover */}
                    <div className="absolute inset-0 bg-zinc-950/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                      {!isCover && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleSetAsCover(imgUrl)
                          }}
                          title="Set as Main Cover"
                          className="p-1 rounded bg-white text-zinc-900 hover:bg-emerald-500 hover:text-white transition-colors"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveImage(imgUrl)
                        }}
                        title="Delete this photo"
                        className="p-1 rounded bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Overview: The Challenge & The Solution (Inline Editable) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              The Challenge:
            </h3>
            <InlineEditableField
              value={localized('challenge')}
              onSave={(val) => saveField({ challenge: val })}
              type="textarea"
              rows={4}
              placeholder="Describe the challenges faced..."
              displayClassName="text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400"
              emptyText="No challenge description provided. Click here to edit."
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              The Solution:
            </h3>
            <InlineEditableField
              value={localized('solution')}
              onSave={(val) => saveField({ solution: val })}
              type="textarea"
              rows={4}
              placeholder="Describe the solution engineered..."
              displayClassName="text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400"
              emptyText="No solution description provided. Click here to edit."
            />
          </div>
        </div>

        {/* Design & Development Process + Key Features (Synced with User ProjectOverview) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              Design & Development Process:
            </h3>
            <p className="text-xs text-zinc-400">
              Format: One step per line.
            </p>
            <InlineEditableField
              value={processList.join('\n')}
              onSave={(val) => {
                const nextProcess = val.split('\n').map((p) => p.trim()).filter(Boolean)
                return saveField({ process: nextProcess })
              }}
              type="textarea"
              rows={4}
              placeholder="Discovery & Research&#10;Wireframes & Prototyping&#10;Architecture & Build&#10;Testing & Deployment"
              displayClassName="whitespace-pre-line text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400"
              emptyText="No process steps recorded. Click here to edit."
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              Key Features We Designed:
            </h3>
            <p className="text-xs text-zinc-400">
              Format: One feature per line.
            </p>
            <InlineEditableField
              value={featuresList.join('\n')}
              onSave={(val) => {
                const nextFeatures = val.split('\n').map((f) => f.trim()).filter(Boolean)
                return saveField({ features: nextFeatures })
              }}
              type="textarea"
              rows={4}
              placeholder="Smart Workflow Builder&#10;Cross-Platform Integrations&#10;Real-Time Telemetry & Monitoring"
              displayClassName="whitespace-pre-line text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400"
              emptyText="No key features recorded. Click here to edit."
            />
          </div>
        </div>
      </div>
    </div>
  )
}
