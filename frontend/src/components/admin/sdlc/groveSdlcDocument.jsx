import React, { forwardRef } from 'react'
import logoGrove from '@/assets/Logo_Grove.png'
import { formatRupiah } from '@/helpers'
import { useStudioProfile } from '@/context/studioProfileContext'

const TRACK_LABELS = {
  technical: 'Technical',
  'non-technical': 'Non-Technical',
  'non-it': 'Non-IT / Business',
}

const TRACK_STYLES = {
  technical: 'bg-blue-50 text-blue-700 border-blue-200',
  'non-technical': 'bg-violet-50 text-violet-700 border-violet-200',
  'non-it': 'bg-amber-50 text-amber-700 border-amber-200',
}

const STATUS_STYLES = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'in-review': 'bg-blue-50 text-blue-700 border-blue-200',
  'in-progress': 'bg-amber-50 text-amber-700 border-amber-200',
  blocked: 'bg-rose-50 text-rose-700 border-rose-200',
  draft: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  'not-started': 'bg-zinc-100 text-zinc-600 border-zinc-200',
}

function renderFormattedContent(content) {
  if (!content) {
    return (
      <p className="text-xs italic text-zinc-400">
        No content recorded for this document.
      </p>
    )
  }

  const lines = String(content).split('\n')
  return (
    <div className="space-y-1.5 text-xs text-zinc-800 leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim()
        if (!line) return <div key={idx} className="h-1.5" />

        if (line.startsWith('### ')) {
          return (
            <h5 key={idx} className="text-xs font-bold text-zinc-900 pt-1">
              {line.slice(4)}
            </h5>
          )
        }
        if (line.startsWith('## ')) {
          return (
            <h4 key={idx} className="text-sm font-bold text-zinc-900 pt-2">
              {line.slice(3)}
            </h4>
          )
        }
        if (line.startsWith('# ')) {
          return (
            <h3 key={idx} className="text-base font-bold text-zinc-900 pt-2">
              {line.slice(2)}
            </h3>
          )
        }

        const checkedMatch = line.match(/^-\s*\[([xX])\]\s+(.*)$/)
        if (checkedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-0.5 inline-flex w-3.5 h-3.5 items-center justify-center rounded border border-emerald-600 bg-emerald-600 text-white text-[9px] font-bold shrink-0">
                ✓
              </span>
              <span className="line-through text-zinc-500">{checkedMatch[2]}</span>
            </div>
          )
        }

        const uncheckedMatch = line.match(/^-\s*\[\s?\]\s+(.*)$/)
        if (uncheckedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-0.5 inline-block w-3.5 h-3.5 rounded border border-zinc-400 bg-white shrink-0" />
              <span>{uncheckedMatch[1]}</span>
            </div>
          )
        }

        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-zinc-400 shrink-0">•</span>
              <span>{line.slice(2)}</span>
            </div>
          )
        }

        return <p key={idx}>{rawLine}</p>
      })}
    </div>
  )
}

