import React, { useState, useMemo } from 'react'
import {
  Search,
  ExternalLink,
  MessageCircle,
  BookOpen,
  ShieldCheck,
  Scale,
  Activity,
  Loader2,
  CheckSquare,
  Square,
  Keyboard,
} from 'lucide-react'
import { integrationsService } from '@/services/index'
import { useToast } from '@/context/toastContext'
import { useStudioProfile } from '@/context/studioProfileContext'

const GUIDES = [
  {
    title: 'CRM & Free Lead Discovery',
    category: 'Acquisition',
    summary:
      'Use Discover Free Leads (OpenStreetMap or Web Search with DuckDuckGo fallback), Add Lead, or Import CSV. Run website audits to score speed, SEO, HTTPS, tech stack, and conversion gaps, then open safe pre-filled WhatsApp outreach.',
  },
  {
    title: 'Catalogue Pricelist & Reno Estimate',
    category: 'Pricing',
    summary:
      'Manage all 17 Web & Mobile packages and 13 optional add-ons inside Admin -> Catalogue Pricelist. Changes sync live to both Web/Mobile Service pages (+25% rounded strikethrough price) and the Landing Page #estimate calculator powered by Reno.',
  },
  {
    title: 'Workspaces, Tickets & SLA',
    category: 'Operations',
    summary:
      'Create client workspaces directly or via New Deal from Catalogue / CRM Convert. Drag-and-drop tickets across columns, set mandatory On-Hold reasons with auto-transition expiry, and resolve tickets straight to Archived.',
  },
  {
    title: '8-Phase SDLC & Multi-Page PDF Export',
    category: 'Delivery',
    summary:
      'Inside any workspace, switch to SDLC & Docs for Executive Overview charts, Risk Matrix, MoSCoW scope, CI/CD node graph, Uptime/Latency telemetry, Calendar milestone sync, and Grove A4 PDF preview/print/download per document, phase, or full dossier.',
  },
  {
    title: '50/50 Invoices & Finance Ledger',
    category: 'Finance',
    summary:
      'Update invoice status (Pending, Paid, Overdue, Cancelled) directly in the Invoices table or details modal. Marking an invoice as Paid automatically records a settled Client Revenue transaction in Finance.',
  },
  {
    title: 'Executive Ops AI (Reno) & Telegram Bot',
    category: 'Automation',
    summary:
      'On Telegram, send /ops to chat directly with Reno (read-only across all modules) or /report for an instant live MySQL snapshot covering Workspaces, SDLC, Tickets/SLA, Pending 50/50 Invoices, CRM funnel, Lighthouse, and GA4.',
  },
]

const ONBOARDING_ITEMS = [
  { id: 'smtp', label: 'Configure Gmail SMTP for Ticket assignment notifications' },
  { id: 'recaptcha', label: 'Set Google reCAPTCHA v3 keys on /grove-portal & #estimate' },
  { id: 'catalogue', label: 'Review Web & Mobile packages inside Catalogue Pricelist' },
  { id: 'studio', label: 'Fill Studio Business Profile & bank wire details in Settings' },
  { id: 'telegram', label: 'Connect Telegram Bot & test /report command' },
  { id: 'ga4', label: 'Grant GA4 Viewer access to your Service Account' },
]

const SHORTCUTS = [
  { keys: 'Esc', desc: 'Close active modal, PDF preview, or slide-over drawer' },
  { keys: 'Enter', desc: 'Submit forms, estimate prompts, or inline field edits' },
  { keys: 'Tab / Shift+Tab', desc: 'Navigate controls via keyboard' },
  { keys: 'Drag & Drop', desc: 'Move physical tickets across Kanban columns' },
]

function statusPillClass(status) {
  if (status === 'ok') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
  }
  if (status === 'warn' || status === 'offline') {
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
  }
  if (status === 'error') {
    return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
  }
  return 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700'
}

export default function SupportPage({ onNavigate = () => {} }) {
  const toast = useToast()
  const { studioProfile } = useStudioProfile()
  const [query, setQuery] = useState('')
  const [diagLoading, setDiagLoading] = useState(false)
  const [diagChecks, setDiagChecks] = useState([])
  const [checkedIds, setCheckedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('grove_onboarding_checks') || '[]')
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })

  const toggleCheck = (id) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      localStorage.setItem('grove_onboarding_checks', JSON.stringify(next))
      return next
    })
  }

  const handleRunDiagnostics = async () => {
    setDiagLoading(true)
    try {
      const res = await integrationsService.getDiagnostics()
      const payload = res?.data || res
      setDiagChecks(Array.isArray(payload?.checks) ? payload.checks : [])
      toast.success?.('System diagnostics completed')
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to run diagnostics')
    } finally {
      setDiagLoading(false)
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return GUIDES
    return GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Support &amp; Help
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Live system diagnostics, onboarding checklist, shortcuts, and operational guides.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help topics..."
            className="pl-8 pr-3 py-2 w-60 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs outline-hidden focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Live System Diagnostics */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Live System Diagnostics
              </h3>
              <p className="text-[11px] text-zinc-500">
                Verify MySQL, 9Router, SMTP, Telegram, reCAPTCHA v3, Lighthouse, and GA4 status.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRunDiagnostics}
            disabled={diagLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {diagLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Activity className="w-3.5 h-3.5" />}
            <span>{diagLoading ? 'Checking...' : 'Run Diagnostics'}</span>
          </button>
        </div>

        {diagChecks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {diagChecks.map((check) => (
              <div
                key={check.id}
                className="rounded-xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {check.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${statusPillClass(
                      check.status
                    )}`}
                  >
                    {check.status}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500">{check.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Onboarding Checklist & Keyboard Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Studio Onboarding Checklist
            </h3>
            <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {checkedIds.length} / {ONBOARDING_ITEMS.length}
            </span>
          </div>
          <div className="space-y-2">
            {ONBOARDING_ITEMS.map((item) => {
              const done = checkedIds.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className="w-full flex items-center gap-2.5 text-left text-xs py-1.5 px-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer"
                >
                  {done ? (
                    <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                  <span className={done ? 'line-through text-zinc-400' : 'text-zinc-700 dark:text-zinc-300'}>
                    {item.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Keyboard Shortcuts
            </h3>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {SHORTCUTS.map((s) => (
              <div key={s.keys} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <kbd className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-[10px] font-bold shrink-0">
                  {s.keys}
                </kbd>
                <span className="text-right text-zinc-500 dark:text-zinc-400">{s.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operations Guides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-8 text-center text-xs text-zinc-500">
            No help topics matched your search.
          </div>
        ) : (
          filtered.map((guide) => (
            <div
              key={guide.title}
              className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-2"
            >
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{guide.category}</span>
              </span>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {guide.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {guide.summary}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Privacy Policy</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5 text-emerald-500" />
            <span>Terms of Service</span>
          </button>
        </div>

        <a
          href={`https://wa.me/${studioProfile.whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Contact Support on WhatsApp</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  )
}
