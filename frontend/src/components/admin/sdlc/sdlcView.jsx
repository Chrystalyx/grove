import React, { useState, useMemo, useEffect } from 'react'
import {
  Plus,
  ExternalLink,
  Trash2,
  FileText,
  CheckSquare,
  Link2,
  ShieldCheck,
  Briefcase,
  Code2,
  Users,
  Loader2,
  Layers,
  CalendarPlus,
  Search,
  BookOpen,
  Scale,
  Rocket,
  Save,
  Printer,
} from 'lucide-react'
import { sdlcService, userService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useToast } from '@/context/toastContext'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'
import SdlcPipelineBanner from './SdlcPipelineBanner'
import SdlcOverviewGrid from './SdlcOverviewGrid'
import PhaseWidgets from './PhaseWidgets'
import DetailDrawer from './primitives/DetailDrawer'
import StatusBadge from './primitives/StatusBadge'
import SdlcPdfPreviewModal from './sdlcPdfPreviewModal'

const TRACK_META = {
  technical: {
    label: 'Technical',
    icon: Code2,
    badge:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/50',
  },
  'non-technical': {
    label: 'Non-Technical',
    icon: Users,
    badge:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800/50',
  },
  'non-it': {
    label: 'Non-IT / Business',
    icon: Briefcase,
    badge:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50',
  },
}

const DOC_TYPE_ICONS = {
  document: FileText,
  checklist: CheckSquare,
  link: Link2,
  signoff: ShieldCheck,
}

const EMPTY_DOC_FORM = {
  title: '',
  track: 'non-technical',
  docType: 'document',
  status: 'draft',
  externalUrl: '',
  content: '',
  ownerId: '',
}

