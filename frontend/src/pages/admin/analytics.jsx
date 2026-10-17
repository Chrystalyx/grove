import React, { useState } from 'react'
import {
  Users,
  Activity,
  Globe,
  Server,
  ArrowUpRight,
  RefreshCw,
  Monitor,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Search,
  Layers,
  MapPin,
  List,
} from 'lucide-react'
import MapView from '@/components/admin/analytics/mapView'
import CustomDropdown from '@/components/ui/customDropdown'

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('weekly') // 'weekly' | 'monthly'
  const [userViewMode, setUserViewMode] = useState('map') // 'map' | 'table'
  const [userSearch, setUserSearch] = useState('')
  const [userFilter, setUserFilter] = useState('all') // 'all' | 'online' | 'admin' | 'dev'
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Traffic data presets
  const weeklyTraffic = [
    { label: 'Mon', requests: 342000, users: 480, bandwidth: '18.4 GB', peak: '14:30' },
    { label: 'Tue', requests: 412000, users: 540, bandwidth: '22.1 GB', peak: '11:15' },
    { label: 'Wed', requests: 468000, users: 610, bandwidth: '26.8 GB', peak: '15:00' },
    { label: 'Thu', requests: 520000, users: 690, bandwidth: '31.2 GB', peak: '16:20' },
    { label: 'Fri', requests: 495000, users: 640, bandwidth: '29.5 GB', peak: '13:45' },
    { label: 'Sat', requests: 210000, users: 310, bandwidth: '11.4 GB', peak: '20:10' },
    { label: 'Sun', requests: 185000, users: 275, bandwidth: '9.8 GB', peak: '19:30' },
  ]

  const monthlyTraffic = [
    { label: 'Week 1', requests: 2150000, users: 1120, bandwidth: '118 GB', peak: 'Wed 14:00' },
    { label: 'Week 2', requests: 2680000, users: 1240, bandwidth: '146 GB', peak: 'Thu 15:30' },
    { label: 'Week 3', requests: 2940000, users: 1390, bandwidth: '162 GB', peak: 'Tue 11:00' },
    { label: 'Week 4', requests: 3120000, users: 1480, bandwidth: '175 GB', peak: 'Thu 16:15' },
  ]

  const trafficData = timeRange === 'weekly' ? weeklyTraffic : monthlyTraffic
  const maxRequests = Math.max(...trafficData.map((d) => d.requests))

  // User access logs (Who accessed the IT Service, IP, location, device, service)
  const accessLogs = [
    {
      id: 'usr-1',
      name: 'Rizky Pratama',
      email: 'rizky.admin@grove.dev',
      role: 'IT Lead Admin',
      roleBadge: 'bg-zinc-800 text-zinc-100 border-zinc-700',
      ip: '103.28.14.88',
      location: 'Jakarta, ID',
      device: 'Windows 11 • Chrome 134',
      deviceType: 'desktop',
      accessedService: 'Grove Workspace & Kanban',
      status: 'online',
      lastActive: 'Just now',
      requestsCount: 1420,
    },
    {
      id: 'usr-2',
      name: 'Budi Santoso',
      email: 'budi.dev@grove.dev',
      role: 'DevOps & Backend',
      roleBadge: 'bg-blue-950/40 text-blue-400 border-blue-800/50',
      ip: '180.252.91.12',
      location: 'Bandung, ID',
      device: 'macOS Sonoma • Firefox Dev',
      deviceType: 'desktop',
      accessedService: 'API Gateway & Telemetry',
      status: 'online',
      lastActive: '2m ago',
      requestsCount: 2890,
    },
    {
      id: 'usr-3',
      name: 'Sarah Connor',
      email: 'sarah.qa@grove.dev',
      role: 'QA Engineer',
      roleBadge: 'bg-emerald-950/40 text-emerald-400 border-emerald-800/50',
      ip: '114.124.201.55',
      location: 'Surabaya, ID',
      device: 'Windows 10 • Edge 132',
      deviceType: 'desktop',
      accessedService: 'Sprint Backlog Management',
      status: 'idle',
      lastActive: '14m ago',
      requestsCount: 650,
    },
    {
      id: 'usr-4',
      name: 'Service Worker / Cron',
      email: 'daemon@sys.grove.internal',
      role: 'System Bot',
      roleBadge: 'bg-violet-950/40 text-violet-400 border-violet-800/50',
      ip: '127.0.0.1 (Internal)',
      location: 'AWS AP-Southeast-3',
      device: 'Linux x86_64 • Go HTTP Client',
      deviceType: 'server',
      accessedService: 'Database Backup & Sync',
      status: 'online',
      lastActive: '1m ago',
      requestsCount: 14280,
    },
    {
      id: 'usr-5',
      name: 'Michael Chen',
      email: 'm.chen@client-nexus.io',
      role: 'API Client',
      roleBadge: 'bg-zinc-800/60 text-zinc-300 border-zinc-700',
      ip: '202.67.40.19',
      location: 'Singapore, SG',
      device: 'Ubuntu 24.04 • cURL / Axios',
      deviceType: 'server',
      accessedService: 'OAuth2 / Token Validation',
      status: 'idle',
      lastActive: '35m ago',
      requestsCount: 5410,
    },
    {
      id: 'usr-6',
      name: 'Dimas Anggara',
      email: 'dimas@grove.dev',
      role: 'Mobile Dev',
      roleBadge: 'bg-amber-950/40 text-amber-400 border-amber-800/50',
      ip: '36.85.12.94',
      location: 'Yogyakarta, ID',
      device: 'iPhone 15 Pro • Safari Mobile',
      deviceType: 'mobile',
      accessedService: 'Mobile Push Telemetry',
      status: 'offline',
      lastActive: '2 hours ago',
      requestsCount: 310,
    },
  ]

  // Filter access logs
  const filteredLogs = accessLogs.filter((log) => {
    const matchesSearch =
      log.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      log.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      log.ip.toLowerCase().includes(userSearch.toLowerCase()) ||
      log.location.toLowerCase().includes(userSearch.toLowerCase()) ||
      log.accessedService.toLowerCase().includes(userSearch.toLowerCase())

    if (userFilter === 'all') return matchesSearch
    if (userFilter === 'online') return matchesSearch && log.status === 'online'
    if (userFilter === 'admin') return matchesSearch && log.role.includes('Admin')
    if (userFilter === 'dev') return matchesSearch && (log.role.includes('Dev') || log.role.includes('QA'))
    return matchesSearch
  })

  // IT Services breakdown
  const itServices = [
    { name: 'Grove Admin & Workspace Studio', trafficShare: 38, latency: '42ms', status: 'Operational', requests: '1.2M' },
    { name: 'Core API Gateway & Auth Service', trafficShare: 31, latency: '28ms', status: 'Operational', requests: '980K' },
    { name: 'Database Replication & S3 Backup', trafficShare: 18, latency: '65ms', status: 'Operational', requests: '570K' },
    { name: 'Event Bus & Webhook Worker', trafficShare: 13, latency: '35ms', status: 'Operational', requests: '410K' },
  ]

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 600)
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            IT Service Analytics
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Tracking traffic, user sessions, and operational metrics for Grove IT Service platform.
          </p>
        </div>

        {/* Time range & Refresh Controls */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Timeframe Toggle */}
          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTimeRange('weekly')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                timeRange === 'weekly'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              Weekly
            </button>
            <button
              type="button"
              onClick={() => setTimeRange('monthly')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                timeRange === 'monthly'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              Monthly
            </button>
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh data"
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors shadow-2xs"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Registered Users */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Total Users
            </span>
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {timeRange === 'weekly' ? '690' : '1,480'}
            </h3>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+14.2% vs last {timeRange === 'weekly' ? 'week' : 'month'}</span>
            </div>
          </div>
        </div>

        {/* Realtime Active Now */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Active Sessions Now
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                48
              </h3>
              <span className="text-xs text-zinc-400">concurrent online</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>Peak today: 92 users at 14:20</span>
            </div>
          </div>
        </div>

        {/* Total Requests / Traffic */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Total Traffic ({timeRange === 'weekly' ? '7 Days' : '30 Days'})
            </span>
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {timeRange === 'weekly' ? '2.63M' : '10.8M'}
            </h3>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {timeRange === 'weekly' ? '148.8 GB' : '601 GB'}
              </span>
              <span>bandwidth served</span>
            </div>
          </div>
        </div>

        {/* Service Health & Response Latency */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              System SLA & Latency
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <h3 className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                99.98%
              </h3>
              <span className="text-xs text-zinc-400">uptime SLA</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Avg Latency:</span>
              <span className="font-semibold text-zinc-700 dark:text-zinc-200">42ms</span>
              <span className="text-zinc-400">• Error: 0.02%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Traffic Throughput & Chart Section */}
      <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
              Traffic & Request Volume ({timeRange === 'weekly' ? 'Weekly Breakdown' : 'Monthly Breakdown'})
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Daily distribution of HTTP API calls and active unique users querying Grove services.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-zinc-900 dark:bg-white inline-block" />
              <span className="text-zinc-500 dark:text-zinc-400 font-medium">Request Volume</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-zinc-300 dark:bg-zinc-700 inline-block" />
              <span className="text-zinc-500 dark:text-zinc-400 font-medium">Unique Users</span>
            </div>
          </div>
        </div>

        {/* Visual Bar Graph */}
        <div className="pt-6 pb-2 border-b border-zinc-100 dark:border-zinc-800">
          <div className="h-56 flex items-end gap-3 sm:gap-6">
            {trafficData.map((item, idx) => {
              const heightPercent = Math.round((item.requests / maxRequests) * 100)

              return (
                <div
                  key={idx}
                  className="group relative flex-1 h-full flex flex-col justify-end items-center"
                >
                  {/* Hover Tooltip */}
                  <div className="absolute -top-14 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-[11px] font-medium shadow-xl whitespace-nowrap">
                    <div>{item.requests.toLocaleString()} requests</div>
                    <div className="text-[10px] opacity-75">
                      {item.users} users • {item.bandwidth}
                    </div>
                  </div>

                  {/* Bar */}
                  <div className="w-full max-w-[48px] flex items-end justify-center h-full">
                    <div
                      className="w-full rounded-t-lg bg-zinc-800 dark:bg-zinc-200 group-hover:bg-zinc-950 dark:group-hover:bg-white transition-all duration-200"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>

                  {/* Label */}
                  <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-3 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                    {item.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Traffic Sub-metrics row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 text-xs">
          <div>
            <span className="text-zinc-400 dark:text-zinc-500">Average Requests/Day:</span>
            <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-0.5">
              {timeRange === 'weekly' ? '375,000' : '360,000'}
            </p>
          </div>
          <div>
            <span className="text-zinc-400 dark:text-zinc-500">Peak Load Period:</span>
            <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-0.5">
              Thu 16:20 WIB
            </p>
          </div>
          <div>
            <span className="text-zinc-400 dark:text-zinc-500">Success Rate:</span>
            <p className="font-bold text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
              99.98% (2xx Success)
            </p>
          </div>
          <div>
            <span className="text-zinc-400 dark:text-zinc-500">Avg Bandwidth/Hour:</span>
            <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-0.5">
              {timeRange === 'weekly' ? '885 MB/h' : '834 MB/h'}
            </p>
          </div>
        </div>
      </div>

      {/* User Tracking & Access Logs Table (Who accessed the system) */}
      <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                User Access & Session Tracking
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold">
                {filteredLogs.length} active logs
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Detailed tracking of admin users, developers, and internal bots currently accessing Grove IT Services.
            </p>
          </div>

          {/* Controls: View Mode Switcher, Search & Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Mode Toggle: Map vs Table */}
            <div className="flex items-center p-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700/80 text-xs font-medium">
              <button
                type="button"
                onClick={() => setUserViewMode('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  userViewMode === 'map'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-semibold shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                <span>Map View</span>
              </button>
              <button
                type="button"
                onClick={() => setUserViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  userViewMode === 'table'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-semibold shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Table View</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search user, IP, or service..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-zinc-500 text-zinc-900 dark:text-zinc-100 outline-hidden w-44 sm:w-52"
              />
            </div>

            {/* Status Filter Dropdown */}
            <CustomDropdown
              value={userFilter}
              onChange={setUserFilter}
              align="right"
              options={[
                { value: 'all', label: 'All Users' },
                { value: 'online', label: 'Online Only', dotColor: 'bg-emerald-500' },
                { value: 'admin', label: 'Admins', dotColor: 'bg-zinc-400' },
                { value: 'dev', label: 'Developers', dotColor: 'bg-blue-500' },
              ]}
            />
          </div>
        </div>

        {/* View Mode Content: Interactive Map or Data Table */}
        {userViewMode === 'map' ? (
          <MapView logs={filteredLogs} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-3">User & Role</th>
                  <th className="py-3 px-3">IP Address & Location</th>
                  <th className="py-3 px-3">Device / Client</th>
                  <th className="py-3 px-3">Accessed Service</th>
                  <th className="py-3 px-3">Session Status</th>
                  <th className="py-3 px-3 text-right">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    {/* User info */}
                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {log.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">{log.email}</div>
                      <span
                        className={`inline-block mt-1 text-[10px] px-2 py-0.2 rounded-md font-medium border ${log.roleBadge}`}
                      >
                        {log.role}
                      </span>
                    </td>

                    {/* IP & Location */}
                    <td className="py-3.5 px-3">
                      <div className="font-mono text-zinc-800 dark:text-zinc-200 text-[11px]">
                        {log.ip}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
                        <Globe className="w-3 h-3" />
                        <span>{log.location}</span>
                      </div>
                    </td>

                    {/* Device / Client */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                        {log.deviceType === 'desktop' && <Monitor className="w-3.5 h-3.5 text-zinc-400" />}
                        {log.deviceType === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-zinc-400" />}
                        {log.deviceType === 'server' && <Server className="w-3.5 h-3.5 text-zinc-400" />}
                        <span>{log.device}</span>
                      </div>
                    </td>

                    {/* Accessed Service */}
                    <td className="py-3.5 px-3">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {log.accessedService}
                      </span>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        {log.requestsCount.toLocaleString()} requests this session
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-3">
                      {log.status === 'online' && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Online
                        </span>
                      )}
                      {log.status === 'idle' && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Idle
                        </span>
                      )}
                      {log.status === 'offline' && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                          Offline
                        </span>
                      )}
                    </td>

                    {/* Last Active */}
                    <td className="py-3.5 px-3 text-right text-zinc-500 dark:text-zinc-400 font-medium">
                      {log.lastActive}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Supporting Data Grid: IT Services Breakdown & Platform Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Grove IT Services Breakdown */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                Grove IT Services Utilization
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Load distribution and endpoint latency across core platform microservices.
              </p>
            </div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>All Systems Nominal</span>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {itServices.map((svc, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {svc.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                      {svc.requests} req
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-zinc-400">Avg {svc.latency}</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{svc.trafficShare}%</span>
                  </div>
                </div>

                <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-zinc-800 dark:bg-zinc-200 transition-all duration-300"
                    style={{ width: `${svc.trafficShare}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Infrastructure & Device Split */}
        <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-4">
          <div>
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
              Access By Client Type
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Operating system and client environment distribution.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { label: 'Windows (Admin & Dev)', percent: 54, icon: Monitor },
              { label: 'macOS (Design & Backend)', percent: 26, icon: Monitor },
              { label: 'Linux Servers & Internal Bots', percent: 14, icon: Server },
              { label: 'Mobile (iOS & Android)', percent: 6, icon: Smartphone },
            ].map((os, i) => {
              const Icon = os.icon
              return (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                      <Icon className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{os.label}</span>
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{os.percent}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-zinc-700 dark:bg-zinc-300"
                      style={{ width: `${os.percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 text-xs flex items-center justify-between text-zinc-400">
            <span>Primary Gateway:</span>
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">grove-proxy-sg1</span>
          </div>
        </div>
      </div>
    </div>
  )
}
