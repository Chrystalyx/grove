import React, { useState, useMemo } from 'react'
import { RefreshCw, Loader2, AlertCircle } from 'lucide-react'
import MapView from '@/components/admin/analytics/mapView'
import AnalyticsKpiCards from '@/components/admin/analytics/analyticsKpiCards'
import AnalyticsTrendsChart from '@/components/admin/analytics/analyticsTrendsChart'
import AnalyticsChannels from '@/components/admin/analytics/analyticsChannels'
import DomesticTrafficCard from '@/components/admin/analytics/domesticTrafficCard'
import TopPagesCard from '@/components/admin/analytics/topPagesCard'
import InquiriesTable from '@/components/admin/analytics/inquiriesTable'
import InquiryDetailModal from '@/components/admin/analytics/inquiryDetailModal'
import {
  InstagramIcon,
  TikTokIcon,
  TwitterXIcon,
  ThreadsIcon,
  FacebookIcon,
  GoogleIcon,
} from '@/components/common/brandIcons'
import { analyticsService } from '@/services/index'
import useApi from '@/hooks/useApi'

const getSourceIcon = (source = '') => {
  const s = source.toLowerCase()
  if (s.includes('insta')) return InstagramIcon
  if (s.includes('tik')) return TikTokIcon
  if (s.includes('twit') || s.includes(' x')) return TwitterXIcon
  if (s.includes('thread')) return ThreadsIcon
  if (s.includes('face')) return FacebookIcon
  return GoogleIcon
}

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('7d')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [chartMetric, setChartMetric] = useState('traffic')
  const [inquirySearch, setInquirySearch] = useState('')
  const [inquirySourceFilter, setInquirySourceFilter] = useState('all')
  const [selectedInquiry, setSelectedInquiry] = useState(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  // API calls
  const {
    data: overviewData,
    loading: ovLoading,
    refetch: refetchOverview,
  } = useApi(() => analyticsService.getOverview())

  const {
    data: channelsData,
    loading: chLoading,
    refetch: refetchChannels,
  } = useApi(() => analyticsService.getChannels())

  const {
    data: topPagesData,
    loading: tpLoading,
    refetch: refetchTopPages,
  } = useApi(() => analyticsService.getTopPages())

  const {
    data: cityTrafficData,
    loading: ctLoading,
    refetch: refetchCityTraffic,
  } = useApi(() => analyticsService.getCityTraffic())

  const {
    data: inquiriesData,
    loading: inqLoading,
    error: inqError,
    refetch: refetchInquiries,
  } = useApi(() => analyticsService.getInquiries({ limit: 100 }))

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.all([
        refetchOverview(),
        refetchChannels(),
        refetchTopPages(),
        refetchCityTraffic(),
        refetchInquiries(),
      ])
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  // 1. KPIs & TrendData
  const kpis = useMemo(() => {
    const raw = overviewData?.data?.kpis || overviewData?.kpis
    return (
      raw || {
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
  }, [overviewData])

  const trendData = useMemo(() => {
    const raw = overviewData?.data?.trendData || overviewData?.trendData
    return Array.isArray(raw) ? raw : []
  }, [overviewData])

  // 2. Acquisition Channels
  const acquisitionChannels = useMemo(() => {
    const raw = channelsData?.data || channelsData
    return Array.isArray(raw) ? raw : []
  }, [channelsData])

  // 3. Top Pages
  const topPages = useMemo(() => {
    const raw = topPagesData?.data || topPagesData
    return Array.isArray(raw) ? raw : []
  }, [topPagesData])

  // 4. Domestic Cities
  const domesticCities = useMemo(() => {
    const raw = cityTrafficData?.data || cityTrafficData
    return Array.isArray(raw) ? raw : []
  }, [cityTrafficData])

  // 5. Inquiries
  const inquiries = useMemo(() => {
    const raw = inquiriesData?.data || inquiriesData
    const list = Array.isArray(raw) ? raw : raw?.rows || []
    return list.map((inq) => ({
      id: inq.id,
      sender: inq.sender,
      company: inq.company || 'Private Client',
      email: inq.email,
      category: inq.category,
      budget: inq.budget || 'Negotiable',
      source: inq.source || 'Direct',
      sourceIcon: getSourceIcon(inq.source),
      origin: inq.origin || 'Indonesia',
      status: inq.status || 'New Inquiry',
      message: inq.message,
      journey: inq.journey || 'Direct Link -> Contact Form',
      date: inq.inquiryDate
        ? new Date(inq.inquiryDate).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Recently',
    }))
  }, [inquiriesData])

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      const matchesSearch =
        inq.sender.toLowerCase().includes(inquirySearch.toLowerCase()) ||
        inq.email.toLowerCase().includes(inquirySearch.toLowerCase()) ||
        inq.category.toLowerCase().includes(inquirySearch.toLowerCase()) ||
        inq.origin.toLowerCase().includes(inquirySearch.toLowerCase())

      if (inquirySourceFilter === 'all') return matchesSearch
      return (
        matchesSearch &&
        inq.source.toLowerCase().includes(inquirySourceFilter.toLowerCase())
      )
    })
  }, [inquiries, inquirySearch, inquirySourceFilter])

  const isLoading = ovLoading && inqLoading

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 animate-in fade-in duration-150">
      {/* 1. Header with Time Range Selector & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-zinc-200/80 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Website Analytics
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Realtime user acquisition channels, geographic telemetry, and conversion leads
          </p>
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

      {isLoading && (
        <div className="flex items-center justify-center p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <Loader2 className="w-6 h-6 text-blue-500 animate-spin mr-2" />
          <span className="text-sm text-zinc-500">Loading analytics telemetry...</span>
        </div>
      )}

      {inqError && (
        <div className="flex items-center justify-between p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-rose-700 dark:text-rose-400 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{inqError}</span>
          </div>
          <button
            type="button"
            onClick={() => handleRefresh()}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 2. Top 4 KPI Cards */}
      <AnalyticsKpiCards kpis={kpis} />

      {/* 3. Trends & Acquisition Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AnalyticsTrendsChart
          chartMetric={chartMetric}
          setChartMetric={setChartMetric}
          trendData={trendData}
          kpis={kpis}
        />
        <AnalyticsChannels channels={acquisitionChannels} />
      </div>

      {/* 4. Interactive World Map */}
      <MapView />

      {/* 5. Regional Traffic & Top Visited Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <DomesticTrafficCard
          domesticCities={domesticCities}
          kpis={kpis}
        />
        <TopPagesCard topPages={topPages} />
      </div>

      {/* 6. Contact Form Submissions Table */}
      <InquiriesTable
        filteredInquiries={filteredInquiries}
        inquirySearch={inquirySearch}
        setInquirySearch={setInquirySearch}
        inquirySourceFilter={inquirySourceFilter}
        setInquirySourceFilter={setInquirySourceFilter}
        onSelectInquiry={setSelectedInquiry}
        kpis={kpis}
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