function DocumentBlock({ doc, showHeader = true }) {
  const trackCls = TRACK_STYLES[doc.track] || TRACK_STYLES['non-technical']
  const statusCls = STATUS_STYLES[doc.status] || STATUS_STYLES.draft

  return (
    <div className="sdlc-print-block rounded-xl border border-zinc-200 bg-white/95 p-4 space-y-3">
      {showHeader && (
        <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-zinc-100">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${trackCls}`}>
                {TRACK_LABELS[doc.track] || doc.track}
              </span>
              <span className="px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-[10px] font-semibold text-zinc-700 capitalize">
                {doc.docType}
              </span>
              <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold uppercase ${statusCls}`}>
                {doc.status}
              </span>
            </div>
            <h4 className="text-sm font-bold text-zinc-900">{doc.title}</h4>
          </div>
          <div className="text-right text-[10px] text-zinc-500 shrink-0">
            <p className="font-medium text-zinc-700">
              {doc.owner?.name || doc.owner?.username || 'Unassigned'}
            </p>
            {doc.updatedAt && (
              <p>Updated {new Date(doc.updatedAt).toLocaleDateString('en-US')}</p>
            )}
          </div>
        </div>
      )}

      {doc.externalUrl && (
        <div className="text-[11px] bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-1.5 break-all">
          <span className="font-semibold text-zinc-600">Reference Link: </span>
          <span className="text-blue-700 underline">{doc.externalUrl}</span>
        </div>
      )}

      {renderFormattedContent(doc.content)}
    </div>
  )
}

function PhaseSection({ phase }) {
  const statusCls = STATUS_STYLES[phase.status] || STATUS_STYLES['not-started']
  const docs = Array.isArray(phase.documents) ? phase.documents : []

  return (
    <section className="space-y-3">
      <div className="sdlc-print-block rounded-xl bg-zinc-50 border border-zinc-200 p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500">
              Phase {phase.phaseNumber}
            </p>
            <h3 className="text-base font-bold text-zinc-900">{phase.title}</h3>
            {phase.description && (
              <p className="text-xs text-zinc-600 mt-0.5">{phase.description}</p>
            )}
          </div>
          <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase shrink-0 ${statusCls}`}>
            {phase.status}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-zinc-200 text-[11px]">
          <div>
            <span className="text-zinc-500 block">Phase Owner</span>
            <span className="font-semibold text-zinc-900">
              {phase.owner?.name || phase.owner?.username || 'Unassigned'}
            </span>
          </div>
          <div>
            <span className="text-zinc-500 block">Target Date</span>
            <span className="font-mono font-semibold text-zinc-900">
              {phase.targetDate || 'Not set'}
            </span>
          </div>
          <div>
            <span className="text-zinc-500 block">Sign-Off Approver</span>
            <span className="font-semibold text-zinc-900">
              {phase.signOffBy || 'Pending'}
            </span>
          </div>
        </div>

        {phase.summaryNotes && (
          <div className="pt-2 border-t border-zinc-200 text-xs text-zinc-700">
            <span className="font-semibold text-zinc-900">Summary Notes: </span>
            {phase.summaryNotes}
          </div>
        )}
      </div>

      {docs.length === 0 ? (
        <p className="text-xs italic text-zinc-400 px-1">
          No documents recorded in this phase.
        </p>
      ) : (
        <div className="space-y-3">
          {docs.map((doc) => (
            <DocumentBlock key={doc.id} doc={doc} />
          ))}
        </div>
      )}
    </section>
  )
}

const GroveSdlcDocument = forwardRef(function GroveSdlcDocument(
  {
    mode = 'document',
    workspace,
    phase = null,
    doc = null,
    phases = [],
    summary = {},
    invoicesSummary = {},
    tasksTelemetry = {},
    className = '',
  },
  ref
) {
  const { studioProfile } = useStudioProfile()
  const generatedLabel = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  const scopeTitle =
    mode === 'dossier'
      ? 'Full SDLC Delivery Dossier'
      : mode === 'phase'
        ? `Phase ${phase?.phaseNumber || ''} Documentation Report`
        : 'SDLC Artifact Sheet'

  return (
    <div
      ref={ref}
      id="printable-sdlc-sheet"
      className={`relative w-full max-w-[794px] min-h-[1123px] mx-auto bg-white text-zinc-900 p-8 sm:p-11 shadow-md border border-zinc-200 overflow-hidden flex flex-col justify-between ${className}`}
      style={{
        boxSizing: 'border-box',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
    >
      {/* Subtle Rotated Grove Watermark */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0"
      >
        <img
          src={logoGrove}
          alt=""
          className="w-[380px] h-[380px] object-contain opacity-[0.04]"
          style={{ transform: 'rotate(15deg)' }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#0e3d3b]">
          <div className="flex items-center gap-3.5">
            <img
              src={logoGrove}
              alt="Grove Logo"
              className="w-12 h-12 object-contain"
            />
            <div>
              <h1 className="text-base font-black tracking-tight text-zinc-900">
                {studioProfile.studioName.toUpperCase()}
              </h1>
              <p className="text-[11px] text-zinc-500">
                Enterprise Workspace & Software Delivery Studio
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="inline-block px-2.5 py-0.5 rounded bg-[#0e3d3b] text-white text-[10px] font-bold uppercase tracking-wider">
              {scopeTitle}
            </span>
            <p className="text-xs font-bold text-zinc-900 mt-1.5">
              {workspace?.name || 'Workspace'}
            </p>
            <p className="text-[10px] text-zinc-500">
              {workspace?.category || 'Engineering'} • Generated {generatedLabel}
            </p>
          </div>
        </div>

        {/* Mode 1: Single Document */}
        {mode === 'document' && doc && (
          <div className="space-y-4">
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
              <div>
                <span className="text-zinc-500 block">SDLC Phase</span>
                <span className="font-bold text-zinc-900">
                  P{phase?.phaseNumber}: {phase?.title}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Track</span>
                <span className="font-bold text-zinc-900">
                  {TRACK_LABELS[doc.track] || doc.track}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Type</span>
                <span className="font-bold text-zinc-900 capitalize">{doc.docType}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Status</span>
                <span className="font-bold uppercase text-zinc-900">{doc.status}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-black text-zinc-900 tracking-tight">
                {doc.title}
              </h2>
              <p className="text-[11px] text-zinc-500">
                Owner: <strong className="text-zinc-800">{doc.owner?.name || doc.owner?.username || 'Unassigned'}</strong>
                {doc.updatedAt ? ` • Last updated ${new Date(doc.updatedAt).toLocaleDateString('en-US')}` : ''}
              </p>
            </div>

            <DocumentBlock doc={doc} showHeader={false} />
          </div>
        )}

        {/* Mode 2: Single Phase */}
        {mode === 'phase' && phase && <PhaseSection phase={phase} />}

        {/* Mode 3: Full 8-Phase Dossier */}
        {mode === 'dossier' && (
          <div className="space-y-6">
            {/* Executive Summary Strip */}
            <div className="sdlc-print-block grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-zinc-500">SDLC Progress</p>
                <p className="text-lg font-black text-zinc-900 tabular-nums mt-0.5">
                  {summary.completedPhases || 0} / {summary.totalPhases || 0}
                </p>
                <p className="text-[10px] text-emerald-700 font-semibold tabular-nums">
                  {summary.progressPercent || 0}% complete
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-zinc-500">Artifacts</p>
                <p className="text-lg font-black text-zinc-900 tabular-nums mt-0.5">
                  {summary.totalDocuments || 0}
                </p>
                <p className="text-[10px] text-zinc-600 tabular-nums">
                  {summary.approvedDocuments || 0} approved
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-zinc-500">50/50 Paid</p>
                <p className="text-sm font-black text-zinc-900 tabular-nums mt-1">
                  {formatRupiah(invoicesSummary.totalPaid)}
                </p>
                <p className="text-[10px] text-zinc-600 tabular-nums">
                  Pending: {formatRupiah(invoicesSummary.totalPending)}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-zinc-500">Tickets</p>
                <p className="text-lg font-black text-zinc-900 tabular-nums mt-0.5">
                  {tasksTelemetry.resolved || 0} / {tasksTelemetry.total || 0}
                </p>
                <p className="text-[10px] text-zinc-600 tabular-nums">
                  {tasksTelemetry.activeCount || 0} active
                </p>
              </div>
            </div>

            {phases.map((p) => (
              <PhaseSection key={p.id} phase={p} />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-8 pt-3 border-t border-zinc-200 flex items-center justify-between text-[10px] text-zinc-400">
        <span>{studioProfile.studioName} • {workspace?.name || 'Workspace'}</span>
        <span>{scopeTitle}</span>
      </div>
    </div>
  )
})

export default GroveSdlcDocument
