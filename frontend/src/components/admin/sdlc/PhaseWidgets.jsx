import React, { useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Cell,
} from 'recharts'
import { Plus, Trash2, ArrowRight, Activity, ShieldAlert, GitBranch } from 'lucide-react'
import ChartCard from './primitives/ChartCard'
import StatusBadge from './primitives/StatusBadge'

const DEFAULT_PIPELINE = [
  { id: 'build', stage: 'Build', status: 'idle' },
  { id: 'test', stage: 'Test', status: 'idle' },
  { id: 'staging', stage: 'Staging', status: 'idle' },
  { id: 'prod', stage: 'Production', status: 'idle' },
]

const PIPELINE_CYCLE = ['idle', 'running', 'passed', 'failed']

export default function PhaseWidgets({
  phase,
  tasksTelemetry = {},
  onUpdateMetrics = () => {},
  onOpenTicketBoard = () => {},
}) {
  const metrics = phase?.metrics && typeof phase.metrics === 'object' ? phase.metrics : {}
  const risks = Array.isArray(metrics.risks) ? metrics.risks : []
  const moscow = Array.isArray(metrics.moscow) ? metrics.moscow : []
  const pipeline =
    Array.isArray(metrics.pipeline) && metrics.pipeline.length > 0
      ? metrics.pipeline
      : DEFAULT_PIPELINE
  const monitoring = Array.isArray(metrics.monitoring) ? metrics.monitoring : []

  // Quick add forms
  const [riskTitle, setRiskTitle] = useState('')
  const [riskProb, setRiskProb] = useState(2)
  const [riskImpact, setRiskImpact] = useState(2)

  const [reqTitle, setReqTitle] = useState('')
  const [reqPriority, setReqPriority] = useState('must')

  const [uptimeVal, setUptimeVal] = useState('')
  const [latencyVal, setLatencyVal] = useState('')

  const pNum = phase?.phaseNumber

  // Phases 1 & 2: 2D Risk Matrix + MoSCoW Breakdown
  if (pNum === 1 || pNum === 2) {
    const moscowCounts = [
      { name: 'Must', count: moscow.filter((r) => r.priority === 'must').length, color: '#ef4444' },
      { name: 'Should', count: moscow.filter((r) => r.priority === 'should').length, color: '#f59e0b' },
      { name: 'Could', count: moscow.filter((r) => r.priority === 'could').length, color: '#3b82f6' },
      { name: "Won't", count: moscow.filter((r) => r.priority === 'wont').length, color: '#94a3b8' },
    ]

    const addRisk = (e) => {
      e.preventDefault()
      if (!riskTitle.trim()) return
      const next = [
        ...risks,
        {
          id: `risk-${Date.now()}`,
          title: riskTitle.trim(),
          probability: Number(riskProb),
          impact: Number(riskImpact),
        },
      ]
      onUpdateMetrics({ risks: next })
      setRiskTitle('')
    }

    const removeRisk = (id) => {
      onUpdateMetrics({ risks: risks.filter((r) => r.id !== id) })
    }

    const addMoscow = (e) => {
      e.preventDefault()
      if (!reqTitle.trim()) return
      const next = [
        ...moscow,
        {
          id: `req-${Date.now()}`,
          title: reqTitle.trim(),
          priority: reqPriority,
        },
      ]
      onUpdateMetrics({ moscow: next })
      setReqTitle('')
    }

    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard
          title="Interactive Risk Matrix (3×3)"
          subtitle="Probability vs. Impact — stored live in MySQL"
          action={<ShieldAlert className="w-4 h-4 text-amber-500" />}
        >
          <div className="grid grid-cols-3 gap-1.5 mb-3">
            {[3, 2, 1].map((prob) =>
              [1, 2, 3].map((impact) => {
                const score = prob * impact
                const cellRisks = risks.filter(
                  (r) => Number(r.probability) === prob && Number(r.impact) === impact
                )
                const bg =
                  score >= 6
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60'
                    : score >= 3
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60'
                      : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50'
                return (
                  <div
                    key={`${prob}-${impact}`}
                    className={`min-h-[58px] rounded-xl border p-2 text-[10px] ${bg}`}
                  >
                    <div className="font-mono text-zinc-400 mb-1">
                      P{prob}×I{impact}
                    </div>
                    {cellRisks.map((cr) => (
                      <div
                        key={cr.id}
                        className="flex items-center justify-between gap-1 rounded bg-white/80 dark:bg-zinc-900/80 px-1.5 py-0.5 mb-0.5 font-medium text-zinc-800 dark:text-zinc-200"
                      >
                        <span className="truncate">{cr.title}</span>
                        <button
                          type="button"
                          onClick={() => removeRisk(cr.id)}
                          className="text-rose-500 cursor-pointer shrink-0"
                          title="Remove risk"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )
              })
            )}
          </div>

          <form onSubmit={addRisk} className="flex flex-wrap gap-1.5">
            <input
              type="text"
              value={riskTitle}
              onChange={(e) => setRiskTitle(e.target.value)}
              placeholder="Add real risk..."
              className="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden"
            />
            <select
              value={riskProb}
              onChange={(e) => setRiskProb(Number(e.target.value))}
              className="px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
            >
              <option value={1}>P1 Low</option>
              <option value={2}>P2 Med</option>
              <option value={3}>P3 High</option>
            </select>
            <select
              value={riskImpact}
              onChange={(e) => setRiskImpact(Number(e.target.value))}
              className="px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
            >
              <option value={1}>I1 Low</option>
              <option value={2}>I2 Med</option>
              <option value={3}>I3 High</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </form>
        </ChartCard>

        <ChartCard
          title="MoSCoW Requirements Breakdown"
          subtitle="Track Must / Should / Could / Won't scope items"
          empty={moscow.length === 0}
          emptyMessage="No requirements logged yet. Add items below."
        >
          {moscow.length > 0 && (
            <div className="h-[175px] w-full mb-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moscowCounts} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                    {moscowCounts.map((c) => (
                      <Cell key={c.name} fill={c.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <form onSubmit={addMoscow} className="flex flex-wrap gap-1.5 mt-auto">
            <input
              type="text"
              value={reqTitle}
              onChange={(e) => setReqTitle(e.target.value)}
              placeholder="Requirement title..."
              className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden"
            />
            <select
              value={reqPriority}
              onChange={(e) => setReqPriority(e.target.value)}
              className="px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
            >
              <option value="must">Must</option>
              <option value="should">Should</option>
              <option value="could">Could</option>
              <option value="wont">Won&apos;t</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </form>
        </ChartCard>
      </div>
    )
  }

  // Phases 3–6: Live Ticket Priority Severity & Status Charts
  if (pNum >= 3 && pNum <= 6) {
    const severityData = [
      { name: 'Urgent', count: tasksTelemetry.byPriority?.urgent || 0, color: '#dc2626' },
      { name: 'High', count: tasksTelemetry.byPriority?.high || 0, color: '#f43f5e' },
      { name: 'Medium', count: tasksTelemetry.byPriority?.medium || 0, color: '#f59e0b' },
      { name: 'Low', count: tasksTelemetry.byPriority?.low || 0, color: '#10b981' },
    ]
    const typeData = [
      { name: 'Incident', count: tasksTelemetry.byType?.incident || 0, color: '#ef4444' },
      { name: 'Request', count: tasksTelemetry.byType?.['service-request'] || 0, color: '#3b82f6' },
      { name: 'Change', count: tasksTelemetry.byType?.change || 0, color: '#8b5cf6' },
      { name: 'Task', count: tasksTelemetry.byType?.task || 0, color: '#64748b' },
    ]

    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard
          title="Ticket Severity Breakdown"
          subtitle="Live from workspace ManageEngine Tickets"
          action={
            <button
              type="button"
              onClick={onOpenTicketBoard}
              className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Open Tickets
            </button>
          }
          empty={(tasksTelemetry.total || 0) === 0}
          emptyMessage="No tickets recorded in this workspace yet."
        >
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                  {severityData.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Work Item Type Distribution"
          subtitle="Incidents, Service Requests, Changes & Tasks"
          empty={(tasksTelemetry.total || 0) === 0}
          emptyMessage="No tickets recorded in this workspace yet."
        >
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                  {typeData.map((t) => (
                    <Cell key={t.name} fill={t.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    )
  }

  // Phase 7: Visual CI/CD Pipeline Node Graph
  if (pNum === 7) {
    const cycleStage = (stageId) => {
      const next = pipeline.map((node) => {
        if (node.id !== stageId) return node
        const idx = PIPELINE_CYCLE.indexOf(node.status)
        const nextStatus = PIPELINE_CYCLE[(idx + 1) % PIPELINE_CYCLE.length]
        return { ...node, status: nextStatus, updatedAt: new Date().toISOString() }
      })
      onUpdateMetrics({ pipeline: next })
    }

    return (
      <ChartCard
        title="CI/CD Deployment Pipeline"
        subtitle="Click any node to cycle status (Idle → Running → Passed → Failed) and save to MySQL"
        action={<GitBranch className="w-4 h-4 text-emerald-500" />}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 py-4">
          {pipeline.map((node, idx) => (
            <React.Fragment key={node.id}>
              <button
                type="button"
                onClick={() => cycleStage(node.id)}
                className="flex-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 p-4 text-left hover:border-zinc-400 dark:hover:border-zinc-600 transition-all cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    {node.stage}
                  </span>
                </div>
                <StatusBadge status={node.status} />
                {node.updatedAt && (
                  <p className="text-[10px] text-zinc-400">
                    {new Date(node.updatedAt).toLocaleDateString()}
                  </p>
                )}
              </button>
              {idx < pipeline.length - 1 && (
                <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0 self-center rotate-90 sm:rotate-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </ChartCard>
    )
  }

  // Phase 8: System Uptime & Latency Sparklines
  if (pNum === 8) {
    const addReading = (e) => {
      e.preventDefault()
      const up = Number(uptimeVal)
      const lat = Number(latencyVal)
      if (!uptimeVal && !latencyVal) return
      const next = [
        ...monitoring.slice(-11),
        {
          id: `mon-${Date.now()}`,
          label: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          uptimePercent: Math.max(0, Math.min(100, up || 100)),
          latencyMs: Math.max(0, lat || 0),
        },
      ]
      onUpdateMetrics({ monitoring: next })
      setUptimeVal('')
      setLatencyVal('')
    }

    return (
      <ChartCard
        title="Production Uptime & Latency Telemetry"
        subtitle="Log real uptime (%) and latency (ms) readings for this client deployment"
        action={<Activity className="w-4 h-4 text-emerald-500" />}
        empty={false}
      >
        {monitoring.length === 0 ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 py-4 text-center">
            No monitoring readings logged yet. Record your first check below.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div className="h-[150px] w-full">
              <p className="text-[11px] font-semibold text-zinc-500 mb-1">Uptime (%)</p>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monitoring}>
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis domain={[90, 100]} tick={{ fontSize: 10 }} width={30} />
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 11 }} />
                  <Area type="monotone" dataKey="uptimePercent" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="h-[150px] w-full">
              <p className="text-[11px] font-semibold text-zinc-500 mb-1">Latency (ms)</p>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monitoring}>
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={32} />
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 11 }} />
                  <Area type="monotone" dataKey="latencyMs" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
        <form onSubmit={addReading} className="flex flex-wrap gap-2 mt-2">
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={uptimeVal}
            onChange={(e) => setUptimeVal(e.target.value)}
            placeholder="Uptime % (e.g. 99.9)"
            className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
          />
          <input
            type="number"
            min="0"
            value={latencyVal}
            onChange={(e) => setLatencyVal(e.target.value)}
            placeholder="Latency ms (e.g. 42)"
            className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            Log Reading
          </button>
        </form>
      </ChartCard>
    )
  }

  return null
}
