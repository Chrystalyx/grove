import React, { useRef, useState, useEffect } from 'react'
import { Printer, Download, X, Loader2 } from 'lucide-react'
import GroveInvoiceDocument from './groveInvoiceDocument'
import { generateInvoicePdf, printInvoiceDocument } from '@/helpers'
import { useToast } from '@/context/toastContext'

export default function InvoicePreviewModal({ selectedInvoice, onClose }) {
  const documentRef = useRef(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const toast = useToast()

  // Close modal on Escape key press
  useEffect(() => {
    if (!selectedInvoice) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedInvoice, onClose])

  if (!selectedInvoice) return null

  const handlePrint = () => {
    if (documentRef.current) {
      printInvoiceDocument(documentRef.current)
    } else {
      window.print()
    }
  }

  const handleDownloadPdf = async () => {
    if (!documentRef.current || isDownloading) return
    setIsDownloading(true)
    try {
      const filename = `Grove_Invoice_${selectedInvoice.id || 'INV'}.pdf`
      await generateInvoicePdf(documentRef.current, filename)
      toast.success(
        'PDF Downloaded Successfully',
        `Invoice ${selectedInvoice.id} has been saved to your downloads.`
      )
    } catch (err) {
      toast.error(
        'PDF Generation Failed',
        err?.message || 'Unable to generate PDF invoice. Please use the Print option.'
      )
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-zinc-950/75 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[95vh]">
        {/* Sticky Modal Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div>
            <h3
              id="invoice-modal-title"
              className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100"
            >
              Invoice Preview: {selectedInvoice.id}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {selectedInvoice.client} • {selectedInvoice.service}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2">
            {/* Direct Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
              title="Print invoice or save as PDF via system dialog"
            >
              <Printer className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span className="hidden sm:inline">Print PDF</span>
              <span className="sm:hidden">Print</span>
            </button>

            {/* Direct Download PDF Button */}
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e3d3b] hover:bg-[#0a2f2d] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Download invoice directly as a PDF file"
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

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Close invoice preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Canvas */}
        <div className="flex-1 p-3 sm:p-6 overflow-y-auto bg-zinc-200/60 dark:bg-zinc-950/70">
          <div className="flex justify-center">
            <GroveInvoiceDocument
              ref={documentRef}
              invoice={selectedInvoice}
              className="shadow-xl"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
