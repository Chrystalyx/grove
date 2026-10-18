import React from 'react'
import { X } from 'lucide-react'
import CustomDropdown from '@/components/ui/customDropdown'

export default function AddExpenseModal({
  isOpen,
  onClose,
  modalCategory,
  setModalCategory,
  modalAccount,
  setModalAccount,
  onSubmit,
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
            Log New Operational Expense
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (onSubmit) onSubmit(e)
            else onClose()
          }}
          className="space-y-3.5 text-xs"
        >
          <div>
            <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Vendor / Expense Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Cloudflare Pro Domain Protection"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Amount (Rp IDR)
              </label>
              <input
                type="number"
                step="1000"
                required
                placeholder="2500000"
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Category
              </label>
              <CustomDropdown
                value={modalCategory}
                onChange={setModalCategory}
                className="w-full"
                popoverWidth="w-full"
                options={[
                  { value: 'Cloud Infrastructure', label: 'Cloud Infrastructure' },
                  { value: 'SaaS Tooling', label: 'SaaS Tooling' },
                  { value: 'Team Payroll', label: 'Team Payroll' },
                  { value: 'Legal & Admin', label: 'Legal & Admin' },
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Payment Account
            </label>
            <CustomDropdown
              value={modalAccount}
              onChange={setModalAccount}
              className="w-full"
              popoverWidth="w-full"
              options={[
                { value: 'Corporate Card (••••4812)', label: 'Corporate Card (••••4812)' },
                { value: 'Operating Bank Account', label: 'Operating Bank Account' },
                { value: 'Stripe Balance Debit', label: 'Stripe Balance Debit' },
              ]}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Record Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
