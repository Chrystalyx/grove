import React from 'react'
import InteractiveWorkspace3D from '@/components/admin/dashboard/interactiveWorkspace3D'
import {
  TrendingUp,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  ArrowUpRight,
} from 'lucide-react'

export default function DashboardPage({ onNavigate = () => {} }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Welcome back, Alex 👋
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Here's what is happening with your workspace and projects today.
          </p>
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

      {/* Interactive 3D Tycoon Workspace View */}
      {/* <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span>Virtual Headquarters</span>
            </h3>
          </div>
        </div>

        <InteractiveWorkspace3D
          onNavigate={(target) => onNavigate(target)}
        />
      </div> */}

      {/* Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Total Revenue',
            value: 'Rp 748.250.000',
            change: '+14.2%',
            icon: TrendingUp,
            color: 'text-emerald-500 bg-emerald-500/10',
          },
          {
            title: 'Active Members',
            value: '1,248',
            change: '+8.1%',
            icon: Users,
            color: 'text-blue-500 bg-blue-500/10',
          },
          {
            title: 'Tasks Finished',
            value: '94.6%',
            change: '+5.4%',
            icon: CheckCircle2,
            color: 'text-violet-500 bg-violet-500/10',
          },
          {
            title: 'Avg. Resolution',
            value: '2.4 hrs',
            change: '-12.0%',
            icon: Clock,
            color: 'text-amber-500 bg-amber-500/10',
          },
        ].map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <div
              key={i}
              className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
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

      {/* 2 Column Section: Recent Activities & Fast Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity List */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
              Recent Workspace Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="space-y-4">
            {[
              {
                user: 'Sarah Connor',
                action: 'created a new sprint in',
                target: 'Core Design System',
                time: '15m ago',
              },
              {
                user: 'John Doe',
                action: 'completed task',
                target: 'Optimize Vite bundle size',
                time: '1h ago',
              },
              {
                user: 'Elena Rostova',
                action: 'updated analytics dashboard permissions',
                target: 'Settings',
                time: '3h ago',
              },
            ].map((act, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between py-2 border-b border-zinc-100 dark:border-zinc-800/80 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs flex items-center justify-center shrink-0">
                    {act.user.charAt(0)}
                  </div>
                  <div className="text-xs sm:text-sm">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {act.user}
                    </span>{' '}
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {act.action}
                    </span>{' '}
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">
                      {act.target}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-zinc-400 shrink-0 ml-2">
                  {act.time}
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
              { id: 'workspace', label: 'Workspaces & Boards', desc: '4 active spaces' },
              { id: 'calendar', label: 'View Calendar Schedule', desc: '3 events today' },
              { id: 'analytics', label: 'System Analytics', desc: '+12% traffic' },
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
    </div>
  )
}
