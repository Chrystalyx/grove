import React from 'react'
import { Mail, X, Copy, Check } from 'lucide-react'

export default function InquiryDetailModal({
  selectedInquiry,
  onClose,
  copyToClipboard,
  copiedEmail,
}) {
  if (!selectedInquiry) return null

  const SourceIcon = selectedInquiry.sourceIcon

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150 cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Mail className="w-3.5 h-3.5" />
            </div>
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              Contact Inquiry Details
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sender Overview */}
        <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                {selectedInquiry.sender.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100">
                  {selectedInquiry.sender}
                </h4>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {selectedInquiry.company} • {selectedInquiry.origin}
                </span>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 shadow-2xs">
              {SourceIcon && <SourceIcon className="w-4 h-4 rounded-md shrink-0" />}
              <span className="text-zinc-900 dark:text-zinc-100">{selectedInquiry.source}</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200/60 dark:border-zinc-800 text-xs">
            <div>
              <span className="text-[10px] text-zinc-400 block">Email Address:</span>
              <div className="flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-200">
                <span className="truncate">{selectedInquiry.email}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(selectedInquiry.email)}
                  className="p-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-md transition-colors text-zinc-400"
                  title="Copy email"
                >
                  {copiedEmail ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>
            <div>
              <span className="text-[10px] text-zinc-400 block">Estimated Budget:</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                {selectedInquiry.budget}
              </span>
            </div>
          </div>
        </div>

        {/* Message */}
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
            Inquiry Message
          </label>
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/30 border border-zinc-200/80 dark:border-zinc-800 rounded-xl text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed">
            "{selectedInquiry.message}"
          </div>
        </div>

        {/* Visitor Journey */}
        <div className="p-2.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 text-xs">
          <span className="font-bold text-blue-700 dark:text-blue-300 block mb-0.5 text-[11px]">
            Visitor Journey Route:
          </span>
          <span className="text-blue-900 dark:text-blue-200 font-mono text-[10px]">
            {selectedInquiry.journey}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
          <a
            href={`mailto:${selectedInquiry.email}?subject=Re: Inquiry on ${selectedInquiry.category}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Reply via Email</span>
          </a>
        </div>
      </div>
    </div>
  )
}
