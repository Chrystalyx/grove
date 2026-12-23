import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  Plus,
  Search,
  FolderKanban,
  ArrowRight,
  MoreVertical,
  Edit2,
  Trash2,
  X,
  Sparkles,
  Loader2,
  AlertCircle,
  Tag,
  Check,
} from 'lucide-react'
import {
  workspaceService,
  catalogueService,
  invoiceService,
  sdlcService,
} from '@/services/index'
import useApi from '@/hooks/useApi'
import { useToast } from '@/context/toastContext'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

export default function WorkspaceList({ onSelectWorkspace = () => {} }) {
  const toast = useToast()
  const { data: apiData, loading, error, refetch } = useApi(() =>
    workspaceService.getWorkspaces({ limit: 100 })
  )

  const workspaces = useMemo(() => {
    if (!apiData) return []
    const rows = Array.isArray(apiData) ? apiData : apiData.data || []
    return rows.map((w) => {
      const updatedAtStr = w.updatedAt || w.updated_at
      const dateFormatted = updatedAtStr
        ? `Updated ${new Date(updatedAtStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}`
        : 'Recently updated'

      return {
        id: w.id,
        name: w.name,
        description: w.description || 'No description provided.',
        category: w.category || 'Engineering',
        categoryColor: w.categoryColor || '',
        iconColor: w.iconColor || 'from-blue-600 to-indigo-600 text-white',
        tasksCount: Number(w.tasksCount) || 0,
        inProgressCount: Number(w.inProgressCount) || 0,
        completedCount: Number(w.completedCount) || 0,
        updatedAt: dateFormatted,
        members: w.members || [],
      }
    })
  }, [apiData])

  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingWorkspace, setEditingWorkspace] = useState(null)
  const [menuOpenId, setMenuOpenId] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpenId(null)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpenId(null)
    }

    if (menuOpenId) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpenId])

  // Form State
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formCategory, setFormCategory] = useState('Engineering')
  const [formBillingAmount, setFormBillingAmount] = useState('')

  // Explicit "New Deal from Catalogue" Modal State
  const [isDealModalOpen, setIsDealModalOpen] = useState(false)
  const [catalogueLoading, setCatalogueLoading] = useState(false)
  const [catalogueItems, setCatalogueItems] = useState([])
  const [dealClientName, setDealClientName] = useState('')
  const [dealClientEmail, setDealClientEmail] = useState('')
  const [dealPackageId, setDealPackageId] = useState('')
  const [dealAddonIds, setDealAddonIds] = useState([])
  const [dealCreateInvoices, setDealCreateInvoices] = useState(true)
  const [dealInitSdlc, setDealInitSdlc] = useState(true)
  const [dealSubmitting, setDealSubmitting] = useState(false)

  const dealPackages = useMemo(
    () => catalogueItems.filter((it) => it.itemType === 'package'),
    [catalogueItems]
  )
  const dealAddons = useMemo(
    () => catalogueItems.filter((it) => it.itemType === 'addon'),
    [catalogueItems]
  )
  const selectedDealPackage = useMemo(
    () => dealPackages.find((p) => p.id === dealPackageId) || null,
    [dealPackages, dealPackageId]
  )
  const selectedDealAddons = useMemo(
    () => dealAddons.filter((a) => dealAddonIds.includes(a.id)),
    [dealAddons, dealAddonIds]
  )
  const dealTotalIdr = useMemo(() => {
    const pkgPrice = Number(selectedDealPackage?.price) || 0
    const addonSum = selectedDealAddons.reduce((s, a) => s + (Number(a.price) || 0), 0)
    return pkgPrice + addonSum
  }, [selectedDealPackage, selectedDealAddons])
  const dealDpAmount = Math.round(dealTotalIdr * 0.5)
  const dealFinalAmount = dealTotalIdr - dealDpAmount

  const formatRupiah = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(val) || 0)

  const handleOpenDealModal = async () => {
    setDealClientName('')
    setDealClientEmail('')
    setDealPackageId('')
    setDealAddonIds([])
    setDealCreateInvoices(true)
    setDealInitSdlc(true)
    setIsDealModalOpen(true)
    setCatalogueLoading(true)
    try {
      const res = await catalogueService.getCatalogue({ isActive: 'true' })
      const rows = Array.isArray(res?.data?.items)
        ? res.data.items
        : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : []
      setCatalogueItems(rows)
    } catch {
      toast.error?.('Failed to load active catalogue items')
    } finally {
      setCatalogueLoading(false)
    }
  }

  const toggleDealAddon = (id) => {
    setDealAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleCreateDeal = async (e) => {
    e.preventDefault()
    if (!dealClientName.trim() || !selectedDealPackage) return
    if (dealCreateInvoices && !dealClientEmail.trim()) {
      toast.error?.('Client contact email is required to generate 50/50 invoices')
      return
    }

    setDealSubmitting(true)
    try {
      const addonsLabel =
        selectedDealAddons.length > 0
          ? ` + Add-ons: ${selectedDealAddons.map((a) => a.name).join(', ')}`
          : ''
      const wsRes = await workspaceService.createWorkspace({
        name: dealClientName.trim(),
        category: selectedDealPackage.category || 'Engineering',
        description: `${selectedDealPackage.name}${addonsLabel}`,
        billingAmount: 0,
      })
      const createdWs = wsRes?.data || wsRes

      if (dealInitSdlc && createdWs?.id) {
        await sdlcService.initializeWorkspaceSdlc(createdWs.id)
      }

      if (dealCreateInvoices && createdWs?.id && dealTotalIdr > 0) {
        const lineItemsBase = [
          {
            description: selectedDealPackage.name,
            quantity: 1,
            price: Math.round((Number(selectedDealPackage.price) || 0) * 0.5),
          },
          ...selectedDealAddons.map((a) => ({
            description: `Add-on: ${a.name}`,
            quantity: 1,
            price: Math.round((Number(a.price) || 0) * 0.5),
          })),
        ]

        await invoiceService.createInvoice({
          workspaceId: createdWs.id,
          client: dealClientName.trim(),
          contact: dealClientEmail.trim(),
          service: `${selectedDealPackage.name} — Phase 1 (50% DP)`,
          amount: dealDpAmount,
          status: 'pending',
          items: lineItemsBase,
        })

        await invoiceService.createInvoice({
          workspaceId: createdWs.id,
          client: dealClientName.trim(),
          contact: dealClientEmail.trim(),
          service: `${selectedDealPackage.name} — Phase 2 (50% Final Settlement)`,
          amount: dealFinalAmount,
          status: 'pending',
          items: lineItemsBase,
        })
      }

      toast.success?.('Deal workspace created successfully')
      setIsDealModalOpen(false)
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to create deal workspace')
    } finally {
      setDealSubmitting(false)
    }
  }

  const filteredWorkspaces = workspaces.filter(
    (w) =>
      w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleOpenCreateModal = () => {
    setEditingWorkspace(null)
    setFormName('')
    setFormDesc('')
    setFormCategory('Engineering')
    setFormBillingAmount('')
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (ws) => {
    setEditingWorkspace(ws)
    setFormName(ws.name)
    setFormDesc(ws.description)
    setFormCategory(ws.category || 'Engineering')
    setFormBillingAmount(ws.billingAmount ? String(ws.billingAmount) : '')
    setIsModalOpen(true)
    setMenuOpenId(null)
  }

  const handleDeleteWorkspace = async (id) => {
    setMenuOpenId(null)
    try {
      await workspaceService.deleteWorkspace(id)
      toast.success?.('Workspace deleted successfully')
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete workspace')
    }
  }

  const handleSaveWorkspace = async (e) => {
    e.preventDefault()
    if (!formName.trim()) return

    const parsedBilling = formBillingAmount ? Math.max(0, Math.round(Number(formBillingAmount))) : 0

    setIsSubmitting(true)
    try {
      if (editingWorkspace) {
        await workspaceService.updateWorkspace(editingWorkspace.id, {
          name: formName.trim(),
          description: formDesc.trim(),
          category: formCategory,
          billingAmount: parsedBilling,
        })
        toast.success?.('Workspace updated successfully')
      } else {
        await workspaceService.createWorkspace({
          name: formName.trim(),
          description: formDesc.trim() || 'No description provided.',
          category: formCategory,
          billingAmount: parsedBilling,
        })
        toast.success?.('Workspace created successfully')
      }
      setIsModalOpen(false)
      await refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to save workspace')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Workspaces
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search workspaces..."
              className="pl-9 pr-4 py-2 text-xs sm:text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden w-48 sm:w-64"
            />
          </div>

          <button
            type="button"
            onClick={handleOpenDealModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 rounded-xl transition-colors shrink-0 cursor-pointer"
          >
            <Tag className="w-4 h-4" />
            <span>New Deal from Catalogue</span>
          </button>

          {/* Create Button */}
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs shadow-blue-600/20 transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Workspace</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && workspaces.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <LiquidWaveSpinner size="md" words={["Loading workspaces...", "Syncing project data..."]} />
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-between p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-rose-700 dark:text-rose-400 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredWorkspaces.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-center">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-3">
            <FolderKanban className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {searchQuery ? 'No matching workspaces' : 'No workspaces yet'}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mt-1 mb-4">
            {searchQuery
              ? 'Try modifying your search query to find workspaces.'
              : 'Create your first workspace to start managing sprints, kanban boards, and project tasks.'}
          </p>
          {!searchQuery && (
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Workspace</span>
            </button>
          )}
        </div>
      )}

      {/* Grid of Workspaces */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredWorkspaces.map((ws) => {
          const progressPercent =
            ws.tasksCount > 0
              ? Math.round((ws.completedCount / ws.tasksCount) * 100)
              : 0

          return (
            <div
              key={ws.id}
              onClick={() => onSelectWorkspace(ws)}
              className="group relative flex flex-col justify-between bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-lg transition-all duration-200 cursor-pointer"
            >
              <div className="space-y-4">
                {/* Header: Icon, Title, Updated, Options */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white border border-zinc-200 dark:border-zinc-700/80 shadow-xs shrink-0">
                      <FolderKanban className="w-5 h-5 text-zinc-900 dark:text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate">
                        {ws.name}
                      </h3>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                        {ws.updatedAt}
                      </p>
                    </div>
                  </div>

                  {/* Dropdown Options Menu */}
                  <div
                    className="relative shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setMenuOpenId(menuOpenId === ws.id ? null : ws.id)
                      }
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        menuOpenId === ws.id
                          ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                      title="Workspace actions"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {menuOpenId === ws.id && (
                      <div
                        ref={menuRef}
                        className="absolute right-0 mt-1.5 w-36 p-1.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xl z-30 animate-in fade-in zoom-in-95 duration-150 space-y-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(ws)}
                          className="flex items-center w-full gap-2 px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteWorkspace(ws.id)}
                          className="flex items-center w-full gap-2 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-2">
                  {ws.description}
                </p>

                {/* Developer Stats Row */}
                <div className="flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/60">
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-400 dark:text-zinc-500">Tasks:</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {ws.tasksCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                    <span className="text-zinc-400 dark:text-zinc-500">In Progress:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {ws.inProgressCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    <span className="text-zinc-400 dark:text-zinc-500">Completed:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {ws.completedCount}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">
                    <span>Completion Rate</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-zinc-900 dark:bg-white transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="mt-5 pt-3.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  Sprint Backlog & Kanban
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all">
                  <span>Open Board</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Explicit "New Deal from Catalogue" Modal */}
      {isDealModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={() => setIsDealModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-emerald-500" />
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                  New Deal from Catalogue
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDealModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {catalogueLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              </div>
            ) : (
              <form onSubmit={handleCreateDeal} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                      Client / Workspace Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={dealClientName}
                      onChange={(e) => setDealClientName(e.target.value)}
                      placeholder="e.g. Acme Studio Web"
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-hidden focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                      Client Contact Email {dealCreateInvoices ? '*' : '(Optional)'}
                    </label>
                    <input
                      type="email"
                      required={dealCreateInvoices}
                      value={dealClientEmail}
                      onChange={(e) => setDealClientEmail(e.target.value)}
                      placeholder="client@company.com"
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-hidden focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Select Catalogue Package *
                  </label>
                  <select
                    required
                    value={dealPackageId}
                    onChange={(e) => setDealPackageId(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-hidden focus:border-emerald-500"
                  >
                    <option value="">Choose an active package...</option>
                    {dealPackages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} — {formatRupiah(pkg.price)}
                      </option>
                    ))}
                  </select>
                </div>

                {dealAddons.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Optional Add-ons
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                      {dealAddons.map((addon) => {
                        const checked = dealAddonIds.includes(addon.id)
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleDealAddon(addon.id)}
                            className={`flex items-start gap-2 p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                              checked
                                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 text-zinc-700 dark:text-zinc-300'
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                checked
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-zinc-300 dark:border-zinc-700'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3" />}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold truncate">{addon.name}</p>
                              <p className="text-[11px] opacity-75 tabular-nums">
                                +{formatRupiah(addon.price)}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-3.5">
                  <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dealInitSdlc}
                      onChange={(e) => setDealInitSdlc(e.target.checked)}
                      className="rounded border-zinc-300"
                    />
                    <span>Initialize full 8-phase SDLC starter documentation</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dealCreateInvoices}
                      onChange={(e) => setDealCreateInvoices(e.target.checked)}
                      className="rounded border-zinc-300"
                    />
                    <span>Explicitly create 50% DP &amp; 50% Final Settlement invoices</span>
                  </label>

                  {selectedDealPackage && (
                    <div className="pt-2 mt-2 border-t border-zinc-200/70 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-zinc-600 dark:text-zinc-400">
                        Total Deal: <strong className="text-zinc-900 dark:text-zinc-100 tabular-nums">{formatRupiah(dealTotalIdr)}</strong>
                      </span>
                      {dealCreateInvoices && (
                        <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
                          DP: {formatRupiah(dealDpAmount)} · Final: {formatRupiah(dealFinalAmount)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsDealModalOpen(false)}
                    className="px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={dealSubmitting || !selectedDealPackage}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-xl cursor-pointer"
                  >
                    {dealSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Create Deal Workspace</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Workspace Modal (CRUD UI) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                  {editingWorkspace ? 'Edit Workspace' : 'Create New Workspace'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWorkspace} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Workspace Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Design System Studio"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Category
                </label>
                <input
                  type="text"
                  placeholder="e.g. Engineering, Marketing, Design"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Short description of this workspace's mission or scope..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Billing Amount (Optional IDR)
                </label>
                <input
                  type="number"
                  placeholder="Leave empty or 0 for no billing invoice"
                  value={formBillingAmount}
                  onChange={(e) => setFormBillingAmount(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
                <p className="text-[11px] text-zinc-400 mt-1">
                  Only generate an invoice if an amount greater than 0 is specified.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingWorkspace ? 'Save Changes' : 'Create Workspace'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
