import React from 'react'
import {
  Download,
  Printer,
  LayoutGrid,
  AlertTriangle,
  CheckCircle2,
  Clock,
  AlertOctagon,
  Circle,
} from 'lucide-react'

const SHORT_TITLES = {
  1: 'Deal & Legal',
  2: 'Discovery',
  3: 'Design',
  4: 'Development',
  5: 'QA & Security',
  6: 'UAT',
  7: 'Deploy & Pay',
  8: 'Maintenance',
}

function phaseDotIcon(status) {
  if (status === 'completed') return { Icon: CheckCircle2, cls: 'text-emerald-500' }
  if (status === 'in-progress') return { Icon: Clock, cls: 'text-amber-500' }
  if (status === 'blocked') return { Icon: AlertOctagon, cls: 'text-rose-500' }
  return { Icon: Circle, cls: 'text-zinc-400' }
}

export default function SdlcPipelineBanner({
  workspaceName,
  phases = [],
  summary = {},
  overdueSlaCount = 0,
  activeView = 'overview',
  onSelectView = () => {},
  onExportMarkdown = () => {},
  onExportJson = () => {},
  onPreviewDossierPdf = () => {},
  exporting = false,
}) {
  const blockedCount = phases.filter((p) => p.status === 'blocked').length

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/85 dark:bg-zinc-900/85 backdrop-blur-md shadow-xs overflow-hidden">
      {/* Top Bar: Title, Completion & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 border-b border-zinc-200/70 dark:border-zinc-800/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 truncate">
                {workspaceName}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                {summary.progressPercent || 0}% Complete
              </span>
              {(blockedCount > 0 || overdueSlaCount > 0) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="w-3 h-3" />
                  <span>
                    {blockedCount > 0 ? `${blockedCount} blocked` : ''}
                    {blockedCount > 0 && overdueSlaCount > 0 ? ' · ' : ''}
                    {overdueSlaCount > 0 ? `${overdueSlaCount} overdue SLA` : ''}
                  </span>
                </span>
              )}
            </div>
            <div className="mt-1.5 h-1.5 w-full max-w-xs rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-500"
                style={{ width: `${Math.max(0, Math.min(100, summary.progressPercent || 0))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPreviewDossierPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-500"
            title="Preview, print, or download full 8-phase SDLC dossier as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Preview PDF</span>
          </button>
          <button
            type="button"
            onClick={onExportMarkdown}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export .md</span>
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Horizontal Interactive Stepper */}
      <div className="flex items-center gap-1.5 px-3 py-2.5 overflow-x-auto bg-zinc-50/70 dark:bg-zinc-950/40">
        <button
          type="button"
          onClick={() => onSelectView('overview')}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
            activeView === 'overview'
              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 shadow-xs'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200/80 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Overview</span>
        </button>

        <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 shrink-0" />

        {phases.map((phase) => {
          const isSelected = activeView === phase.id
          const { Icon, cls } = phaseDotIcon(phase.status)
          const shortTitle = SHORT_TITLES[phase.phaseNumber] || phase.title

          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => onSelectView(phase.id)}
              className={`shrink-0 relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 shadow-xs'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200/80 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400 dark:text-emerald-600' : cls}`} />
              <span className="font-mono text-[10px] opacity-65">P{phase.phaseNumber}</span>
              <span className="whitespace-nowrap">{shortTitle}</span>
              {phase.status === 'blocked' && (
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
