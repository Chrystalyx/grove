import React, { useState, useMemo, useRef } from 'react'
import {
  Plus,
  Search,
  Globe,
  MessageCircle,
  Loader2,
  Download,
  Upload,
  MapPin,
  LayoutGrid,
  List,
  Trash2,
  ExternalLink,
  ArrowRight,
  Send,
  X,
  RefreshCw,
} from 'lucide-react'
import { crmService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useToast } from '@/context/toastContext'
import DetailDrawer from '@/components/admin/sdlc/primitives/DetailDrawer'
import { formatRupiah } from '@/helpers'

const STAGES = [
  { id: 'new', label: 'New', badge: 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700' },
  { id: 'audited', label: 'Audited', badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60' },
  { id: 'contacted', label: 'Contacted', badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60' },
  { id: 'replied', label: 'Replied', badge: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60' },
  { id: 'proposal', label: 'Proposal', badge: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800/60' },
  { id: 'won', label: 'Won', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60' },
  { id: 'lost', label: 'Lost', badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60' },
]

const SOURCES = [
  'manual',
  'openstreetmap',
  'web-search',
  'instagram',
  'threads',
  'x',
  'csv',
  'google-maps',
  'inquiry',
]

const EMPTY_LEAD_FORM = {
  businessName: '',
  category: '',
  location: '',
  source: 'manual',
  websiteUrl: '',
  whatsapp: '',
  email: '',
  socialHandle: '',
  estimatedValueIdr: '',
  notes: '',
}

function scoreTone(score) {
  if (score == null) return 'bg-zinc-100 text-zinc-500 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700'
  if (score >= 70) return 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
  if (score >= 45) return 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
  return 'bg-zinc-100 text-zinc-600 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
}

function parseCsvText(csvText) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  if (lines.length < 2) return []

  const splitLine = (line) => {
    const out = []
    let cur = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i]
      if (ch === '"') {
        inQuotes = !inQuotes
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim())
        cur = ''
      } else {
        cur += ch
      }
    }
    out.push(cur.trim())
    return out
  }

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''))
  return lines.slice(1).map((line) => {
    const cols = splitLine(line)
    const obj = {}
    headers.forEach((h, idx) => {
      const val = cols[idx] || ''
      if (h === 'businessname' || h === 'name' || h === 'business') obj.businessName = val
      else if (h === 'category' || h === 'niche') obj.category = val
      else if (h === 'location' || h === 'city' || h === 'address') obj.location = val
      else if (h === 'websiteurl' || h === 'website' || h === 'url') obj.websiteUrl = val
      else if (h === 'whatsapp' || h === 'wa') obj.whatsapp = val
      else if (h === 'phone' || h === 'tel') obj.phone = val
      else if (h === 'email') obj.email = val
      else if (h === 'socialhandle' || h === 'social' || h === 'instagram') obj.socialHandle = val
      else if (h === 'notes' || h === 'note') obj.notes = val
    })
    return obj
  })
}

export default function CrmPage({ onNavigate = () => {} }) {
  const toast = useToast()
  const fileInputRef = useRef(null)

  const [viewMode, setViewMode] = useState('table')
  const [searchQuery, setSearchQuery] = useState('')
  const [stageFilter, setStageFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')

  // Modals & Drawer
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [leadForm, setLeadForm] = useState(EMPTY_LEAD_FORM)
  const [savingLead, setSavingLead] = useState(false)

  const [isDiscoverModalOpen, setIsDiscoverModalOpen] = useState(false)
  const [discoverMode, setDiscoverMode] = useState('osm')
  const [discoverQuery, setDiscoverQuery] = useState('')
  const [discoverLocation, setDiscoverLocation] = useState('')
  const [discoverLoading, setDiscoverLoading] = useState(false)

  const [selectedLead, setSelectedLead] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [auditingId, setAuditingId] = useState(null)
  const [outreachDraft, setOutreachDraft] = useState('')
  const [outreachLang, setOutreachLang] = useState('id')
  const [noteDraft, setNoteDraft] = useState('')
  const [converting, setConverting] = useState(false)
  const [convertInitSdlc, setConvertInitSdlc] = useState(true)
  const [convertCreateInv, setConvertCreateInv] = useState(false)
  const [convertEmail, setConvertEmail] = useState('')
  const [convertValue, setConvertValue] = useState('')

  const { data: overviewRes, refetch: refetchOverview } = useApi(() => crmService.getOverview())
  const {
    data: leadsRes,
    loading: leadsLoading,
    refetch: refetchLeads,
  } = useApi(
    () =>
      crmService.getLeads({
        search: searchQuery,
        stage: stageFilter,
        source: sourceFilter,
        limit: 200,
      }),
    { deps: [searchQuery, stageFilter, sourceFilter] }
  )

  const overview = overviewRes?.data || overviewRes || {}
  const stats = overview.stats || {
    total: 0,
    audited: 0,
    totalContacted: 0,
    totalReplied: 0,
    won: 0,
    replyRate: 0,
  }
  const whatWorks = Array.isArray(overview.whatWorks) ? overview.whatWorks : []
  const recentActivities = Array.isArray(overview.recentActivities) ? overview.recentActivities : []
  const leads = useMemo(() => {
    const raw = leadsRes?.data || leadsRes
    return Array.isArray(raw) ? raw : []
  }, [leadsRes])

  const refreshAll = async (keepSelectedId = null) => {
    await Promise.all([refetchOverview(), refetchLeads()])
    if (keepSelectedId) {
      try {
        const res = await crmService.getLeadDetail(keepSelectedId)
        const d = res?.data || res
        setSelectedLead(d)
        setOutreachDraft(d?.outreachMessage || '')
      } catch {
        setSelectedLead(null)
      }
    }
  }

  const openLeadDrawer = async (lead) => {
    setSelectedLead(lead)
    setOutreachDraft(lead.outreachMessage || '')
    setConvertEmail(lead.email || '')
    setConvertValue(lead.estimatedValueIdr ? String(lead.estimatedValueIdr) : '')
    setDetailLoading(true)
    try {
      const res = await crmService.getLeadDetail(lead.id)
      const d = res?.data || res
      setSelectedLead(d)
      setOutreachDraft(d?.outreachMessage || '')
      setConvertEmail(d?.email || '')
      setConvertValue(d?.estimatedValueIdr ? String(d.estimatedValueIdr) : '')
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to load lead details')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleCreateLead = async (e) => {
    e.preventDefault()
    if (!leadForm.businessName.trim()) return
    setSavingLead(true)
    try {
      const res = await crmService.createLead({
        ...leadForm,
        estimatedValueIdr: Number(leadForm.estimatedValueIdr) || 0,
      })
      const created = res?.data || res
      toast.success?.(`Lead "${created.businessName}" added`)
      setIsAddModalOpen(false)
      setLeadForm(EMPTY_LEAD_FORM)
      await refreshAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to create lead')
    } finally {
      setSavingLead(false)
    }
  }

  const handleAuditLead = async (lead, lang = outreachLang) => {
    if (!lead?.websiteUrl) {
      toast.error?.('Add a Website URL before running an audit')
      return
    }
    setAuditingId(lead.id)
    try {
      const res = await crmService.auditLead(lead.id, lang)
      const updated = res?.data || res
      toast.success?.(
        `Audited ${lead.businessName}: score ${updated.opportunityScore ?? 0}/100`
      )
      await refreshAll(selectedLead?.id === lead.id ? lead.id : null)
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Website audit failed')
    } finally {
      setAuditingId(null)
    }
  }

  const handleUpdateStage = async (lead, nextStage) => {
    try {
      await crmService.updateLead(lead.id, { stage: nextStage })
      toast.success?.(`Moved "${lead.businessName}" to ${nextStage}`)
      await refreshAll(selectedLead?.id === lead.id ? lead.id : null)
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update stage')
    }
  }

  const handleDeleteLead = async (lead) => {
    try {
      await crmService.deleteLead(lead.id)
      if (selectedLead?.id === lead.id) setSelectedLead(null)
      toast.success?.(`Deleted "${lead.businessName}"`)
      await refreshAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete lead')
    }
  }

  const handleOpenWhatsApp = async (lead, markContacted = true) => {
    try {
      const res = await crmService.buildOutreach(lead.id, {
        message: selectedLead?.id === lead.id ? outreachDraft : lead.outreachMessage,
        markContacted,
      })
      const payload = res?.data || res
      if (payload?.whatsappUrl) {
        window.open(payload.whatsappUrl, '_blank', 'noopener,noreferrer')
      }
      toast.success?.(markContacted ? 'WhatsApp opened & marked Contacted' : 'WhatsApp link opened')
      await refreshAll(selectedLead?.id === lead.id ? lead.id : null)
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Unable to build WhatsApp link')
    }
  }

  const handleOfficialWhatsAppSend = async (lead) => {
    try {
      await crmService.sendOfficialWhatsApp(lead.id, { message: outreachDraft })
      toast.success?.('Sent via official WhatsApp Cloud API')
      await refreshAll(lead.id)
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Official WhatsApp send failed')
    }
  }

  const handleAddNote = async (e) => {
    e.preventDefault()
    if (!selectedLead || !noteDraft.trim()) return
    try {
      await crmService.addNote(selectedLead.id, noteDraft.trim())
      setNoteDraft('')
      toast.success?.('Note added')
      await refreshAll(selectedLead.id)
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to add note')
    }
  }

  const handleConvertToWorkspace = async () => {
    if (!selectedLead) return
    setConverting(true)
    try {
      await crmService.convertToWorkspace(selectedLead.id, {
        initSdlc: convertInitSdlc,
        createInvoices: convertCreateInv,
        clientEmail: convertEmail.trim(),
        billingAmount: Number(convertValue) || 0,
      })
      toast.success?.(`Converted "${selectedLead.businessName}" into a Workspace`)
      await refreshAll(selectedLead.id)
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to convert lead')
    } finally {
      setConverting(false)
    }
  }

  const handleCsvFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const rows = parseCsvText(text)
      if (rows.length === 0) {
        toast.error?.('CSV must include a header row and at least one lead')
        return
      }
      const res = await crmService.importLeads(rows)
      const result = res?.data || res
      toast.success?.(`Imported ${result.imported} lead(s) (${result.skipped} skipped)`)
      await refreshAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'CSV import failed')
    } finally {
      e.target.value = ''
    }
  }

  const handleExportCsv = () => {
    const headers = [
      'businessName',
      'category',
      'location',
      'source',
      'stage',
      'opportunityScore',
      'websiteUrl',
      'whatsapp',
      'email',
      'estimatedValueIdr',
    ]
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
    const lines = [
      headers.join(','),
      ...leads.map((l) => headers.map((h) => escape(l[h])).join(',')),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `grove-crm-leads-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const handleDiscoverLeads = async (e) => {
    e.preventDefault()
    if (!discoverQuery.trim()) return
    setDiscoverLoading(true)
    try {
      const payload = {
        query: discoverQuery.trim(),
        location: discoverLocation.trim(),
      }
      const res =
        discoverMode === 'osm'
          ? await crmService.discoverOpenStreetMap(payload)
          : await crmService.discoverWebSearch(payload)
      const result = res?.data || res
      toast.success?.(
        `Found ${result.found}, imported ${result.imported} new lead(s) via ${
          result.provider || discoverMode
        }`
      )
      setIsDiscoverModalOpen(false)
      await refreshAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Lead discovery failed')
    } finally {
      setDiscoverLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            CRM &amp; Lead Auditor
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track prospects, audit websites for speed and conversion gaps, and send safe WhatsApp outreach.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleCsvFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={leads.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDiscoverModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-500" />
            <span>Discover Free Leads</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Leads', value: stats.total },
          { label: 'Audited', value: stats.audited },
          { label: 'Contacted', value: stats.totalContacted },
          { label: 'Replied', value: stats.totalReplied },
          { label: 'Won Deals', value: stats.won },
          { label: 'Reply Rate', value: `${stats.replyRate}%` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4"
          >
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wide">
              {kpi.label}
            </p>
            <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* What Works & Live Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
            What Works by Category
          </h3>
          {whatWorks.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">
              No lead data yet. Add or import prospects to track category performance.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400">
                    <th className="py-2 pr-3 font-semibold">Category</th>
                    <th className="py-2 px-2 text-right font-semibold">Leads</th>
                    <th className="py-2 px-2 text-right font-semibold">Contacted</th>
                    <th className="py-2 px-2 text-right font-semibold">Replied</th>
                    <th className="py-2 px-2 text-right font-semibold">Won</th>
                    <th className="py-2 pl-2 text-right font-semibold">Reply %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                  {whatWorks.map((row) => (
                    <tr key={row.category}>
                      <td className="py-2 pr-3 font-semibold text-zinc-800 dark:text-zinc-200">
                        {row.category}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums">{row.leads}</td>
                      <td className="py-2 px-2 text-right tabular-nums">{row.contacted}</td>
                      <td className="py-2 px-2 text-right tabular-nums">{row.replied}</td>
                      <td className="py-2 px-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">
                        {row.won}
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums">{row.replyRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
            Live Activity
          </h3>
          {recentActivities.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">
              No CRM activity recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="text-xs border-b border-zinc-100 dark:border-zinc-800/60 pb-2 last:border-b-0"
                >
                  <p className="text-zinc-800 dark:text-zinc-200 font-medium">
                    {act.lead?.businessName ? `${act.lead.businessName}: ` : ''}
                    <span className="font-normal text-zinc-600 dark:text-zinc-400">
                      {act.summary}
                    </span>
                  </p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">
                    {new Date(act.createdAt).toLocaleString('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search business, URL, WA..."
              className="pl-8 pr-3 py-2 w-56 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs outline-hidden focus:border-emerald-500"
            />
          </div>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            aria-label="Filter by stage"
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold outline-hidden"
          >
            <option value="all">All Stages</option>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            aria-label="Filter by source"
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold outline-hidden"
          >
            <option value="all">All Sources</option>
            {SOURCES.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 self-start">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'table'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                : 'text-zinc-500'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('pipeline')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'pipeline'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                : 'text-zinc-500'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Pipeline</span>
          </button>
        </div>
      </div>

      {/* Leads View */}
      {leadsLoading && leads.length === 0 ? (
        <div className="flex items-center justify-center py-14 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-12 text-center space-y-2">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            No leads found
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Click <strong>Add Lead</strong> or <strong>Import CSV</strong> to begin auditing websites and tracking outreach.
          </p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wide">
                <th className="py-3 px-4">Business</th>
                <th className="py-3 px-3">Source</th>
                <th className="py-3 px-3">Audit Score</th>
                <th className="py-3 px-3">Tech Stack</th>
                <th className="py-3 px-3">Stage</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
              {leads.map((lead) => {
                const tech = Array.isArray(lead.auditSummary?.techStack)
                  ? lead.auditSummary.techStack
                  : []
                const stageMeta = STAGES.find((s) => s.id === lead.stage) || STAGES[0]

                return (
                  <tr
                    key={lead.id}
                    onClick={() => openLeadDrawer(lead)}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {lead.businessName}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {lead.category}
                        {lead.location ? ` · ${lead.location}` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-3 capitalize text-zinc-600 dark:text-zinc-400">
                      {lead.source}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-bold tabular-nums ${scoreTone(
                          lead.opportunityScore
                        )}`}
                      >
                        {lead.opportunityScore != null ? `${lead.opportunityScore}/100` : 'Unscored'}
                      </span>
                    </td>
                    <td className="py-3 px-3 max-w-[180px]">
                      {tech.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {tech.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-medium text-zinc-600 dark:text-zinc-300"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-zinc-400">-</span>
                      )}
                    </td>
                    <td
                      className="py-3 px-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={lead.stage}
                        onChange={(e) => handleUpdateStage(lead, e.target.value)}
                        className={`px-2 py-1 rounded-full border text-[11px] font-semibold outline-hidden cursor-pointer ${stageMeta.badge}`}
                      >
                        {STAGES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td
                      className="py-3 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!lead.websiteUrl || auditingId === lead.id}
                          onClick={() => handleAuditLead(lead)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 text-[11px] font-semibold disabled:opacity-45 cursor-pointer"
                          title="Run website audit"
                        >
                          {auditingId === lead.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Globe className="w-3 h-3" />
                          )}
                          <span>Audit</span>
                        </button>
                        <button
                          type="button"
                          disabled={!lead.whatsapp && !lead.phone}
                          onClick={() => handleOpenWhatsApp(lead, true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-[11px] font-semibold disabled:opacity-45 cursor-pointer"
                          title="Open safe WhatsApp outreach"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>WA</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 items-start">
          {STAGES.filter((s) => s.id !== 'lost').map((stage) => {
            const colLeads = leads.filter((l) => l.stage === stage.id)
            return (
              <div
                key={stage.id}
                className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    {stage.label}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-zinc-500">
                    {colLeads.length}
                  </span>
                </div>
                {colLeads.length === 0 ? (
                  <p className="text-[11px] text-zinc-400 text-center py-4">Empty</p>
                ) : (
                  colLeads.map((lead) => (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => openLeadDrawer(lead)}
                      className="w-full text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 hover:border-zinc-400 dark:hover:border-zinc-600 cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                          {lead.businessName}
                        </p>
                        {lead.opportunityScore != null && (
                          <span
                            className={`px-1.5 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${scoreTone(
                              lead.opportunityScore
                            )}`}
                          >
                            {lead.opportunityScore}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-500 truncate">
                        {lead.category}
                        {lead.location ? ` · ${lead.location}` : ''}
                      </p>
                    </button>
                  ))
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Right-Side Lead Detail Drawer */}
      <DetailDrawer
        isOpen={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        title={selectedLead?.businessName || ''}
        subtitle={
          selectedLead
            ? `${selectedLead.category}${selectedLead.location ? ` · ${selectedLead.location}` : ''} · ${selectedLead.source}`
            : ''
        }
        badge={
          selectedLead && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                (STAGES.find((s) => s.id === selectedLead.stage) || STAGES[0]).badge
              }`}
            >
              {selectedLead.stage}
            </span>
          )
        }
        headerActions={
          selectedLead && (
            <button
              type="button"
              onClick={() => handleDeleteLead(selectedLead)}
              className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              title="Delete lead"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )
        }
      >
        {selectedLead && (
          <div className="space-y-5">
            {detailLoading && (
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Refreshing lead details...</span>
              </div>
            )}

            {/* Contact Meta */}
            <div className="grid grid-cols-2 gap-3 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 p-3.5">
              <div>
                <span className="text-[10px] text-zinc-500 block">WhatsApp / Phone</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {selectedLead.whatsapp || selectedLead.phone || 'Not provided'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block">Website</span>
                {selectedLead.websiteUrl ? (
                  <a
                    href={selectedLead.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate max-w-full"
                  >
                    <span className="truncate">{selectedLead.websiteUrl}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ) : (
                  <span className="text-zinc-400">Not provided</span>
                )}
              </div>
            </div>

            {/* Why Grove Picked This Business (Griamore-style Audit Card) */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Why Grove Picked This Business
                  </h4>
                  {selectedLead.auditSummary?.auditedAt && (
                    <p className="text-[10px] text-zinc-400">
                      {selectedLead.auditSummary.responseMs} ms · HTTP{' '}
                      {selectedLead.auditSummary.statusCode} · Audited{' '}
                      {new Date(selectedLead.auditSummary.auditedAt).toLocaleDateString('en-US')}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={outreachLang}
                    onChange={(e) => setOutreachLang(e.target.value)}
                    aria-label="Outreach draft language"
                    className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-[11px] font-semibold"
                  >
                    <option value="id">ID</option>
                    <option value="en">EN</option>
                  </select>
                  <button
                    type="button"
                    disabled={!selectedLead.websiteUrl || auditingId === selectedLead.id}
                    onClick={() => handleAuditLead(selectedLead, outreachLang)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[11px] font-semibold disabled:opacity-45 cursor-pointer"
                  >
                    {auditingId === selectedLead.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3 h-3" />
                    )}
                    <span>{selectedLead.auditSummary ? 'Re-audit' : 'Run Audit'}</span>
                  </button>
                </div>
              </div>

              {!selectedLead.auditSummary ? (
                <p className="text-xs text-zinc-500 py-2">
                  No audit run yet. Click <strong>Run Audit</strong> to inspect speed, SEO, tech stack, and conversion gaps.
                </p>
              ) : (
                <>
                  <div className="space-y-2">
                    {(selectedLead.auditSummary.findings || []).length === 0 ? (
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">
                        No major technical or conversion gaps detected.
                      </p>
                    ) : (
                      selectedLead.auditSummary.findings.map((f, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-2.5 text-xs"
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              f.group === 'AI'
                                ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                            }`}
                          >
                            {f.group}
                          </span>
                          <span className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                            {f.message}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px]">
                    <span className="text-zinc-500 truncate">
                      {(selectedLead.auditSummary.techStack || []).join(', ') || 'No stack signatures detected'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border font-bold tabular-nums ${scoreTone(
                        selectedLead.opportunityScore
                      )}`}
                    >
                      score {selectedLead.opportunityScore}/100
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Safe WhatsApp Outreach */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                WhatsApp Outreach
              </h4>
              <textarea
                rows={6}
                value={outreachDraft}
                onChange={(e) => setOutreachDraft(e.target.value)}
                placeholder="Write or audit-generate a personalized outreach message..."
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!selectedLead.whatsapp && !selectedLead.phone}
                  onClick={() => handleOpenWhatsApp(selectedLead, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Open in WhatsApp &amp; Mark Contacted</span>
                </button>
                {overview.officialWhatsAppConfigured && (
                  <button
                    type="button"
                    onClick={() => handleOfficialWhatsAppSend(selectedLead)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send via Official API</span>
                  </button>
                )}
              </div>
            </div>

            {/* Convert to Workspace */}
            <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  Convert Deal to Workspace
                </h4>
                {selectedLead.workspaceId && (
                  <button
                    type="button"
                    onClick={() => onNavigate('workspace')}
                    className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Open Workspaces →
                  </button>
                )}
              </div>

              {selectedLead.workspaceId ? (
                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  Already converted to workspace{' '}
                  <strong>{selectedLead.workspace?.name || selectedLead.businessName}</strong>.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="email"
                      value={convertEmail}
                      onChange={(e) => setConvertEmail(e.target.value)}
                      placeholder="Client email (for invoices)"
                      className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-zinc-900 text-xs"
                    />
                    <input
                      type="number"
                      min="0"
                      value={convertValue}
                      onChange={(e) => setConvertValue(e.target.value)}
                      placeholder="Deal value (IDR)"
                      className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-emerald-900 dark:text-emerald-200">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={convertInitSdlc}
                        onChange={(e) => setConvertInitSdlc(e.target.checked)}
                      />
                      <span>Initialize 8-phase SDLC</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={convertCreateInv}
                        onChange={(e) => setConvertCreateInv(e.target.checked)}
                      />
                      <span>
                        Create 50/50 invoices
                        {Number(convertValue) > 0 ? ` (${formatRupiah(convertValue)})` : ''}
                      </span>
                    </label>
                  </div>
                  <button
                    type="button"
                    disabled={converting}
                    onClick={handleConvertToWorkspace}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {converting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5" />
                    )}
                    <span>Convert to Workspace</span>
                  </button>
                </>
              )}
            </div>

            {/* Activity Log & Add Note */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Activity Timeline
              </h4>
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Log a call note or follow-up..."
                  className="flex-1 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
              </form>
              <div className="space-y-2 pt-1">
                {(selectedLead.activities || []).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/50 px-3 py-2 text-xs"
                  >
                    <p className="text-zinc-800 dark:text-zinc-200">{act.summary}</p>
                    <p className="text-[10px] text-zinc-400 mt-0.5">
                      {new Date(act.createdAt).toLocaleString('en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Add Lead Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Add New Lead
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateLead} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Business name *"
                  value={leadForm.businessName}
                  onChange={(e) => setLeadForm({ ...leadForm, businessName: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                />
                <input
                  type="text"
                  placeholder="Category (e.g. Laundry, Clinic)"
                  value={leadForm.category}
                  onChange={(e) => setLeadForm({ ...leadForm, category: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                />
                <input
                  type="text"
                  placeholder="Location (e.g. Jakarta Selatan)"
                  value={leadForm.location}
                  onChange={(e) => setLeadForm({ ...leadForm, location: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                />
                <select
                  value={leadForm.source}
                  onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                >
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Website URL (https://...)"
                  value={leadForm.websiteUrl}
                  onChange={(e) => setLeadForm({ ...leadForm, websiteUrl: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                />
                <input
                  type="text"
                  placeholder="WhatsApp (e.g. 081234567890)"
                  value={leadForm.whatsapp}
                  onChange={(e) => setLeadForm({ ...leadForm, whatsapp: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={leadForm.email}
                  onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Estimated Deal Value (IDR)"
                  value={leadForm.estimatedValueIdr}
                  onChange={(e) => setLeadForm({ ...leadForm, estimatedValueIdr: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Notes (optional)"
                value={leadForm.notes}
                onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLead}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {savingLead && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Lead</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Free Lead Discovery Modal (OpenStreetMap + Web Search) */}
      {isDiscoverModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={() => setIsDiscoverModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Discover Free Leads
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  No API key or billing required
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDiscoverModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setDiscoverMode('osm')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  discoverMode === 'osm'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500'
                }`}
              >
                OpenStreetMap
              </button>
              <button
                type="button"
                onClick={() => setDiscoverMode('web')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  discoverMode === 'web'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500'
                }`}
              >
                Web Search
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {discoverMode === 'osm'
                ? 'Searches real local businesses in an 8 km radius around the city using OpenStreetMap (Nominatim + Overpass API).'
                : 'Searches live business websites (with automatic DuckDuckGo fallback), filtering social/marketplace directories so leads are ready to audit.'}
            </p>

            <form onSubmit={handleDiscoverLeads} className="space-y-3">
              <input
                type="text"
                required
                placeholder={
                  discoverMode === 'osm'
                    ? 'Category or keyword (e.g. cafe, clinic, laundry, gym)'
                    : 'Business niche (e.g. klinik gigi, studio pilates)'
                }
                value={discoverQuery}
                onChange={(e) => setDiscoverQuery(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
              />
              <input
                type="text"
                required={discoverMode === 'osm'}
                placeholder={
                  discoverMode === 'osm'
                    ? 'City / area * (e.g. Jakarta Selatan)'
                    : 'City / area (optional, e.g. Bandung)'
                }
                value={discoverLocation}
                onChange={(e) => setDiscoverLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsDiscoverModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={discoverLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {discoverLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Search &amp; Import</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
