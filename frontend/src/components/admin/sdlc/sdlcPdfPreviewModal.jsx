import React, { useRef, useState, useEffect } from 'react'
import { Printer, Download, X, Loader2 } from 'lucide-react'
import GroveSdlcDocument from './groveSdlcDocument'
import { generateDocumentPdf, printHtmlDocument } from '@/helpers'
import { useToast } from '@/context/toastContext'

function sanitizeFilename(value) {
  return String(value || 'document')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function SdlcPdfPreviewModal({
  preview,
  workspace,
  phases = [],
  summary = {},
  invoicesSummary = {},
  tasksTelemetry = {},
  onClose,
}) {
  const documentRef = useRef(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const toast = useToast()

  useEffect(() => {
    if (!preview) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [preview, onClose])

  if (!preview) return null

  const { mode = 'document', phase = null, doc = null } = preview

  const headerTitle =
    mode === 'dossier'
      ? `SDLC Dossier Preview: ${workspace?.name || 'Workspace'}`
      : mode === 'phase'
        ? `Phase ${phase?.phaseNumber} Preview: ${phase?.title || ''}`
        : `Document Preview: ${doc?.title || 'Artifact'}`

  const headerSubtitle =
    mode === 'dossier'
      ? `${phases.length} phases • ${summary.totalDocuments || 0} artifacts`
      : mode === 'phase'
        ? `${workspace?.name || 'Workspace'} • ${(phase?.documents || []).length} documents`
        : `Phase ${phase?.phaseNumber}: ${phase?.title || ''} • ${doc?.track || ''}`

  const filename =
    mode === 'dossier'
      ? `Grove_SDLC_Dossier_${sanitizeFilename(workspace?.name)}.pdf`
      : mode === 'phase'
        ? `Grove_SDLC_P${phase?.phaseNumber}_${sanitizeFilename(phase?.title)}.pdf`
        : `Grove_SDLC_${sanitizeFilename(doc?.title)}.pdf`

  const handlePrint = () => {
    if (documentRef.current) {
      printHtmlDocument(documentRef.current, headerTitle, 'printable-sdlc-sheet')
    } else {
      window.print()
    }
  }

  const handleDownloadPdf = async () => {
    if (!documentRef.current || isDownloading) return
    setIsDownloading(true)
    try {
      await generateDocumentPdf(documentRef.current, filename)
      toast.success(
        'PDF Downloaded Successfully',
        `${filename} has been saved to your downloads.`
      )
    } catch (err) {
      toast.error(
        'PDF Generation Failed',
        err?.message || 'Unable to generate PDF document. Please use the Print option.'
      )
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sdlc-pdf-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-zinc-950/75 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[95vh]">
        {/* Sticky Modal Header Toolbar */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div className="min-w-0">
            <h3
              id="sdlc-pdf-modal-title"
              className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 truncate"
            >
              {headerTitle}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
              {headerSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
              title="Print document or save as PDF via system dialog"
            >
              <Printer className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span className="hidden sm:inline">Print PDF</span>
              <span className="sm:hidden">Print</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e3d3b] hover:bg-[#0a2f2d] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Download document directly as an A4 PDF file"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download PDF</span>
                  <span className="sm:hidden">Download</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Close document preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable A4 Canvas */}
        <div className="flex-1 p-3 sm:p-6 overflow-y-auto bg-zinc-200/60 dark:bg-zinc-950/70">
          <div className="flex justify-center">
            <GroveSdlcDocument
              ref={documentRef}
              mode={mode}
              workspace={workspace}
              phase={phase}
              doc={doc}
              phases={phases}
              summary={summary}
              invoicesSummary={invoicesSummary}
              tasksTelemetry={tasksTelemetry}
              className="shadow-xl"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
