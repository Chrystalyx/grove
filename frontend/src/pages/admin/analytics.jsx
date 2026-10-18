import React, { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import MapView from '@/components/admin/analytics/mapView'
import AnalyticsKpiCards from '@/components/admin/analytics/analyticsKpiCards'
import AnalyticsTrendsChart from '@/components/admin/analytics/analyticsTrendsChart'
import AnalyticsChannels from '@/components/admin/analytics/analyticsChannels'
import DomesticTrafficCard from '@/components/admin/analytics/domesticTrafficCard'
import TopPagesCard from '@/components/admin/analytics/topPagesCard'
import InquiriesTable from '@/components/admin/analytics/inquiriesTable'
import InquiryDetailModal from '@/components/admin/analytics/inquiryDetailModal'
import {
  initialKpis,
  initialTrendData,
  acquisitionChannels,
  initialTopPages,
  initialDomesticCities,
  initialEmailInquiries,
} from '@/components/admin/analytics/analyticsData'

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('7d')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [chartMetric, setChartMetric] = useState('traffic')
  const [inquirySearch, setInquirySearch] = useState('')
  const [inquirySourceFilter, setInquirySourceFilter] = useState('all')
  const [selectedInquiry, setSelectedInquiry] = useState(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => {
      setIsRefreshing(false)
    }, 600)
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  const filteredInquiries = initialEmailInquiries.filter((inq) => {
    const matchesSearch =
      inq.sender.toLowerCase().includes(inquirySearch.toLowerCase()) ||
      inq.email.toLowerCase().includes(inquirySearch.toLowerCase()) ||
      inq.category.toLowerCase().includes(inquirySearch.toLowerCase()) ||
      inq.origin.toLowerCase().includes(inquirySearch.toLowerCase())

    if (inquirySourceFilter === 'all') return matchesSearch
    return matchesSearch && inq.source.toLowerCase().includes(inquirySourceFilter.toLowerCase())
  })

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 animate-in fade-in duration-150">
      {/* 1. Header with Time Range Selector & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-zinc-200/80 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Website Analytics
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs font-semibold shadow-2xs">
            {[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: '90d', label: '3 Months' },
              { id: '1y', label: '1 Year' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTimeRange(t.id)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  timeRange === t.id
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs font-bold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh analytics"
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors shadow-2xs cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Top 4 KPI Cards */}
      <AnalyticsKpiCards kpis={initialKpis} />

      {/* 3. Trends & Acquisition Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AnalyticsTrendsChart
          chartMetric={chartMetric}
          setChartMetric={setChartMetric}
          trendData={initialTrendData}
          kpis={initialKpis}
        />
        <AnalyticsChannels channels={acquisitionChannels} />
      </div>

      {/* 4. Interactive World Map */}
      <MapView />

      {/* 5. Indonesian Regional Traffic & Top Visited Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <DomesticTrafficCard
          domesticCities={initialDomesticCities}
          kpis={initialKpis}
        />
        <TopPagesCard topPages={initialTopPages} />
      </div>

      {/* 6. Contact Form Submissions Table */}
      <InquiriesTable
        filteredInquiries={filteredInquiries}
        inquirySearch={inquirySearch}
        setInquirySearch={setInquirySearch}
        inquirySourceFilter={inquirySourceFilter}
        setInquirySourceFilter={setInquirySourceFilter}
        onSelectInquiry={setSelectedInquiry}
        kpis={initialKpis}
      />

      {/* 7. Inquiry Message Modal */}
      <InquiryDetailModal
        selectedInquiry={selectedInquiry}
        onClose={() => setSelectedInquiry(null)}
        copyToClipboard={copyToClipboard}
        copiedEmail={copiedEmail}
      />
    </div>
  )
}
