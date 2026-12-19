import React, { useState, useMemo } from 'react'
import {
  Plus,
  Search,
  LayoutGrid,
  List as ListIcon,
  Code2,
  Copy,
  Download,
  Upload,
  Pencil,
  Trash2,
  X,
  Clock,
  Tag,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Check,
  Package,
  Puzzle,
} from 'lucide-react'
import { catalogueService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useToast } from '@/context/toastContext'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

function formatRupiah(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num)
}

function formatUsd(amount) {
  if (amount === null || amount === undefined) return '-'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

const EMPTY_FORM = {
  code: '',
  itemType: 'package',
  category: 'Landing Page',
  name: '',
  summary: '',
  price: '',
  priceUsd: '',
  billingCycle: 'one-time',
  durationLabel: '',
  durationDaysMin: '',
  durationDaysMax: '',
  renewalPrice: '',
  renewalPriceUsd: '',
  renewalLabel: '',
  renewalLabelUsd: '',
  deliverablesText: '',
  keywordsText: '',
  isActive: true,
  sortOrder: 0,
}

export default function CatalogueAdminPage() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('packages') // 'packages' | 'addons' | 'json'
  const [viewMode, setViewMode] = useState('card') // 'card' | 'list'
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  // Item Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  // JSON Import / Copy State
  const [copiedJson, setCopiedJson] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [isImporting, setIsImporting] = useState(false)

  const {
    data: catalogueData,
    loading,
    error,
    refetch,
  } = useApi(() => catalogueService.getCatalogue(), { deps: [] })

  const {
    data: jsonData,
    refetch: refetchJson,
  } = useApi(() => catalogueService.getCatalogueJson(), { deps: [] })

  const allItems = useMemo(() => {
    return catalogueData?.data?.items || catalogueData?.items || []
  }, [catalogueData])

  const packages = useMemo(() => allItems.filter((i) => i.itemType === 'package'), [allItems])
  const addons = useMemo(() => allItems.filter((i) => i.itemType === 'addon'), [allItems])

  const activePackagesCount = packages.filter((p) => p.isActive).length
  const activeAddonsCount = addons.filter((a) => a.isActive).length
  const lowestPackagePrice = useMemo(() => {
    const active = packages.filter((p) => p.isActive)
    if (active.length === 0) return 0
    return Math.min(...active.map((p) => Number(p.price) || 0))
  }, [packages])

  const currentSourceList = activeTab === 'addons' ? addons : packages

  const categories = useMemo(() => {
    const unique = Array.from(new Set(currentSourceList.map((i) => i.category).filter(Boolean)))
    return ['All', ...unique]
  }, [currentSourceList])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return currentSourceList.filter((item) => {
      const matchesCat = categoryFilter === 'All' || item.category === categoryFilter
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      return matchesCat && matchesSearch
    })
  }, [currentSourceList, searchQuery, categoryFilter])

  const prettyJson = useMemo(() => {
    const payload = jsonData?.data || jsonData
    if (!payload) return ''
    return JSON.stringify(payload, null, 2)
  }, [jsonData])

  const refreshAll = () => {
    refetch()
    refetchJson()
  }

  const openCreateModal = (type = 'package') => {
    setEditingItem(null)
    setFormData({
      ...EMPTY_FORM,
      itemType: type,
      category: type === 'addon' ? 'Integration' : 'Landing Page',
      billingCycle: type === 'addon' ? 'one-time' : 'one-time',
      sortOrder: (type === 'addon' ? addons.length : packages.length) + 1,
    })
    setIsModalOpen(true)
  }

  const openEditModal = (item) => {
    setEditingItem(item)
    setFormData({
      code: item.code || '',
      itemType: item.itemType || 'package',
      category: item.category || 'General',
      name: item.name || '',
      summary: item.summary || '',
      price: String(item.price ?? 0),
      priceUsd: item.priceUsd !== null && item.priceUsd !== undefined ? String(item.priceUsd) : '',
      billingCycle: item.billingCycle || 'one-time',
      durationLabel: item.durationLabel || '',
      durationDaysMin: item.durationDaysMin ?? '',
      durationDaysMax: item.durationDaysMax ?? '',
      renewalPrice: item.renewalPrice ?? '',
      renewalPriceUsd: item.renewalPriceUsd !== null && item.renewalPriceUsd !== undefined ? String(item.renewalPriceUsd) : '',
      renewalLabel: item.renewalLabel || '',
      renewalLabelUsd: item.renewalLabelUsd || '',
      deliverablesText: Array.isArray(item.deliverables) ? item.deliverables.join('\n') : '',
      keywordsText: Array.isArray(item.keywords) ? item.keywords.join(', ') : '',
      isActive: Boolean(item.isActive),
      sortOrder: item.sortOrder ?? 0,
    })
    setIsModalOpen(true)
  }

  const handleSaveItem = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error?.('Item name is required')
      return
    }
    const numericPrice = Number(formData.price)
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error?.('Price must be a valid non-negative number')
      return
    }

    const payload = {
      code: formData.code.trim() || undefined,
      itemType: formData.itemType,
      category: formData.category.trim() || 'General',
      name: formData.name.trim(),
      summary: formData.summary.trim() || null,
      price: Math.round(numericPrice),
      priceUsd: formData.priceUsd === '' ? null : Math.max(0, Math.round(Number(formData.priceUsd))),
      billingCycle: formData.billingCycle,
      durationLabel: formData.durationLabel.trim() || null,
      durationDaysMin: formData.durationDaysMin === '' ? null : Number(formData.durationDaysMin),
      durationDaysMax: formData.durationDaysMax === '' ? null : Number(formData.durationDaysMax),
      renewalPrice: formData.renewalPrice === '' ? null : Math.round(Number(formData.renewalPrice)),
      renewalPriceUsd: formData.renewalPriceUsd === '' ? null : Math.max(0, Math.round(Number(formData.renewalPriceUsd))),
      renewalLabel: formData.renewalLabel.trim() || null,
      renewalLabelUsd: formData.renewalLabelUsd.trim() || null,
      deliverables: formData.deliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      keywords: formData.keywordsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isActive: Boolean(formData.isActive),
      sortOrder: Number(formData.sortOrder) || 0,
    }

    setIsSubmitting(true)
    try {
      if (editingItem) {
        await catalogueService.updateItem(editingItem.id, payload)
        toast.success?.('Catalogue item updated successfully')
      } else {
        await catalogueService.createItem(payload)
        toast.success?.('Catalogue item created successfully')
      }
      setIsModalOpen(false)
      refreshAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to save catalogue item')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleActive = async (item) => {
    try {
      await catalogueService.updateItem(item.id, { isActive: !item.isActive })
      toast.success?.(`${item.name} is now ${!item.isActive ? 'active' : 'inactive'}`)
      refreshAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update status')
    }
  }

  const handleDeleteItem = async (item) => {
    setDeletingId(item.id)
    try {
      await catalogueService.deleteItem(item.id)
      toast.success?.(`Deleted '${item.name}'`)
      refreshAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete catalogue item')
    } finally {
      setDeletingId(null)
    }
  }

  const handleCopyJson = async () => {
    if (!prettyJson) return
    try {
      await navigator.clipboard.writeText(prettyJson)
      setCopiedJson(true)
      toast.success?.('Catalogue JSON copied to clipboard')
      setTimeout(() => setCopiedJson(false), 1800)
    } catch {
      toast.error?.('Unable to copy to clipboard')
    }
  }

  const handleDownloadJson = () => {
    if (!prettyJson) return
    const blob = new Blob([prettyJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'cataloguePricelist.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success?.('Downloaded cataloguePricelist.json')
  }

  const handleImportJson = async (e) => {
    e.preventDefault()
    if (!importText.trim()) {
      toast.error?.('Paste a valid catalogue JSON payload first')
      return
    }

    let parsed
    try {
      parsed = JSON.parse(importText)
    } catch {
      toast.error?.('Invalid JSON syntax')
      return
    }

    setIsImporting(true)
    try {
      const res = await catalogueService.importJson(parsed)
      const summary = res?.data || res
      toast.success?.(
        `Imported ${summary.totalProcessed || 0} items (${summary.createdCount || 0} created, ${summary.updatedCount || 0} updated)`
      )
      setIsImportOpen(false)
      setImportText('')
      refreshAll()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to import JSON')
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Catalogue Pricelist
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage service packages, add-ons, and structured JSON powering the live Landing Page estimator.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setImportText(prettyJson)
              setIsImportOpen(true)
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={() => openCreateModal(activeTab === 'addons' ? 'addon' : 'package')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeTab === 'addons' ? 'New Add-on' : 'New Package'}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-4">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Active Packages</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
            {activePackagesCount}
          </p>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
            {packages.length} total packages
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-4">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Active Add-ons</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
            {activeAddonsCount}
          </p>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
            {addons.length} total add-ons
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-4">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Starting Price</p>
          <p className="mt-1.5 text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatRupiah(lowestPackagePrice)}
          </p>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
            Lowest active tier
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-4">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Payment Scheme</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
            50 / 50
          </p>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
            50% DP, 50% handover
          </p>
        </div>
      </div>

      {/* Tabs & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl self-start">
          <button
            type="button"
            onClick={() => {
              setActiveTab('packages')
              setCategoryFilter('All')
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'packages'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Packages ({packages.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('addons')
              setCategoryFilter('All')
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'addons'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5" />
            <span>Add-ons ({addons.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('json')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'json'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>JSON Format</span>
          </button>
        </div>

        {activeTab !== 'json' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, code, category..."
                className="pl-8 pr-3 py-1.5 w-56 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-hidden focus:border-blue-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300 outline-hidden focus:border-blue-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="inline-flex p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => setViewMode('card')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'card'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
                title="Card view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
                title="Table view"
              >
                <ListIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LiquidWaveSpinner size="md" />
          <p className="text-xs text-zinc-500 mt-3">Loading catalogue pricelist...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-rose-700 dark:text-rose-300 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>Failed to load catalogue items from the server.</span>
          </div>
          <button
            type="button"
            onClick={refreshAll}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : activeTab === 'json' ? (
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-zinc-200/80 dark:border-zinc-800">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                cataloguePricelist.json
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Live canonical JSON generated from MySQL database (GET /api/catalogue/json)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedJson ? 'Copied' : 'Copy JSON'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .json</span>
              </button>
            </div>
          </div>
          <pre className="p-5 text-xs font-mono text-zinc-800 dark:text-zinc-200 bg-zinc-50 dark:bg-zinc-950 overflow-auto max-h-[600px] leading-relaxed">
            {prettyJson || '{}'}
          </pre>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 p-12 text-center">
          <Tag className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            No {activeTab === 'addons' ? 'add-ons' : 'packages'} found
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Add a new catalogue item or import from cataloguePricelist.json.
          </p>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col rounded-2xl border p-5 transition-all bg-white dark:bg-zinc-900 ${
                item.isActive
                  ? 'border-zinc-200/80 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                  : 'border-zinc-200/50 dark:border-zinc-800/50 opacity-65'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                    {item.category}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-[11px] font-mono text-zinc-400 mt-0.5">{item.code}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleActive(item)}
                  className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    item.isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                      : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {formatRupiah(item.price)}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    / {item.billingCycle}
                  </span>
                </div>
                {item.priceUsd !== null && item.priceUsd !== undefined && (
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums mt-0.5">
                    {formatUsd(item.priceUsd)} USD (non-Indonesian visitors)
                  </p>
                )}
              </div>

              {item.durationLabel && (
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <Clock className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{item.durationLabel}</span>
                </div>
              )}

              {item.summary && (
                <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                  {item.summary}
                </p>
              )}

              {Array.isArray(item.deliverables) && item.deliverables.length > 0 && (
                <ul className="mt-3.5 space-y-1.5 flex-1">
                  {item.deliverables.slice(0, 4).map((del, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{del}</span>
                    </li>
                  ))}
                  {item.deliverables.length > 4 && (
                    <li className="text-[11px] text-zinc-400 pl-5">
                      +{item.deliverables.length - 4} more deliverables
                    </li>
                  )}
                </ul>
              )}

              {item.renewalLabel && (
                <p className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Renewal: {item.renewalLabel}
                </p>
              )}

              <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={deletingId === item.id}
                  onClick={() => handleDeleteItem(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer disabled:opacity-50"
                >
                  {deletingId === item.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Price (IDR)</th>
                <th className="py-3 px-4">Cycle / Timeline</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">{item.name}</div>
                    <div className="text-[11px] font-mono text-zinc-400">{item.code}</div>
                  </td>
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-300">{item.category}</td>
                  <td className="py-3 px-4 text-right font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap">
                    <div>{formatRupiah(item.price)}</div>
                    <div className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                      {formatUsd(item.priceUsd)}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                    {item.durationLabel || item.billingCycle}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                        item.isActive
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                          : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {item.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer ml-1"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Item Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                {editingItem ? 'Edit Catalogue Item' : 'Create Catalogue Item'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Type
                  </label>
                  <select
                    value={formData.itemType}
                    onChange={(e) => setFormData({ ...formData, itemType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  >
                    <option value="package">Package</option>
                    <option value="addon">Add-on</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="e.g. Landing Page, Company Profile"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Landing Page + CMS"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Code / Slug
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="Auto-generated if empty"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm font-mono text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Price (IDR) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="3000000"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.priceUsd}
                    onChange={(e) => setFormData({ ...formData, priceUsd: e.target.value })}
                    placeholder="190"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Billing Cycle
                  </label>
                  <select
                    value={formData.billingCycle}
                    onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  >
                    <option value="one-time">one-time</option>
                    <option value="yearly">yearly</option>
                    <option value="monthly">monthly</option>
                    <option value="per-unit">per-unit</option>
                    <option value="per-request">per-request</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              {formData.itemType === 'package' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                      Estimated Timeline Label
                    </label>
                    <input
                      type="text"
                      value={formData.durationLabel}
                      onChange={(e) => setFormData({ ...formData, durationLabel: e.target.value })}
                      placeholder="e.g. 1-2 weeks"
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                      Annual Renewal Label
                    </label>
                    <input
                      type="text"
                      value={formData.renewalLabel}
                      onChange={(e) => setFormData({ ...formData, renewalLabel: e.target.value })}
                      placeholder="e.g. Domain + cloud hosting (Rp 1,500,000/year)"
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Summary
                </label>
                <textarea
                  rows={2}
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Concise description shown on cards and estimate breakdown..."
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                />
              </div>

              {formData.itemType === 'package' && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Deliverables (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={formData.deliverablesText}
                    onChange={(e) => setFormData({ ...formData, deliverablesText: e.target.value })}
                    placeholder="Responsive layout for mobile & desktop&#10;WhatsApp CTA button and contact form"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-xs text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Estimate Matching Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.keywordsText}
                  onChange={(e) => setFormData({ ...formData, keywordsText: e.target.value })}
                  placeholder="landing page, promo, cms, admin"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-xs text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-zinc-300"
                />
                <span>Active (included in public Catalogue JSON and Landing Page Estimate)</span>
              </label>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-white cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingItem ? 'Save Changes' : 'Create Item'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import JSON Modal */}
      {isImportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={() => setIsImportOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Import Catalogue Pricelist JSON
              </h3>
              <button
                type="button"
                onClick={() => setIsImportOpen(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleImportJson} className="p-6 space-y-4">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Paste a JSON object with <code>packages</code> and/or <code>addons</code> arrays. Matching codes will be updated; new codes will be created.
              </p>
              <textarea
                rows={12}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                className="w-full p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-mono text-zinc-900 dark:text-zinc-100 outline-hidden focus:border-blue-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isImporting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isImporting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Sync to Database</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
