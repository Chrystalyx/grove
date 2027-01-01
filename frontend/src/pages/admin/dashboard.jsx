import React, { useState, useMemo } from 'react'
import {
  TrendingUp,
  FolderKanban,
  Users,
  Clock,
  Plus,
  ArrowUpRight,
  Loader2,
  Layers,
  Ticket,
  Receipt,
  CalendarClock,
  AlertTriangle,
} from 'lucide-react'
import AnalyticsTrendsChart from '@/components/admin/analytics/analyticsTrendsChart'
import MapView from '@/components/admin/analytics/mapView'
import LighthousePanel from '@/components/admin/dashboard/LighthousePanel'
import Ga4OverviewPanel from '@/components/admin/dashboard/Ga4OverviewPanel'
import { useAuth } from '@/context/authContext'
import {
  workspaceService,
  financeService,
  analyticsService,
  sdlcService,
} from '@/services/index'
import useApi from '@/hooks/useApi'

export default function DashboardPage({ onNavigate = () => {} }) {
  const { user } = useAuth()
  const [chartMetric, setChartMetric] = useState('traffic')

  const { data: workspacesData, loading: wsLoading } = useApi(() =>
    workspaceService.getWorkspaces({ limit: 100 })
  )
  const { data: financeKpisData } = useApi(() => financeService.getKpis())
  const { data: analyticsOverviewData } = useApi(() =>
    analyticsService.getOverview()
  )
  const { data: sdlcOverviewData } = useApi(() =>
    sdlcService.getGlobalOverview()
  )

  const sdlcOverview = useMemo(() => {
    const raw = sdlcOverviewData?.data || sdlcOverviewData
    return (
      raw || {
        totalWorkspaces: 0,
        activeSdlcWorkspaces: 0,
        totalPhases: 0,
        completedPhases: 0,
        blockedPhases: 0,
        activeTickets: 0,
        onHoldTickets: 0,
        overdueSlaTickets: 0,
        pendingInvoicesCount: 0,
        pendingInvoicesAmount: 0,
        upcomingMilestones: [],
      }
    )
  }, [sdlcOverviewData])

  const workspaces = useMemo(() => {
    if (!workspacesData) return []
    return Array.isArray(workspacesData)
      ? workspacesData
      : workspacesData.data || []
  }, [workspacesData])

  const totalProjects = workspaces.length

  const totalRevenueFormatted = useMemo(() => {
    const rev = financeKpisData?.totalRevenue ?? financeKpisData?.data?.totalRevenue ?? 0
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(rev)
  }, [financeKpisData])

  const kpis = useMemo(() => {
    const rawKpis =
      analyticsOverviewData?.kpis ||
      analyticsOverviewData?.data?.kpis ||
      null
    return (
      rawKpis || {
        totalVisitors: 0,
        totalPageViews: 0,
        viewsPerSession: 0,
        avgDuration: '0m',
        bounceRate: '0%',
        totalInquiries: 0,
        conversionRate: '0%',
        topChannel: 'None',
        topChannelShare: '0%',
        domesticVisitors: 0,
        internationalVisitors: 0,
      }
    )
  }, [analyticsOverviewData])

  const trendData = useMemo(() => {
    const rawTrends =
      analyticsOverviewData?.trendData ||
      analyticsOverviewData?.data?.trendData ||
      []
    return rawTrends.length > 0 ? rawTrends : []
  }, [analyticsOverviewData])

  const totalVisitorsFormatted = (kpis.totalVisitors || 0).toLocaleString('id-ID')
  const greetingName = user?.name || user?.username || 'Admin'

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Welcome back, {greetingName} 👋
          </h2>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Manage Workspaces</span>
          </button>
        </div>
      </div>

      {/* Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Total Revenue',
            value: totalRevenueFormatted,
            change: `${financeKpisData?.transactionCount ?? (financeKpisData?.data?.transactionCount ?? 0)} transactions`,
            icon: TrendingUp,
            color: 'text-emerald-500 bg-emerald-500/10',
            action: () => onNavigate('finance'),
          },
          {
            title: 'Total Projects',
            value: totalProjects.toString(),
            change: `${totalProjects} active`,
            icon: FolderKanban,
            color: 'text-blue-500 bg-blue-500/10',
            action: () => onNavigate('workspace'),
          },
          {
            title: 'Total Visitors',
            value: totalVisitorsFormatted,
            change: `${(kpis.totalPageViews || 0).toLocaleString('id-ID')} views`,
            icon: Users,
            color: 'text-violet-500 bg-violet-500/10',
            action: () => onNavigate('analytics'),
          },
          {
            title: 'Total Inquiries',
            value: (kpis.totalInquiries || 0).toString(),
            change: `${kpis.conversionRate || '0%'} conv.`,
            icon: Clock,
            color: 'text-amber-500 bg-amber-500/10',
            action: () => onNavigate('analytics'),
          },
        ].map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <div
              key={i}
              onClick={kpi.action}
              className={`p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all ${
                kpi.action ? 'cursor-pointer hover:shadow-sm' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  {kpi.title}
                </span>
                <div className={`p-2 rounded-xl ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {kpi.value}
                </span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {kpi.change}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* SDLC & Service Desk Live Operations Strip */}
      <div className="p-5 sm:p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-500" />
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
              SDLC &amp; Service Desk Operations
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Open Workspaces
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
              <span>Active SDLC Studios</span>
              <Layers className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <p className="mt-1.5 text-xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
              {sdlcOverview.activeSdlcWorkspaces} / {sdlcOverview.totalWorkspaces}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
              {sdlcOverview.completedPhases} completed ·{' '}
              <span className={sdlcOverview.blockedPhases > 0 ? 'text-rose-500 font-semibold' : ''}>
                {sdlcOverview.blockedPhases} blocked
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
              <span>Active Tickets</span>
              <Ticket className="w-3.5 h-3.5 text-blue-500" />
            </div>
            <p className="mt-1.5 text-xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
              {sdlcOverview.activeTickets}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
              {sdlcOverview.onHoldTickets} on hold
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
              <span>Overdue SLA Alerts</span>
              <AlertTriangle
                className={`w-3.5 h-3.5 ${
                  sdlcOverview.overdueSlaTickets > 0 ? 'text-rose-500' : 'text-emerald-500'
                }`}
              />
            </div>
            <p
              className={`mt-1.5 text-xl font-bold tabular-nums ${
                sdlcOverview.overdueSlaTickets > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-zinc-900 dark:text-zinc-100'
              }`}
            >
              {sdlcOverview.overdueSlaTickets}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              {sdlcOverview.overdueSlaTickets > 0 ? 'Requires attention' : 'All SLAs healthy'}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
              <span>Pending 50/50 Invoices</span>
              <Receipt className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <p className="mt-1.5 text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                maximumFractionDigits: 0,
              }).format(Number(sdlcOverview.pendingInvoicesAmount) || 0)}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
              {sdlcOverview.pendingInvoicesCount} pending invoice(s)
            </p>
          </div>
        </div>

        {Array.isArray(sdlcOverview.upcomingMilestones) &&
          sdlcOverview.upcomingMilestones.length > 0 && (
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 mb-2">
                <CalendarClock className="w-3.5 h-3.5" />
                <span>Upcoming SDLC Milestones</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {sdlcOverview.upcomingMilestones.map((m) => (
                  <button
                    key={m.phaseId}
                    type="button"
                    onClick={() => onNavigate('workspace')}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-zinc-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        P{m.phaseNumber}: {m.title}
                      </p>
                      <p className="text-[11px] text-zinc-500 truncate">{m.workspaceName}</p>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                      {m.targetDate}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
      </div>

      {/* 2 Column Section: Recent Activities & Fast Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Workspaces Activity */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
              Active Workspaces
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          {wsLoading && (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
            </div>
          )}

          {!wsLoading && workspaces.length === 0 && (
            <div className="text-center py-8 text-zinc-400 text-sm">
              No workspaces created yet. Click "Manage Workspaces" to create your first one.
            </div>
          )}

          <div className="space-y-4">
            {workspaces.slice(0, 5).map((ws, idx) => (
              <div
                key={ws.id || idx}
                onClick={() => onNavigate('workspace')}
                className="flex items-start justify-between py-2 border-b border-zinc-100 dark:border-zinc-800/80 last:border-b-0 cursor-pointer hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 rounded-xl px-2 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-semibold text-xs flex items-center justify-center shrink-0">
                    <FolderKanban className="w-4 h-4" />
                  </div>
                  <div className="text-xs sm:text-sm">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {ws.name}
                    </span>{' '}
                    <span className="text-zinc-500 dark:text-zinc-400">
                      — {ws.description || 'Sprint & task backlog'}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-zinc-400 shrink-0 ml-2">
                  {ws.category || 'General'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Shortcuts */}
        <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
          <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100 mb-4">
            Quick Navigation
          </h3>
          <div className="space-y-2">
            {[
              {
                id: 'workspace',
                label: 'Workspaces & Boards',
                desc: `${totalProjects} active studios`,
              },
              {
                id: 'calendar',
                label: 'View Calendar Schedule',
                desc: 'Team sprints & milestones',
              },
              {
                id: 'finance',
                label: 'Finance & Invoices',
                desc: 'Cash flow & billing records',
              },
              {
                id: 'analytics',
                label: 'System Analytics',
                desc: `${totalVisitorsFormatted} total visitors`,
              },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => onNavigate(btn.id)}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors text-left cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {btn.label}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {btn.desc}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Traffic & Conversion Trends Chart */}
      <AnalyticsTrendsChart
        className="w-full bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between"
        chartMetric={chartMetric}
        setChartMetric={setChartMetric}
        trendData={trendData}
        kpis={kpis}
      />

      {/* Country Traffic Analytics (World Map) */}
      <MapView />

      {/* Google Analytics 4 & Lighthouse Integrations */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Ga4OverviewPanel />
        <LighthousePanel />
      </div>
    </div>
  )
}
