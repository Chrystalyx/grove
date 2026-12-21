import React, { useState, useMemo, useEffect } from 'react'
import { Search, Eye, Printer, ChevronDown } from 'lucide-react'
import { formatRupiah } from '@/helpers'
import TablePagination from '@/components/ui/tablePagination'

const statusTabs = [
  { id: 'all', label: 'All Invoices' },
  { id: 'paid', label: 'Paid' },
  { id: 'pending', label: 'Pending' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'cancelled', label: 'Cancelled' },
]

const STATUS_SELECT_STYLES = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300',
  pending: 'bg-amber-50 text-amber-700 border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300',
  overdue: 'bg-rose-50 text-rose-700 border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300',
  cancelled: 'bg-zinc-100 text-zinc-600 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
}

export default function InvoiceTable({
  invoices = [],
  loading = false,
  activeTab = 'all',
  setActiveTab,
  searchQuery = '',
  setSearchQuery,
  onViewInvoice,
  onPdfInvoice,
  onSelectInvoice,
  onUpdateStatus,
  updatingStatusId = null,
}) {
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 5

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesSearch =
        inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.service.toLowerCase().includes(searchQuery.toLowerCase())

      if (activeTab === 'all') return matchesSearch
      return matchesSearch && inv.status === activeTab
    })
  }, [invoices, searchQuery, activeTab])

  // Reset to first page when search or tab filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, activeTab])

  const totalPages = Math.ceil(filteredInvoices.length / pageSize) || 1
  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredInvoices.slice(start, start + pageSize)
  }, [filteredInvoices, currentPage, pageSize])

  return (
    <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-4">
      {/* Filter Tabs & Search Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Status Tabs */}
        <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs font-medium">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-semibold shadow-2xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
          <input
            type="text"
            placeholder="Search invoice #, client, service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden w-56 sm:w-64"
          />
        </div>
      </div>

      {/* Invoices List */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">
              <th className="py-3 px-3">Invoice Number</th>
              <th className="py-3 px-3">Client & Contact</th>
              <th className="py-3 px-3">Service Scope</th>
              <th className="py-3 px-3">Due Date</th>
              <th className="py-3 px-3 text-right">Amount</th>
              <th className="py-3 px-3 text-center">Status</th>
              <th className="py-3 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`inv-skeleton-${idx}`} className="animate-pulse">
                  <td className="py-3.5 px-3">
                    <div className="h-3.5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded font-mono" />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="h-3.5 w-28 bg-zinc-200 dark:bg-zinc-800 rounded mb-1" />
                    <div className="h-2.5 w-36 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="h-3.5 w-40 bg-zinc-200 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded font-mono" />
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="h-3.5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded font-mono ml-auto" />
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-full mx-auto" />
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <div className="h-6 w-14 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-6 w-14 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                  </td>
                </tr>
              ))
            ) : paginatedInvoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-zinc-400">
                  No invoices found matching criteria.
                </td>
              </tr>
            ) : (
              <>
                {paginatedInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-3 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                      {inv.id}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {inv.client}
                      </div>
                      <div className="text-[11px] text-zinc-400">{inv.contact}</div>
                    </td>
                    <td className="py-3.5 px-3 max-w-[220px]">
                      <span className="truncate block text-zinc-700 dark:text-zinc-300">
                        {inv.service}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-zinc-500 dark:text-zinc-400">
                      {inv.dueDate}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                      {formatRupiah(inv.amount)}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="relative inline-flex items-center">
                        <select
                          aria-label={`Change status for invoice ${inv.id}`}
                          value={inv.status}
                          disabled={updatingStatusId === inv.id}
                          onChange={(e) => onUpdateStatus && onUpdateStatus(inv, e.target.value)}
                          className={`appearance-none pl-2.5 pr-6 py-1 rounded-full text-[11px] font-semibold border outline-hidden cursor-pointer transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-blue-500 ${
                            STATUS_SELECT_STYLES[inv.status] || STATUS_SELECT_STYLES.pending
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="overdue">Overdue</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <ChevronDown className="w-3 h-3 pointer-events-none absolute right-2 opacity-70" />
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (onViewInvoice) onViewInvoice(inv)
                            else if (onSelectInvoice) onSelectInvoice(inv)
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 font-medium transition-colors text-xs cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
                          title="View invoice details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (onPdfInvoice) onPdfInvoice(inv)
                            else if (onSelectInvoice) onSelectInvoice(inv)
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-medium transition-colors text-xs cursor-pointer border border-emerald-500/20 focus-visible:ring-2 focus-visible:ring-emerald-500"
                          title="Print or download PDF invoice"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Pad remaining slots up to 5 with skeleton shimmer rows */}
                {paginatedInvoices.length < 5 &&
                  Array.from({ length: 5 - paginatedInvoices.length }).map((_, idx) => (
                    <tr key={`inv-skeleton-pad-${idx}`} className="animate-pulse">
                      <td className="py-3.5 px-3">
                        <div className="h-3.5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded font-mono" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-3.5 w-28 bg-zinc-200 dark:bg-zinc-800 rounded mb-1" />
                        <div className="h-2.5 w-36 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-3.5 w-40 bg-zinc-200 dark:bg-zinc-800 rounded" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded font-mono" />
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="h-3.5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded font-mono ml-auto" />
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-full mx-auto" />
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <div className="h-6 w-14 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                          <div className="h-6 w-14 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                        </div>
                      </td>
                    </tr>
                  ))}
              </>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Per 5 Items */}
      {!loading && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredInvoices.length}
          pageSize={pageSize}
          itemName="invoices"
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  )
}
