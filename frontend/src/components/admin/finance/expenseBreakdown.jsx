import React from 'react'

export default function ExpenseBreakdown({ expenseCategories = [] }) {
  const totalOpex = expenseCategories.reduce((acc, cat) => {
    const rawVal =
      typeof cat.amount === 'number'
        ? cat.amount
        : Number(String(cat.amount || '').replace(/[^0-9]/g, '')) || 0
    return acc + rawVal
  }, 0)

  const formattedTotal = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(totalOpex)

  const formatAmount = (val) => {
    if (typeof val === 'number') {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
      }).format(val)
    }
    return val || 'Rp 0'
  }

  return (
    <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-4">
      <div>
        <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
          OpEx Breakdown
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Monthly operational expenses categorized by stack & team.
        </p>
      </div>

      {expenseCategories.length === 0 ? (
        <div className="py-10 text-center text-xs text-zinc-400 dark:text-zinc-500">
          No operational expense categories recorded yet. Use "Add Expense" above to record expenditures.
        </div>
      ) : (
        <div className="space-y-4 pt-1">
          {expenseCategories.map((cat, idx) => {
            const Icon = cat.icon
            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300">
                      {Icon && <Icon className="w-3.5 h-3.5" />}
                    </div>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[150px]">
                      {cat.category}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {formatAmount(cat.amount)}
                    </span>
                    <span className="text-zinc-400 ml-1.5 text-[11px]">({cat.share || 0}%)</span>
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${cat.color || 'bg-blue-500'}`}
                    style={{ width: `${cat.share || 0}%` }}
                  />
                </div>

                {cat.details && (
                  <p className="text-[10px] text-zinc-400 truncate">{cat.details}</p>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
        <span className="text-zinc-400">Total Monthly OpEx:</span>
        <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{formattedTotal}</span>
      </div>
    </div>
  )
}
