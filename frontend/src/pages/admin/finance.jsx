import React, { useState } from 'react'
import { Download, Plus } from 'lucide-react'
import FinanceKpiCards from '@/components/admin/finance/financeKpiCards'
import CashFlowChart from '@/components/admin/finance/cashFlowChart'
import ExpenseBreakdown from '@/components/admin/finance/expenseBreakdown'
import TransactionsLedger from '@/components/admin/finance/transactionsLedger'
import AddExpenseModal from '@/components/admin/finance/addExpenseModal'
import {
  initialKpiMetrics,
  initialCashFlowData,
  initialExpenseCategories,
  initialTransactions,
} from '@/components/admin/finance/financeData'

export default function FinancePage() {
  const [timePeriod, setTimePeriod] = useState('2026-ytd')
  const [transactionSearch, setTransactionSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)
  const [modalCategory, setModalCategory] = useState('Cloud Infrastructure')
  const [modalAccount, setModalAccount] = useState('Corporate Card (••••4812)')

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Finance & Cash Flow
          </h2>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Period Selector */}
          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTimePeriod('2026-ytd')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                timePeriod === '2026-ytd'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              YTD 2026
            </button>
            <button
              type="button"
              onClick={() => setTimePeriod('q3')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                timePeriod === 'q3'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              Q3 2026
            </button>
          </div>

          {/* Export Report */}
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors text-zinc-700 dark:text-zinc-300 shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export Report</span>
          </button>

          {/* Quick Add Expense */}
          <button
            type="button"
            onClick={() => setIsAddExpenseOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Top 4 Financial KPI Cards */}
      <FinanceKpiCards kpiMetrics={initialKpiMetrics} />

      {/* Cash Flow Analysis & Expense Breakdown (2 Col Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CashFlowChart cashFlowData={initialCashFlowData} />
        <ExpenseBreakdown expenseCategories={initialExpenseCategories} />
      </div>

      {/* Financial Transactions & Inflows/Outflows Ledger */}
      <TransactionsLedger
        transactions={initialTransactions}
        transactionSearch={transactionSearch}
        setTransactionSearch={setTransactionSearch}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
      />

      {/* Add Expense Modal */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        modalCategory={modalCategory}
        setModalCategory={setModalCategory}
        modalAccount={modalAccount}
        setModalAccount={setModalAccount}
        onSubmit={() => setIsAddExpenseOpen(false)}
      />
    </div>
  )
}
