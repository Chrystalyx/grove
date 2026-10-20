import React from 'react'
import {
  Users,
  Eye,
  Mail,
  Send,
  TrendingUp,
} from 'lucide-react'

export default function AnalyticsKpiCards({ kpis = {} }) {
  const totalVisitors = Number(kpis.totalVisitors) || 0
  const totalPageViews = Number(kpis.totalPageViews) || 0
  const totalInquiries = Number(kpis.totalInquiries) || 0
  const domesticVisitors = Number(kpis.domesticVisitors) || 0
  const internationalVisitors = Number(kpis.internationalVisitors) || 0

  const domesticShare =
    totalVisitors > 0
      ? Math.round((domesticVisitors / totalVisitors) * 100)
      : 0
  const internationalShare =
    totalVisitors > 0
      ? Math.round((internationalVisitors / totalVisitors) * 100)
      : 0

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Visitors */}
      <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Total Visitors
          </span>
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2.5">
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              {totalVisitors.toLocaleString()}
            </h3>
          </div>
          <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Domestic: {domesticShare}%</span>
            <span>Overseas: {internationalShare}%</span>
          </div>
        </div>
      </div>

      {/* Total Page Views */}
      <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Total Pageviews
          </span>
          <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <Eye className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2.5">
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              {totalPageViews.toLocaleString()}
            </h3>
          </div>
          <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{kpis.viewsPerSession || 0} views / session</span>
            <span>Avg {kpis.avgDuration || '0m'}</span>
          </div>
        </div>
      </div>

      {/* Contact Form Submissions (Email Inquiries) */}
      <div className="p-5 bg-white dark:bg-zinc-900 border border-emerald-500/30 dark:border-emerald-500/30 rounded-3xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            Email Inquiries
          </span>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Send className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2.5">
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              {totalInquiries.toLocaleString()}
            </h3>
          </div>
          <div className="mt-2 pt-2 border-t border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400">
            <span className="font-semibold">{kpis.conversionRate || '0%'} Conversion Rate</span>
            <span>{totalInquiries} total leads</span>
          </div>
        </div>
      </div>

      {/* Top Referral Channel */}
      <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Top Source
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2.5">
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
              {kpis.topChannel || 'None'}
            </h3>
            {kpis.topChannelShare && (
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                {kpis.topChannelShare}
              </span>
            )}
          </div>
          <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Primary acquisition</span>
            <span>Bounce: {kpis.bounceRate || '0%'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
