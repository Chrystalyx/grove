import React, { useState, useMemo } from 'react'
import {
  Download,
  Plus,
  TrendingUp,
  Wallet,
  DollarSign,
  Sparkles,
  Server,
  Users,
  Layers,
  Shield,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import FinanceKpiCards from '@/components/admin/finance/financeKpiCards'
import CashFlowChart from '@/components/admin/finance/cashFlowChart'
import ExpenseBreakdown from '@/components/admin/finance/expenseBreakdown'
import TransactionsLedger from '@/components/admin/finance/transactionsLedger'
import AddExpenseModal from '@/components/admin/finance/addExpenseModal'
import { financeService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useToast } from '@/context/toastContext'

export default function FinancePage() {
  const toast = useToast()
  const [timePeriod, setTimePeriod] = useState('2026-ytd')
  const [transactionSearch, setTransactionSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)
  const [modalCategory, setModalCategory] = useState('Cloud Infrastructure')
  const [modalAccount, setModalAccount] = useState('Corporate Card (••••4812)')
  const [modalTitle, setModalTitle] = useState('')
  const [modalAmount, setModalAmount] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // API Queries
  const { data: kpiData, loading: kpiLoading, refetch: refetchKpi } = useApi(() =>
    financeService.getKpis()
  )
  const { data: cashFlowDataRaw, loading: cfLoading } = useApi(() =>
    financeService.getCashFlow()
  )
  const { data: expenseBreakdownRaw, loading: ebLoading } = useApi(() =>
    financeService.getExpenseBreakdown()
  )
  const {
    data: transactionsRaw,
    loading: txLoading,
    error: txError,
    refetch: refetchTransactions,
  } = useApi(() => financeService.getTransactions({ limit: 100 }))

  // Format IDR Currency
  const formatIDR = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(val) || 0)

  // 1. KPI Cards Mapping
  const kpiMetrics = useMemo(() => {
    const raw = kpiData?.data || kpiData || {}
    const mrr = raw.mrr || 0
    const arr = raw.arr || mrr * 12
    const totalCash = raw.totalCashBalance || 0
    const netBurn = raw.netBurnRate || 0
    const margin = raw.grossMargin || '0%'

    return [
      {
        title: 'Monthly Recurring Revenue (MRR)',
        value: formatIDR(mrr),
        change: mrr > 0 ? `${formatIDR(mrr)}/mo` : '',
        isPositive: true,
        subtext: arr > 0 ? `ARR Runrate: ${formatIDR(arr)}` : 'Annualized Runrate',
        icon: TrendingUp,
        color: 'text-emerald-500 bg-emerald-500/10',
      },
      {
        title: 'Total Cash Balance',
        value: formatIDR(totalCash),
        change: '',
        isPositive: true,
        subtext:
          netBurn > 0
            ? `${(totalCash / netBurn).toFixed(1)} Months Runway`
            : 'Operational reserve',
        icon: Wallet,
        color: 'text-blue-500 bg-blue-500/10',
      },
      {
        title: 'Net Burn Rate',
        value: netBurn > 0 ? `-${formatIDR(netBurn)}/mo` : `${formatIDR(0)}/mo`,
        change: '',
        isPositive: false,
        subtext: 'Monthly operational expenditure',
        icon: DollarSign,
        color: 'text-amber-500 bg-amber-500/10',
      },
      {
        title: 'Gross Margin',
        value: typeof margin === 'number' ? `${margin}%` : (margin || '0%'),
        change: '',
        isPositive: true,
        subtext: 'Gross operating margin',
        icon: Sparkles,
        color: 'text-violet-500 bg-violet-500/10',
      },
    ]
  }, [kpiData])

  // 2. Cash Flow Chart Data
  const cashFlowData = useMemo(() => {
    const rows =
      cashFlowDataRaw?.data ||
      (Array.isArray(cashFlowDataRaw) ? cashFlowDataRaw : [])
    return Array.isArray(rows) ? rows : []
  }, [cashFlowDataRaw])

  // 3. Expense Categories Breakdown
  const expenseCategories = useMemo(() => {
    const rows =
      expenseBreakdownRaw?.data ||
      (Array.isArray(expenseBreakdownRaw) ? expenseBreakdownRaw : [])
    if (!Array.isArray(rows) || rows.length === 0) return []
    return rows.map((cat) => ({
      ...cat,
      icon: cat.category?.toLowerCase().includes('cloud')
        ? Server
        : cat.category?.toLowerCase().includes('payroll')
        ? Users
        : cat.category?.toLowerCase().includes('software')
        ? Layers
        : Shield,
    }))
  }, [expenseBreakdownRaw])

  // 4. Transactions Ledger
  const transactions = useMemo(() => {
    const rows = Array.isArray(transactionsRaw)
      ? transactionsRaw
      : transactionsRaw?.data || []
    return rows.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      type: t.type,
      amount: Number(t.amount) || 0,
      paymentMethod: t.paymentMethod || t.payment_method || 'Bank Transfer',
      status: t.status || 'settled',
      date: t.transactionDate || t.transaction_date || t.createdAt,
    }))
  }, [transactionsRaw])

  // Handle Add Expense
  const handleAddExpenseSubmit = async (e) => {
    e.preventDefault()
    if (!modalTitle.trim() || !modalAmount) return

    setIsSubmitting(true)
    try {
      await financeService.createTransaction({
        title: modalTitle.trim(),
        category: modalCategory,
        type: 'expense',
        amount: Math.round(Number(modalAmount)),
        paymentMethod: modalAccount,
        status: 'settled',
        transactionDate: new Date().toISOString().slice(0, 10),
      })

      toast.success?.('Expense recorded successfully')
      setIsAddExpenseOpen(false)
      setModalTitle('')
      setModalAmount('')
      refetchTransactions()
      refetchKpi()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to record expense')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isLoadingAll = kpiLoading && cfLoading && txLoading

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Finance & Cash Flow
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Operational cash ledger, expense breakdown, and revenue reconciliation
          </p>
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

      {isLoadingAll && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Loading financial telemetry...
          </p>
        </div>
      )}

      {/* Top 4 Financial KPI Cards */}
      <FinanceKpiCards kpiMetrics={kpiMetrics} />

      {/* Cash Flow Analysis & Expense Breakdown (2 Col Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CashFlowChart cashFlowData={cashFlowData} />
        <ExpenseBreakdown expenseCategories={expenseCategories} />
      </div>

      {/* Financial Transactions & Inflows/Outflows Ledger */}
      <TransactionsLedger
        transactions={transactions}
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
        modalTitle={modalTitle}
        setModalTitle={setModalTitle}
        modalAmount={modalAmount}
        setModalAmount={setModalAmount}
        isSubmitting={isSubmitting}
        onSubmit={handleAddExpenseSubmit}
      />
    </div>
  )
}
