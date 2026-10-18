import React from 'react'
import { Printer, X } from 'lucide-react'

export default function InvoicePreviewModal({ selectedInvoice, onClose }) {
  if (!selectedInvoice) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Top Bar inside Invoice */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
              G
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                Grove Technologies Inc.
              </h3>
              <p className="text-xs text-zinc-400">Cloud & IT Service Solutions</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              title="Print invoice"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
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
              {selectedInvoice.client}
            </h4>
            <p className="text-zinc-500 dark:text-zinc-400">{selectedInvoice.contact}</p>
          </div>
          <div className="text-right">
            <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100 block">
              {selectedInvoice.id}
            </span>
            <p className="text-zinc-400 mt-1">Issue Date: {selectedInvoice.issueDate}</p>
            <p className="text-zinc-400">Due Date: {selectedInvoice.dueDate}</p>
          </div>
        </div>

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
              {selectedInvoice.items?.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-3 font-medium text-zinc-800 dark:text-zinc-200">
                    {item.desc}
                  </td>
                  <td className="py-3 px-3 text-center text-zinc-500">{item.qty}</td>
                  <td className="py-3 px-3 text-right font-mono text-zinc-500">
                    Rp {item.price.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    Rp {(item.price * item.qty).toLocaleString('id-ID')}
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
              Bank Mandiri • Acc: 132-00-9842109-1 (IDR)
            </p>
            <p className="text-[11px] text-zinc-400">Swift Code: BMRIIDJA</p>
          </div>

          <div className="text-right space-y-1">
            <span className="text-zinc-400">Total Due:</span>
            <h3 className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
              Rp {selectedInvoice.amount.toLocaleString('id-ID')}
            </h3>
          </div>
        </div>
      </div>
    </div>
  )
}
