import React, { useEffect } from 'react'
import { Printer, X, Loader2 } from 'lucide-react'
import { formatRupiah } from '@/helpers'
import { useStudioProfile } from '@/context/studioProfileContext'

const STATUS_OPTIONS = [
  {
    id: 'pending',
    label: 'Pending',
    active: 'bg-amber-600 text-white border-amber-600',
  },
  {
    id: 'paid',
    label: 'Paid',
    active: 'bg-emerald-600 text-white border-emerald-600',
  },
  {
    id: 'overdue',
    label: 'Overdue',
    active: 'bg-rose-600 text-white border-rose-600',
  },
  {
    id: 'cancelled',
    label: 'Cancelled',
    active: 'bg-zinc-700 text-white border-zinc-700 dark:bg-zinc-200 dark:text-zinc-900 dark:border-zinc-200',
  },
]

export default function InvoiceDetailsModal({
  invoice,
  onClose,
  onOpenPdf,
  onUpdateStatus,
  isUpdating = false,
}) {
  const { studioProfile } = useStudioProfile()

  // Close modal on Escape key press
  useEffect(() => {
    if (!invoice) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [invoice, onClose])

  if (!invoice) return null

  const items =
    Array.isArray(invoice.items) && invoice.items.length > 0
      ? invoice.items
      : [
          {
            desc: invoice.service || 'Grove Enterprise Engineering Workspace Services',
            qty: 1,
            price: Number(invoice.amount) || 0,
          },
        ]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Top Bar inside Invoice */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0e3d3b] text-white font-bold flex items-center justify-center text-sm shadow-xs">
              G
            </div>
            <div>
              <h3
                id="invoice-details-title"
                className="font-bold text-base text-zinc-900 dark:text-zinc-100"
              >
                {studioProfile.studioName}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Cloud & IT Workspace Studio Solutions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onOpenPdf && (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenPdf(invoice)
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-medium transition-colors text-xs cursor-pointer border border-emerald-500/20"
                title="Open Printable PDF Invoice"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>PDF Preview</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Close invoice details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Meta Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-zinc-400">Billed To:</span>
            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-0.5">
              {invoice.client}
            </h4>
            <p className="text-zinc-500 dark:text-zinc-400">{invoice.contact}</p>
            {invoice.workspace?.name && (
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Workspace: {invoice.workspace.name}
              </p>
            )}
          </div>
          <div className="text-right">
            <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100 block">
              {invoice.id}
            </span>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">
              Issue Date: {invoice.issueDate}
            </p>
            <p className="text-zinc-500 dark:text-zinc-400">
              Due Date: {invoice.dueDate}
            </p>
            <div className="mt-1">
              <span
                className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-sm uppercase tracking-wide ${
                  invoice.status === 'paid'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : invoice.status === 'overdue'
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                    : invoice.status === 'cancelled'
                    ? 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                }`}
              >
                {invoice.status}
              </span>
            </div>
          </div>
        </div>

        {/* Status Update Controls */}
        {onUpdateStatus && (
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                Update Status
              </span>
              {isUpdating && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_OPTIONS.map((opt) => {
                const isActive = invoice.status === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isUpdating || isActive}
                    onClick={() => onUpdateStatus(invoice, opt.id)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer disabled:cursor-default focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isActive
                        ? opt.active
                        : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 disabled:opacity-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
            {invoice.status !== 'paid' && (
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Marking as Paid records a settled Client Revenue transaction in Finance.
              </p>
            )}
          </div>
        )}

        {/* Line Items Table */}
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 dark:bg-zinc-800/60 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-semibold">
              <tr>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
                <th className="py-2.5 px-3 text-right">Unit Price</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-3 font-medium text-zinc-800 dark:text-zinc-200">
                    {item.desc}
                  </td>
                  <td className="py-3 px-3 text-center text-zinc-500">{item.qty}</td>
                  <td className="py-3 px-3 text-right font-mono text-zinc-500 dark:text-zinc-400">
                    {formatRupiah(item.price)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    {formatRupiah(item.price * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total Calculation & Settlement Info */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
          <div>
            <span className="text-zinc-400 block mb-0.5">Payment Wire Details:</span>
            <p className="font-mono text-zinc-700 dark:text-zinc-300">
              {studioProfile.bankName} • Acc: {studioProfile.bankAccountNumber} (IDR)
            </p>
            <p className="text-[11px] text-zinc-400">
              {studioProfile.bankAccountHolder}
              {studioProfile.swiftCode ? ` • Swift Code: ${studioProfile.swiftCode}` : ''}
            </p>
          </div>

          <div className="text-right space-y-1">
            <span className="text-zinc-400">Total Due:</span>
            <h3 className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
              {formatRupiah(invoice.amount)}
            </h3>
          </div>
        </div>
      </div>
    </div>
  )
}