export default function SdlcView({ workspace, onOpenTicketBoard = () => {} }) {
  const toast = useToast()
  const [activeView, setActiveView] = useState('overview')
  const [trackFilter, setTrackFilter] = useState('all')
  const [docStatusFilter, setDocStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [usersList, setUsersList] = useState([])
  const [initializing, setInitializing] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [syncingCalendar, setSyncingCalendar] = useState(false)
  const [draftingProject, setDraftingProject] = useState(false)
  const [draftingBlog, setDraftingBlog] = useState(false)

  // Right-side Detail Drawer state for Documents
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingDoc, setEditingDoc] = useState(null)
  const [docForm, setDocForm] = useState(EMPTY_DOC_FORM)
  const [savingDoc, setSavingDoc] = useState(false)
  const [pdfPreview, setPdfPreview] = useState(null)

  // Local drafts for Phase summary notes & sign-off
  const [notesDraft, setNotesDraft] = useState('')
  const [signOffDraft, setSignOffDraft] = useState('')

  const {
    data: apiData,
    loading,
    error,
    refetch,
  } = useApi(() => sdlcService.getWorkspaceSdlc(workspace.id), {
    deps: [workspace.id],
  })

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

  const sdlc = apiData?.data || apiData
  const phases = useMemo(() => (Array.isArray(sdlc?.phases) ? sdlc.phases : []), [sdlc])
  const summary = sdlc?.summary || {
    totalPhases: 0,
    completedPhases: 0,
    progressPercent: 0,
    totalDocuments: 0,
    approvedDocuments: 0,
    byTrack: { technical: 0, 'non-technical': 0, 'non-it': 0 },
    byDocStatus: { draft: 0, 'in-review': 0, approved: 0 },
  }
  const invoicesSummary = sdlc?.invoicesSummary || {
    count: 0,
    totalBilled: 0,
    totalPaid: 0,
    totalPending: 0,
  }
  const tasksTelemetry = sdlc?.tasksTelemetry || {
    total: 0,
    open: 0,
    inProgress: 0,
    onHold: 0,
    resolved: 0,
    activeCount: 0,
    overdueSlaCount: 0,
    byPriority: {},
    byType: {},
  }
  const timeline = useMemo(() => (Array.isArray(sdlc?.timeline) ? sdlc.timeline : []), [sdlc])
  const healthScores = useMemo(
    () => (Array.isArray(sdlc?.healthScores) ? sdlc.healthScores : []),
    [sdlc]
  )
  const calendarEvents = useMemo(
    () => (Array.isArray(sdlc?.calendarEvents) ? sdlc.calendarEvents : []),
    [sdlc]
  )

  const activePhase = useMemo(() => {
    if (activeView === 'overview' || phases.length === 0) return null
    return phases.find((p) => p.id === activeView) || null
  }, [phases, activeView])

  const linkedCalendarEvent = useMemo(() => {
    if (!activePhase) return null
    return calendarEvents.find((ev) => ev.sdlcPhaseId === activePhase.id) || null
  }, [activePhase, calendarEvents])

  useEffect(() => {
    setNotesDraft(activePhase?.summaryNotes || '')
    setSignOffDraft(activePhase?.signOffBy || '')
  }, [activePhase?.id, activePhase?.summaryNotes, activePhase?.signOffBy])

  const filteredDocs = useMemo(() => {
    const docs = Array.isArray(activePhase?.documents) ? activePhase.documents : []
    const q = searchQuery.trim().toLowerCase()
    return docs.filter((d) => {
      if (trackFilter !== 'all' && d.track !== trackFilter) return false
      if (docStatusFilter !== 'all' && d.status !== docStatusFilter) return false
      if (q) {
        const hay = `${d.title || ''} ${d.content || ''} ${d.docType || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [activePhase, trackFilter, docStatusFilter, searchQuery])

  const handleInitialize = async () => {
    setInitializing(true)
    try {
      await sdlcService.initializeWorkspaceSdlc(workspace.id)
      toast.success?.('Full 8-phase SDLC initialized for this workspace')
      setActiveView('overview')
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to initialize SDLC')
    } finally {
      setInitializing(false)
    }
  }

  const handleUpdatePhase = async (updates) => {
    if (!activePhase) return
    try {
      await sdlcService.updatePhase(activePhase.id, updates)
      toast.success?.('Phase updated')
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update phase')
    }
  }

  const handleUpdateMetrics = async (metricsPatch) => {
    if (!activePhase) return
    try {
      await sdlcService.updatePhase(activePhase.id, { metrics: metricsPatch })
      toast.success?.('Metrics saved')
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to save phase metrics')
    }
  }

  const handleSyncToCalendar = async () => {
    if (!activePhase) return
    if (!activePhase.targetDate) {
      toast.error?.('Set a Target Date on this phase before syncing to Calendar')
      return
    }
    setSyncingCalendar(true)
    try {
      await sdlcService.syncPhaseToCalendar(activePhase.id)
      toast.success?.(
        linkedCalendarEvent
          ? 'Calendar milestone updated'
          : 'Milestone added to Admin Calendar'
      )
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to sync milestone to Calendar')
    } finally {
      setSyncingCalendar(false)
    }
  }

  const handleDraftProject = async () => {
    setDraftingProject(true)
    try {
      const res = await sdlcService.draftProjectFromSdlc(workspace.id)
      const created = res?.data || res
      toast.success?.(`Draft portfolio case study "${created?.title || workspace.name}" created in Projects`)
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to create draft portfolio project')
    } finally {
      setDraftingProject(false)
    }
  }

  const handleDraftBlog = async () => {
    setDraftingBlog(true)
    try {
      const res = await sdlcService.draftBlogFromSdlc(workspace.id)
      const created = res?.data || res
      toast.success?.(`Draft retrospective "${created?.title || workspace.name}" created in Blog`)
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to create draft blog retrospective')
    } finally {
      setDraftingBlog(false)
    }
  }

  const openCreateDoc = () => {
    setEditingDoc(null)
    setDocForm({
      ...EMPTY_DOC_FORM,
      track: trackFilter === 'all' ? 'non-technical' : trackFilter,
    })
    setDrawerOpen(true)
  }

  const openEditDoc = (doc) => {
    setEditingDoc(doc)
    setDocForm({
      title: doc.title || '',
      track: doc.track || 'non-technical',
      docType: doc.docType || 'document',
      status: doc.status || 'draft',
      externalUrl: doc.externalUrl || '',
      content: doc.content || '',
      ownerId: doc.ownerId || '',
    })
    setDrawerOpen(true)
  }

  const handleSaveDoc = async (e) => {
    e.preventDefault()
    if (!activePhase || !docForm.title.trim()) return
    setSavingDoc(true)
    try {
      const payload = {
        ...docForm,
        title: docForm.title.trim(),
        externalUrl: docForm.externalUrl.trim() || null,
        ownerId: docForm.ownerId || null,
      }
      if (editingDoc) {
        await sdlcService.updateDocument(editingDoc.id, payload)
        toast.success?.('Document updated')
      } else {
        await sdlcService.createDocument(activePhase.id, payload)
        toast.success?.('Document added to phase')
      }
      setDrawerOpen(false)
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to save document')
    } finally {
      setSavingDoc(false)
    }
  }

  const handleQuickDocStatus = async (doc, nextStatus) => {
    try {
      await sdlcService.updateDocument(doc.id, { status: nextStatus })
      if (editingDoc?.id === doc.id) {
        setDocForm((prev) => ({ ...prev, status: nextStatus }))
      }
      toast.success?.(`Status changed to ${nextStatus}`)
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update status')
    }
  }

  const handleDeleteDoc = async (doc) => {
    try {
      await sdlcService.deleteDocument(doc.id)
      if (editingDoc?.id === doc.id) {
        setDrawerOpen(false)
        setEditingDoc(null)
      }
      toast.success?.('Document deleted')
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete document')
    }
  }

  const handleExportMarkdown = async () => {
    setExporting(true)
    try {
      const res = await sdlcService.exportDossier(workspace.id)
      const payload = res?.data || res
      const blob = new Blob([payload.markdown || ''], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = payload.filename || 'SDLC-Dossier.md'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      toast.success?.('SDLC dossier exported as Markdown')
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to export dossier')
    } finally {
      setExporting(false)
    }
  }

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(sdlc, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `SDLC-${workspace.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success?.('SDLC dossier exported as JSON')
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <LiquidWaveSpinner size="md" words={['Loading SDLC telemetry...', 'Syncing phases...']} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-6 text-sm text-rose-700 dark:text-rose-300">
        Failed to load workspace SDLC data.
      </div>
    )
  }

  if (!sdlc?.initialized) {
    return (
      <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-4">
        <span className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
          <Layers className="w-6 h-6" />
        </span>
        <div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            No SDLC Documentation Initialized
          </h3>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
            Initialize the complete 8-phase delivery lifecycle for{' '}
            <strong>{workspace.name}</strong> with structured starter documentation across{' '}
            <strong>Technical</strong>, <strong>Non-Technical</strong>, and{' '}
            <strong>Non-IT / Business</strong> tracks.
          </p>
        </div>
        <button
          type="button"
          onClick={handleInitialize}
          disabled={initializing}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs sm:text-sm font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer disabled:opacity-50"
        >
          {initializing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          <span>Initialize Full SDLC (8 Phases)</span>
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto pb-10">
      {/* Persistent Horizontal Master Pipeline Banner */}
      <SdlcPipelineBanner
        workspaceName={workspace.name}
        phases={phases}
        summary={summary}
        overdueSlaCount={tasksTelemetry.overdueSlaCount || 0}
        activeView={activeView}
        onSelectView={setActiveView}
        onExportMarkdown={handleExportMarkdown}
        onExportJson={handleExportJson}
        onPreviewDossierPdf={() => setPdfPreview({ mode: 'dossier' })}
        exporting={exporting}
      />

      {/* Executive Overview Dashboard */}
      {activeView === 'overview' && (
        <SdlcOverviewGrid
          summary={summary}
          invoicesSummary={invoicesSummary}
          tasksTelemetry={tasksTelemetry}
          timeline={timeline}
          healthScores={healthScores}
          onOpenTicketBoard={onOpenTicketBoard}
        />
      )}

      {/* Selected SDLC Phase Workspace */}
      {activePhase && (
        <div className="space-y-5">
          {/* Phase Header & Control Panel */}
          <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono font-semibold text-zinc-400 uppercase">
                    Phase {activePhase.phaseNumber} of {phases.length}
                  </span>
                  <StatusBadge status={activePhase.status} />
                  {linkedCalendarEvent && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Synced to Calendar ({linkedCalendarEvent.date})
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                  {activePhase.title}
                </h3>
                {activePhase.description && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-3xl">
                    {activePhase.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPdfPreview({ mode: 'phase', phase: activePhase })}
                  title="Preview, print, or download this phase report as PDF"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleSyncToCalendar}
                  disabled={syncingCalendar || !activePhase.targetDate}
                  title={
                    activePhase.targetDate
                      ? 'Sync phase target date to Admin Calendar'
                      : 'Set a Target Date first to sync'
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-45 cursor-pointer"
                >
                  {syncingCalendar ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CalendarPlus className="w-3.5 h-3.5" />
                  )}
                  <span>{linkedCalendarEvent ? 'Update Calendar' : 'Sync to Calendar'}</span>
                </button>
              </div>
            </div>

            {/* Phase 1 Canonical Legal Reference Links */}
            {activePhase.phaseNumber === 1 && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 px-3.5 py-2.5 text-xs">
                <Scale className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  Canonical Legal References:
                </span>
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Privacy Policy</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                <a
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Terms of Service</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            {/* Phase 8 Post-Launch Publishing Bridges */}
            {activePhase.phaseNumber === 8 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-emerald-900 dark:text-emerald-200">
                  <Rocket className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    <strong>Post-Launch Publishing:</strong> Turn this completed workspace into a
                    draft Portfolio Case Study or Engineering Retrospective blog post.
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDraftProject}
                    disabled={draftingProject}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {draftingProject ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Briefcase className="w-3.5 h-3.5" />
                    )}
                    <span>Draft Portfolio Case Study</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDraftBlog}
                    disabled={draftingBlog}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer disabled:opacity-50"
                  >
                    {draftingBlog ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <BookOpen className="w-3.5 h-3.5" />
                    )}
                    <span>Draft Blog Retrospective</span>
                  </button>
                </div>
              </div>
            )}

            {/* Metadata Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Status</label>
                <select
                  value={activePhase.status}
                  onChange={(e) => handleUpdatePhase({ status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-semibold outline-hidden focus:border-blue-500"
                >
                  <option value="not-started">Not Started</option>
                  <option value="in-progress">In Progress</option>
                  <option value="blocked">Blocked</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 mb-1">
                  Phase Owner
                </label>
                <select
                  value={activePhase.ownerId || ''}
                  onChange={(e) => handleUpdatePhase({ ownerId: e.target.value || null })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-blue-500"
                >
                  <option value="">Unassigned</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.username}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  value={activePhase.targetDate || ''}
                  onChange={(e) => handleUpdatePhase({ targetDate: e.target.value || null })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
              <div className="sm:col-span-8">
                <label className="block text-[11px] font-semibold text-zinc-500 mb-1">
                  Phase Summary Notes
                </label>
                <textarea
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  onBlur={() => {
                    if (notesDraft !== (activePhase.summaryNotes || '')) {
                      handleUpdatePhase({ summaryNotes: notesDraft })
                    }
                  }}
                  placeholder="Record phase outcomes, decisions, or blockers..."
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-zinc-500 mb-1">
                  Sign-Off Approver
                </label>
                <input
                  type="text"
                  value={signOffDraft}
                  onChange={(e) => setSignOffDraft(e.target.value)}
                  onBlur={() => {
                    if (signOffDraft !== (activePhase.signOffBy || '')) {
                      handleUpdatePhase({ signOffBy: signOffDraft })
                    }
                  }}
                  placeholder="Client / Lead name"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-blue-500"
                />
                {activePhase.signOffAt && (
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1">
                    Signed {new Date(activePhase.signOffAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Phase-Specific Charts & Widgets */}
          <PhaseWidgets
            phase={activePhase}
            tasksTelemetry={tasksTelemetry}
            onUpdateMetrics={handleUpdateMetrics}
            onOpenTicketBoard={onOpenTicketBoard}
          />

          {/* Documents Filter Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search artifacts..."
                  className="pl-8 pr-3 py-1.5 w-48 sm:w-56 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                {[
                  { id: 'all', label: 'All Tracks' },
                  { id: 'technical', label: 'Technical' },
                  { id: 'non-technical', label: 'Non-Technical' },
                  { id: 'non-it', label: 'Non-IT' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTrackFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      trackFilter === tab.id
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <select
                value={docStatusFilter}
                onChange={(e) => setDocStatusFilter(e.target.value)}
                aria-label="Filter by document status"
                className="px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold outline-hidden"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="in-review">In Review</option>
                <option value="approved">Approved</option>
              </select>
            </div>

            <button
              type="button"
              onClick={openCreateDoc}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Document</span>
            </button>
          </div>

          {/* Documents Bento Grid */}
          {filteredDocs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/40 p-10 text-center text-xs text-zinc-500">
              No artifacts match your current filters. Click <strong>Add Document</strong> to create
              one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredDocs.map((doc) => {
                const tMeta = TRACK_META[doc.track] || TRACK_META['non-technical']
                const TypeIcon = DOC_TYPE_ICONS[doc.docType] || FileText

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => openEditDoc(doc)}
                    className="text-left group rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:border-zinc-400 dark:hover:border-zinc-600 hover:shadow-md transition-all cursor-pointer flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-semibold ${tMeta.badge}`}
                        >
                          {tMeta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-medium text-zinc-600 dark:text-zinc-300">
                          <TypeIcon className="w-3 h-3" />
                          {doc.docType}
                        </span>
                      </div>
                      <StatusBadge status={doc.status} />
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {doc.title}
                      </h4>
                      {doc.externalUrl && (
                        <ExternalLink className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                      )}
                    </div>

                    {doc.content && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                        {doc.content}
                      </p>
                    )}

                    <div className="mt-auto pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                      <span className="truncate">{doc.owner?.name || doc.owner?.username || 'Unassigned'}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation()
                            setPdfPreview({ mode: 'document', phase: activePhase, doc })
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              e.stopPropagation()
                              setPdfPreview({ mode: 'document', phase: activePhase, doc })
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-[10px] font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-500"
                          title="Preview, print, or download PDF"
                        >
                          <Printer className="w-3 h-3" />
                          <span>PDF</span>
                        </span>
                        <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover:translate-x-0.5 transition-transform">
                          Inspect / Edit
                        </span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Smooth Slide-Over Detail Drawer for Artifact Create / Edit */}
      <DetailDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingDoc ? editingDoc.title : 'New SDLC Artifact'}
        subtitle={
          activePhase ? `Phase ${activePhase.phaseNumber}: ${activePhase.title}` : workspace.name
        }
        badge={editingDoc ? <StatusBadge status={docForm.status} /> : null}
        headerActions={
          editingDoc && (
            <>
              <button
                type="button"
                onClick={() =>
                  setPdfPreview({ mode: 'document', phase: activePhase, doc: editingDoc })
                }
                title="Preview, print, or download PDF"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteDoc(editingDoc)}
                title="Delete document"
                className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )
        }
      >
        {editingDoc && (
          <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <span className="text-[11px] font-semibold text-zinc-500 mr-1">Quick Status:</span>
            {['draft', 'in-review', 'approved'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleQuickDocStatus(editingDoc, st)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-all ${
                  docForm.status === st
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                    : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSaveDoc} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={docForm.title}
              onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
              placeholder="e.g. API Contract Specification"
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm outline-hidden focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Track
              </label>
              <select
                value={docForm.track}
                onChange={(e) => setDocForm({ ...docForm, track: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden"
              >
                <option value="technical">Technical</option>
                <option value="non-technical">Non-Technical</option>
                <option value="non-it">Non-IT / Business</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Type
              </label>
              <select
                value={docForm.docType}
                onChange={(e) => setDocForm({ ...docForm, docType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden"
              >
                <option value="document">document</option>
                <option value="checklist">checklist</option>
                <option value="link">link</option>
                <option value="signoff">signoff</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Status
              </label>
              <select
                value={docForm.status}
                onChange={(e) => setDocForm({ ...docForm, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden"
              >
                <option value="draft">draft</option>
                <option value="in-review">in-review</option>
                <option value="approved">approved</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Owner
            </label>
            <select
              value={docForm.ownerId}
              onChange={(e) => setDocForm({ ...docForm, ownerId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden"
            >
              <option value="">Unassigned</option>
              {usersList.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name || u.username}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              External URL (Figma, GitHub, Drive, Staging)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={docForm.externalUrl}
                onChange={(e) => setDocForm({ ...docForm, externalUrl: e.target.value })}
                placeholder="https://..."
                className="flex-1 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-blue-500"
              />
              {docForm.externalUrl && (
                <a
                  href={docForm.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Content / Checklist (Markdown supported)
            </label>
            <textarea
              rows={9}
              value={docForm.content}
              onChange={(e) => setDocForm({ ...docForm, content: e.target.value })}
              placeholder="- [ ] Deliverable item 1&#10;- [ ] Deliverable item 2"
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-mono outline-hidden focus:border-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingDoc}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {savingDoc ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{editingDoc ? 'Save Changes' : 'Create Artifact'}</span>
            </button>
          </div>
        </form>
      </DetailDrawer>

      {/* Grove A4 SDLC PDF Preview, Print & Multi-Page Download Modal */}
      <SdlcPdfPreviewModal
        preview={pdfPreview}
        workspace={workspace}
        phases={phases}
        summary={summary}
        invoicesSummary={invoicesSummary}
        tasksTelemetry={tasksTelemetry}
        onClose={() => setPdfPreview(null)}
      />
    </div>
  )
}
