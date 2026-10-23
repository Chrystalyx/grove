import React, { useState, useMemo, useEffect } from 'react'
import { Search, CheckCircle2 } from 'lucide-react'
import CustomDropdown from '@/components/ui/customDropdown'
import TablePagination from '@/components/ui/tablePagination'

export default function TransactionsLedger({
  transactions = [],
  transactionSearch = '',
  setTransactionSearch,
  categoryFilter = 'all',
  setCategoryFilter,
  loading = false,
}) {
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 5

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesSearch =
        tx.title.toLowerCase().includes(transactionSearch.toLowerCase()) ||
        tx.category.toLowerCase().includes(transactionSearch.toLowerCase()) ||
        tx.method.toLowerCase().includes(transactionSearch.toLowerCase())

      if (categoryFilter === 'all') return matchesSearch
      if (categoryFilter === 'income') return matchesSearch && tx.type === 'income'
      if (categoryFilter === 'expense') return matchesSearch && tx.type === 'expense'
      return matchesSearch
    })
  }, [transactions, transactionSearch, categoryFilter])

  // Reset to first page when search or category filter updates
  useEffect(() => {
    setCurrentPage(1)
  }, [transactionSearch, categoryFilter])

  const totalPages = Math.ceil(filteredTransactions.length / pageSize) || 1
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredTransactions.slice(start, start + pageSize)
  }, [filteredTransactions, currentPage, pageSize])

  return (
    <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
            Transactions & Audit Ledger
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Verified incoming customer settlements, cloud billing charges, and SaaS debits.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search ledger..."
              value={transactionSearch}
              onChange={(e) => setTransactionSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-zinc-500 text-zinc-900 dark:text-zinc-100 outline-hidden w-40 sm:w-52"
            />
          </div>

          <CustomDropdown
            value={categoryFilter}
            onChange={setCategoryFilter}
            align="right"
            options={[
              { value: 'all', label: 'All Types' },
              { value: 'income', label: 'Income Only', dotColor: 'bg-emerald-500' },
              { value: 'expense', label: 'Expenses Only', dotColor: 'bg-rose-500' },
            ]}
          />
        </div>
      </div>

      {/* Ledger Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3">Description</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Payment Method</th>
              <th className="py-3 px-3 text-right">Amount</th>
              <th className="py-3 px-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`tx-skeleton-${idx}`} className="animate-pulse">
                  <td className="py-3.5 px-3">
                    <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded font-mono" />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="h-3.5 w-36 sm:w-48 bg-zinc-200 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="h-5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="h-3.5 w-28 bg-zinc-200 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded ml-auto" />
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-full ml-auto" />
                  </td>
                </tr>
              ))
            ) : paginatedTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-zinc-400">
                  No transactions found.
                </td>
              </tr>
            ) : (
              <>
                {paginatedTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3 px-3 font-mono text-zinc-500 dark:text-zinc-400">
                      {tx.date}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {tx.title}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">
                      {tx.method}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono font-bold ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-zinc-900 dark:text-zinc-100'
                      }`}
                    >
                      {tx.amount}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Settled</span>
                      </span>
                    </td>
                  </tr>
                ))}

                {/* Pad remaining slots up to 5 with skeleton shimmer rows */}
                {paginatedTransactions.length < 5 &&
                  Array.from({ length: 5 - paginatedTransactions.length }).map((_, idx) => (
                    <tr key={`tx-skeleton-pad-${idx}`} className="animate-pulse">
                      <td className="py-3.5 px-3">
                        <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded font-mono" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-3.5 w-36 sm:w-48 bg-zinc-200 dark:bg-zinc-800 rounded" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-3.5 w-28 bg-zinc-200 dark:bg-zinc-800 rounded" />
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded ml-auto" />
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-full ml-auto" />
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
          totalItems={filteredTransactions.length}
          pageSize={pageSize}
          itemName="transactions"
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  )
}
