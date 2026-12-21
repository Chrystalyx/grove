import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { Layers, FileCheck2, Receipt, Ticket, AlertTriangle } from 'lucide-react'
import MetricCard from './primitives/MetricCard'
import ChartCard from './primitives/ChartCard'

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

const DOC_DONUT_COLORS = ['#94a3b8', '#3b82f6', '#10b981']
const TICKET_BAR_COLORS = {
  Open: '#3b82f6',
  'In Progress': '#f59e0b',
  'On Hold': '#64748b',
  Resolved: '#10b981',
}

export default function SdlcOverviewGrid({
  summary = {},
  invoicesSummary = {},
  tasksTelemetry = {},
  timeline = [],
  healthScores = [],
  onOpenTicketBoard = () => {},
}) {
  const paidPercent =
    invoicesSummary.totalBilled > 0
      ? Math.round((invoicesSummary.totalPaid / invoicesSummary.totalBilled) * 100)
      : 0

  const ticketResolvePercent =
    tasksTelemetry.total > 0
      ? Math.round((tasksTelemetry.resolved / tasksTelemetry.total) * 100)
      : 0

  const docApprovalPercent =
    summary.totalDocuments > 0
      ? Math.round((summary.approvedDocuments / summary.totalDocuments) * 100)
      : 0

  const docDonutData = [
    { name: 'Draft', value: summary.byDocStatus?.draft || 0 },
    { name: 'In Review', value: summary.byDocStatus?.['in-review'] || 0 },
    { name: 'Approved', value: summary.byDocStatus?.approved || 0 },
  ].filter((d) => d.value > 0)

  const ticketChartData = [
    { name: 'Open', count: tasksTelemetry.open || 0 },
    { name: 'In Progress', count: tasksTelemetry.inProgress || 0 },
    { name: 'On Hold', count: tasksTelemetry.onHold || 0 },
    { name: 'Resolved', count: tasksTelemetry.resolved || 0 },
  ]

  const trackData = [
    { name: 'Technical', count: summary.byTrack?.technical || 0 },
    { name: 'Non-Tech', count: summary.byTrack?.['non-technical'] || 0 },
    { name: 'Non-IT', count: summary.byTrack?.['non-it'] || 0 },
  ]

  return (
    <div className="space-y-5">
      {/* Executive KPI Bento Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="SDLC Progress"
          value={`${summary.completedPhases || 0} / ${summary.totalPhases || 0}`}
          subtitle="Completed lifecycle phases"
          icon={Layers}
          progress={summary.progressPercent || 0}
          barClass="bg-emerald-500"
        />
        <MetricCard
          label="Approved Artifacts"
          value={`${summary.approvedDocuments || 0} / ${summary.totalDocuments || 0}`}
          subtitle={`Tech ${summary.byTrack?.technical || 0} · Non-Tech ${summary.byTrack?.['non-technical'] || 0} · Non-IT ${summary.byTrack?.['non-it'] || 0}`}
          icon={FileCheck2}
          progress={docApprovalPercent}
          accentClass="text-blue-600 dark:text-blue-400"
          barClass="bg-blue-500"
        />
        <MetricCard
          label="50/50 Payments"
          value={formatRupiah(invoicesSummary.totalPaid)}
          subtitle={`Pending: ${formatRupiah(invoicesSummary.totalPending)} (${invoicesSummary.count || 0} inv)`}
          icon={Receipt}
          progress={paidPercent}
          accentClass="text-emerald-600 dark:text-emerald-400"
          barClass="bg-emerald-500"
        />
        <MetricCard
          label="Tickets Resolved"
          value={`${tasksTelemetry.resolved || 0} / ${tasksTelemetry.total || 0}`}
          subtitle={
            tasksTelemetry.overdueSlaCount > 0
              ? `${tasksTelemetry.overdueSlaCount} overdue SLA ticket(s)`
              : `${tasksTelemetry.activeCount || 0} active ticket(s)`
          }
          icon={tasksTelemetry.overdueSlaCount > 0 ? AlertTriangle : Ticket}
          progress={ticketResolvePercent}
          accentClass={
            tasksTelemetry.overdueSlaCount > 0
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-amber-600 dark:text-amber-400'
          }
          barClass={tasksTelemetry.overdueSlaCount > 0 ? 'bg-rose-500' : 'bg-amber-500'}
        />
      </div>

      {/* Main Analytics Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Gantt-Style Phase Progress Timeline */}
        <ChartCard
          title="Planned vs. Actual Phase Progress"
          subtitle="Live completion status across all 8 SDLC phases"
          className="lg:col-span-7"
          empty={timeline.length === 0}
        >
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeline} layout="vertical" margin={{ left: 4, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                <YAxis type="category" dataKey="label" tick={{ fontSize: 11 }} width={34} />
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name === 'progress' ? 'Actual' : 'Planned']}
                  labelFormatter={(label) => {
                    const found = timeline.find((t) => t.label === label)
                    return found ? `Phase ${found.phaseNumber}: ${found.title}` : label
                  }}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e4e4e7',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="targetScore" fill="#e4e4e7" radius={[0, 6, 6, 0]} barSize={12} />
                <Bar dataKey="progress" fill="#10b981" radius={[0, 6, 6, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Project Health Radar */}
        <ChartCard
          title="Overall Delivery Health"
          subtitle="6-axis live score computed from MySQL records"
          className="lg:col-span-5"
          empty={healthScores.length === 0}
        >
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={healthScores}>
                <PolarGrid opacity={0.35} />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Health Score']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }}
                />
                <Radar
                  name="Health"
                  dataKey="score"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.28}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Secondary Bento Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Document Approval Donut */}
        <ChartCard
          title="Artifact Approval Status"
          subtitle={`${summary.totalDocuments || 0} total SDLC documents`}
          empty={docDonutData.length === 0}
          emptyMessage="No SDLC documents recorded yet."
        >
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={docDonutData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {docDonutData.map((entry, idx) => (
                    <Cell key={entry.name} fill={DOC_DONUT_COLORS[idx % DOC_DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-[11px] text-zinc-600 dark:text-zinc-400">
            {docDonutData.map((d, idx) => (
              <span key={d.name} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: DOC_DONUT_COLORS[idx % DOC_DONUT_COLORS.length] }}
                />
                {d.name}: <strong className="tabular-nums">{d.value}</strong>
              </span>
            ))}
          </div>
        </ChartCard>

        {/* Artifacts by Track */}
        <ChartCard
          title="Documentation Coverage"
          subtitle="Distribution across Technical, Non-Tech & Non-IT"
          empty={(summary.totalDocuments || 0) === 0}
          emptyMessage="Add documents to view track distribution."
        >
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trackData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={34}>
                  <Cell fill="#3b82f6" />
                  <Cell fill="#8b5cf6" />
                  <Cell fill="#f59e0b" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Live Workspace Ticket Snapshot */}
        <ChartCard
          title="Live Ticket Queue"
          subtitle="Synced directly from ManageEngine Tickets board"
          action={
            <button
              type="button"
              onClick={onOpenTicketBoard}
              className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Open Board
            </button>
          }
          empty={(tasksTelemetry.total || 0) === 0}
          emptyMessage="No tickets created in this workspace yet."
        >
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={28}>
                  {ticketChartData.map((entry) => (
                    <Cell key={entry.name} fill={TICKET_BAR_COLORS[entry.name] || '#64748b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
