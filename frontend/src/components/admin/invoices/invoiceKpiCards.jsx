import React from 'react'
import { FileText, CheckCircle2, Clock, AlertCircle } from 'lucide-react'

export default function InvoiceKpiCards({
  totalInvoiced = 0,
  paidTotal = 0,
  pendingTotal = 0,
  overdueTotal = 0,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Invoiced */}
      <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Total Invoiced
          </span>
          <FileText className="w-4 h-4 text-blue-500" />
        </div>
        <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-2">
          Rp {totalInvoiced.toLocaleString('id-ID')}
        </h3>
      </div>

      {/* Paid & Collected */}
      <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Paid & Collected
          </span>
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
        </div>
        <h3 className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 mt-2">
          Rp {paidTotal.toLocaleString('id-ID')}
        </h3>
      </div>

      {/* Pending Clearance */}
      <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Pending Clearance
          </span>
          <Clock className="w-4 h-4 text-amber-500" />
        </div>
        <h3 className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400 mt-2">
          Rp {pendingTotal.toLocaleString('id-ID')}
        </h3>
      </div>

      {/* Overdue */}
      <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Overdue Invoices
          </span>
          <AlertCircle className="w-4 h-4 text-rose-500" />
        </div>
        <h3 className="text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400 mt-2">
          Rp {overdueTotal.toLocaleString('id-ID')}
        </h3>
      </div>
    </div>
  )
}
