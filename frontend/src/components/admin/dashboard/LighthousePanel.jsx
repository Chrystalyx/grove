import React, { useState, useEffect } from 'react'
import { Gauge, Loader2, Play, Smartphone, Monitor, AlertCircle } from 'lucide-react'
import { integrationsService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useToast } from '@/context/toastContext'

function scoreTone(score) {
  if (score === null || score === undefined) {
    return 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
  }
  if (score >= 90) {
    return 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
  }
  if (score >= 50) {
    return 'border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
  }
  return 'border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
}

export default function LighthousePanel() {
  const toast = useToast()
  const { data: apiData, loading, error, refetch } = useApi(() =>
    integrationsService.getLighthouseHistory(5)
  )

  const payload = apiData?.data || apiData
  const latest = payload?.latest || null
  const history = Array.isArray(payload?.history) ? payload.history : []

  const [url, setUrl] = useState('')
  const [strategy, setStrategy] = useState('mobile')
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!url && payload?.defaultUrl) {
      setUrl(payload.defaultUrl)
    }
  }, [payload?.defaultUrl, url])

  const handleRunAudit = async (e) => {
    e.preventDefault()
    if (!url.trim()) return
    setRunning(true)
    try {
      await integrationsService.runLighthouseAudit({ url: url.trim(), strategy })
      toast.success?.('Lighthouse audit completed and saved')
      await refetch()
    } catch (err) {
      toast.error?.(
        err?.response?.data?.message || 'Unable to run Lighthouse audit right now'
      )
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="p-5 sm:p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-emerald-500" />
          <div>
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
              Google Lighthouse Audit
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Live PageSpeed Insights v5 scores and Core Web Vitals stored in MySQL
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleRunAudit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://grovelabs.id"
          className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-emerald-500"
        />

        <div className="inline-flex p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 shrink-0">
          <button
            type="button"
            onClick={() => setStrategy('mobile')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
              strategy === 'mobile'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                : 'text-zinc-500'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
          <button
            type="button"
            onClick={() => setStrategy('desktop')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
              strategy === 'desktop'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                : 'text-zinc-500'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
        </div>

        <button
          type="submit"
          disabled={running || !url.trim()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer disabled:opacity-50 shrink-0"
        >
          {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          <span>{running ? 'Auditing...' : 'Run Audit'}</span>
        </button>
      </form>

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !latest ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
        </div>
      ) : !latest ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 p-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
          No Lighthouse audits recorded yet. Enter a public URL above and click <strong>Run Audit</strong>.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Performance', value: latest.performanceScore },
              { label: 'Accessibility', value: latest.accessibilityScore },
              { label: 'Best Practices', value: latest.bestPracticesScore },
              { label: 'SEO', value: latest.seoScore },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-xl border p-3.5 text-center ${scoreTone(item.value)}`}
              >
                <p className="text-[11px] font-semibold opacity-80">{item.label}</p>
                <p className="text-2xl font-bold tabular-nums mt-1">
                  {item.value !== null && item.value !== undefined ? item.value : '-'}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2">
              <span className="text-[10px] text-zinc-500 block">FCP</span>
              <strong className="tabular-nums">{latest.fcpMs != null ? `${latest.fcpMs} ms` : '-'}</strong>
            </div>
            <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2">
              <span className="text-[10px] text-zinc-500 block">LCP</span>
              <strong className="tabular-nums">{latest.lcpMs != null ? `${latest.lcpMs} ms` : '-'}</strong>
            </div>
            <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2">
              <span className="text-[10px] text-zinc-500 block">TBT</span>
              <strong className="tabular-nums">{latest.tbtMs != null ? `${latest.tbtMs} ms` : '-'}</strong>
            </div>
            <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2">
              <span className="text-[10px] text-zinc-500 block">CLS</span>
              <strong className="tabular-nums">{latest.cls != null ? latest.cls : '-'}</strong>
            </div>
          </div>

          {history.length > 1 && (
            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <p className="text-[11px] font-semibold text-zinc-500 mb-2">Recent Audit History</p>
              <div className="space-y-1.5">
                {history.slice(0, 4).map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-1.5 rounded-lg bg-zinc-50/70 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/80"
                  >
                    <span className="truncate max-w-xs text-zinc-700 dark:text-zinc-300 font-medium">
                      {row.url} ({row.strategy})
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                      P {row.performanceScore ?? '-'} · A {row.accessibilityScore ?? '-'} · BP {row.bestPracticesScore ?? '-'} · S {row.seoScore ?? '-'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
