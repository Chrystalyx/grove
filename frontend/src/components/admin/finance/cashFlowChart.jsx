import React from 'react'

export default function CashFlowChart({ cashFlowData = [] }) {
  const maxRevenue = cashFlowData.length > 0 ? Math.max(...cashFlowData.map((d) => Number(d.revenue) || 0), 1) : 1

  const totalRev = cashFlowData.reduce((acc, d) => acc + (Number(d.revenue) || 0), 0)
  const totalExp = cashFlowData.reduce((acc, d) => acc + (Number(d.expenses) || 0), 0)
  const netProfit = totalRev - totalExp
  const retentionPct = totalRev > 0 ? ((netProfit / totalRev) * 100).toFixed(1) : '0'

  const formatIDR = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0)

  return (
    <div className="lg:col-span-2 p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
            Monthly Cash Flow & Margin
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Comparison of incoming SaaS revenue vs operational cloud & team expenditure.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-emerald-500 inline-block" />
            <span className="text-zinc-500 dark:text-zinc-400">Monthly Revenue</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-zinc-300 dark:bg-zinc-700 inline-block" />
            <span className="text-zinc-500 dark:text-zinc-400">OpEx Burn</span>
          </div>
        </div>
      </div>

      {/* Bar Chart Representation */}
      <div className="pt-6 pb-2 border-b border-zinc-100 dark:border-zinc-800">
        {cashFlowData.length === 0 ? (
          <div className="h-52 flex flex-col items-center justify-center text-center text-xs text-zinc-400 dark:text-zinc-500">
            <span>No monthly cash flow data recorded yet.</span>
            <span className="text-[11px] text-zinc-400/80 mt-1">Data will populate automatically as transactions or cash flow items are registered.</span>
          </div>
        ) : (
          <div className="h-52 flex items-end gap-3 sm:gap-6">
            {cashFlowData.map((item, idx) => {
              const revVal = Number(item.revenue) || 0
              const expVal = Number(item.expenses) || 0
              const netVal = Number(item.net) || (revVal - expVal)
              const revHeight = Math.round((revVal / maxRevenue) * 100)
              const expHeight = Math.round((expVal / maxRevenue) * 100)

              return (
                <div
                  key={idx}
                  className="group relative flex-1 h-full flex flex-col justify-end items-center"
                >
                  {/* Hover Tooltip */}
                  <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-[11px] font-medium shadow-xl whitespace-nowrap">
                    <div>Revenue: {formatIDR(revVal)}</div>
                    <div className="text-[10px] opacity-75">
                      OpEx: {formatIDR(expVal)} (Net {netVal >= 0 ? `+${formatIDR(netVal)}` : formatIDR(netVal)})
                    </div>
                  </div>

                  {/* Dual Bars */}
                  <div className="w-full flex items-end justify-center gap-1.5 h-full">
                    {/* Revenue Bar */}
                    <div
                      className="w-1/2 max-w-[20px] rounded-t-md bg-emerald-500 group-hover:bg-emerald-400 transition-all shadow-xs"
                      style={{ height: `${revHeight}%` }}
                    />
                    {/* Expense Bar */}
                    <div
                      className="w-1/2 max-w-[20px] rounded-t-md bg-zinc-300 dark:bg-zinc-700 group-hover:bg-zinc-400 dark:group-hover:bg-zinc-600 transition-all shadow-xs"
                      style={{ height: `${expHeight}%` }}
                    />
                  </div>

                  {/* Month Label */}
                  <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-3 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                    {item.month}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Quick Metrics Footer */}
      <div className="grid grid-cols-3 gap-3 text-xs pt-1">
        <div>
          <span className="text-zinc-400">Total Revenue:</span>
          <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-0.5">
            {formatIDR(totalRev)}
          </p>
        </div>
        <div>
          <span className="text-zinc-400">Total OpEx:</span>
          <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-0.5">
            {formatIDR(totalExp)}
          </p>
        </div>
        <div>
          <span className="text-zinc-400">Net Profit Retention:</span>
          <p className={`font-bold text-sm mt-0.5 ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {netProfit >= 0 ? `+${formatIDR(netProfit)}` : formatIDR(netProfit)} ({retentionPct}%)
          </p>
        </div>
      </div>
    </div>
  )
}
