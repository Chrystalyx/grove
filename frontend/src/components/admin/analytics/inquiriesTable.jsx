import React, { useState, useMemo, useEffect } from 'react'
import { Mail, Search } from 'lucide-react'
import {
  InstagramIcon,
  TikTokIcon,
  TwitterXIcon,
  ThreadsIcon,
  FacebookIcon,
  GoogleIcon,
} from '@/components/common/brandIcons'
import TablePagination from '@/components/ui/tablePagination'

const filterTabs = [
  { id: 'all', label: 'All' },
  { id: 'instagram', label: 'Instagram', icon: InstagramIcon },
  { id: 'tiktok', label: 'TikTok', icon: TikTokIcon },
  { id: 'twitter', label: 'X (Twitter)', icon: TwitterXIcon },
  { id: 'threads', label: 'Threads', icon: ThreadsIcon },
  { id: 'google', label: 'Google', icon: GoogleIcon },
  { id: 'facebook', label: 'Facebook', icon: FacebookIcon },
]

export default function InquiriesTable({
  filteredInquiries = [],
  loading = false,
  inquirySearch = '',
  setInquirySearch,
  inquirySourceFilter = 'all',
  setInquirySourceFilter,
  onSelectInquiry,
  kpis = {},
}) {
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 5

  // Reset to first page when search or source tab filter updates
  useEffect(() => {
    setCurrentPage(1)
  }, [inquirySearch, inquirySourceFilter])

  const totalPages = Math.ceil(filteredInquiries.length / pageSize) || 1
  const paginatedInquiries = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredInquiries.slice(start, start + pageSize)
  }, [filteredInquiries, currentPage, pageSize])

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-500" />
            Contact Form Submissions
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800/50">
            {kpis.totalInquiries || 0} Submissions
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800/50">
            {kpis.conversionRate || '0%'} Conversion
          </span>
          {kpis.topChannel && kpis.topChannel !== 'None' && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800/50">
              Top: {kpis.topChannel} ({kpis.topChannelShare || '0%'})
            </span>
          )}
        </div>
      </div>

      {/* Search & Source Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search sender, email, topic, or location..."
            value={inquirySearch}
            onChange={(e) => setInquirySearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-hidden focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-zinc-100 dark:bg-zinc-800/80 rounded-xl text-xs font-semibold self-start sm:self-auto flex-wrap">
          {filterTabs.map((s) => {
            const FilterIcon = s.icon
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setInquirySourceFilter(s.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  inquirySourceFilter === s.id
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-bold'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {FilterIcon && <FilterIcon className="w-3.5 h-3.5 rounded-sm shrink-0" />}
                <span>{s.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-800/60 border-b border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[10px]">
              <th className="py-2.5 px-3.5">Sender</th>
              <th className="py-2.5 px-3.5">Inquiry Category</th>
              <th className="py-2.5 px-3.5">Source</th>
              <th className="py-2.5 px-3.5">Location</th>
              <th className="py-2.5 px-3.5">Date</th>
              <th className="py-2.5 px-3.5">Status</th>
              <th className="py-2.5 px-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`inq-skeleton-${idx}`} className="animate-pulse">
                  <td className="py-3 px-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                      <div className="space-y-1">
                        <div className="h-3 w-24 bg-zinc-200 dark:bg-zinc-800 rounded" />
                        <div className="h-2 w-16 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="h-3 w-28 bg-zinc-200 dark:bg-zinc-800 rounded mb-1" />
                    <div className="h-2 w-20 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="h-6 w-24 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="h-3 w-20 bg-zinc-200 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="h-3 w-16 bg-zinc-200 dark:bg-zinc-800 rounded mb-1" />
                    <div className="h-2 w-14 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
                  </td>
                  <td className="py-3 px-3.5 text-right">
                    <div className="h-6 w-20 rounded-lg bg-zinc-200 dark:bg-zinc-800 ml-auto" />
                  </td>
                </tr>
              ))
            ) : paginatedInquiries.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-zinc-400 text-xs">
                  No inquiries found matching criteria.
                </td>
              </tr>
            ) : (
              <>
                {paginatedInquiries.map((inq) => {
                  const SourceIcon = inq.sourceIcon
                  return (
                    <tr
                      key={inq.id}
                      onClick={() => onSelectInquiry(inq)}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center shrink-0 text-xs">
                            {inq.sender.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                              {inq.sender}
                            </span>
                            <span className="text-[10px] text-zinc-400">{inq.company}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3.5">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 block">
                          {inq.category}
                        </span>
                        <span className="text-[10px] text-zinc-400">Budget: {inq.budget}</span>
                      </td>

                      <td className="py-3 px-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 shadow-2xs">
                          {SourceIcon && <SourceIcon className="w-4 h-4 rounded-md shrink-0" />}
                          <span className="text-zinc-900 dark:text-zinc-100">{inq.source}</span>
                        </span>
                      </td>

                      <td className="py-3 px-3.5 text-zinc-700 dark:text-zinc-300">
                        {inq.origin}
                      </td>

                      <td className="py-3 px-3.5">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300 block">{inq.timestamp}</span>
                        <span className="text-[10px] text-zinc-400">{inq.date}</span>
                      </td>

                      <td className="py-3 px-3.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${inq.statusColor}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          <span>{inq.status}</span>
                        </span>
                      </td>

                      <td className="py-3 px-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelectInquiry(inq)
                          }}
                          className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-blue-50 dark:bg-zinc-800 dark:hover:bg-blue-950/60 text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors cursor-pointer"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  )
                })}

                {/* Pad remaining slots up to 5 with skeleton shimmer rows */}
                {paginatedInquiries.length < 5 &&
                  Array.from({ length: 5 - paginatedInquiries.length }).map((_, idx) => (
                    <tr key={`inq-skeleton-pad-${idx}`} className="animate-pulse">
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                          <div className="space-y-1">
                            <div className="h-3 w-24 bg-zinc-200 dark:bg-zinc-800 rounded" />
                            <div className="h-2 w-16 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="h-3 w-28 bg-zinc-200 dark:bg-zinc-800 rounded mb-1" />
                        <div className="h-2 w-20 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="h-6 w-24 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="h-3 w-20 bg-zinc-200 dark:bg-zinc-800 rounded" />
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="h-3 w-16 bg-zinc-200 dark:bg-zinc-800 rounded mb-1" />
                        <div className="h-2 w-14 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <div className="h-6 w-20 rounded-lg bg-zinc-200 dark:bg-zinc-800 ml-auto" />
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
          totalItems={filteredInquiries.length}
          pageSize={pageSize}
          itemName="submissions"
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  )
}
