import React, { useState, useEffect, useRef } from 'react'
import {
  Building2,
  Plus,
  Upload,
  Trash2,
  Edit2,
  Check,
  X,
  Loader2,
  AlertCircle,
  Image as ImageIcon,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Eye,
} from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { websiteContentService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

const SECTION_KEY = 'content-client-brand'
const BRANDS_FIELD_KEY = 'brands_list'

const DEFAULT_SAMPLE_BRANDS = [
  { id: 'brand-1', name: 'Nexus Cloud Corp', logo: '' },
  { id: 'brand-2', name: 'Fintech Global Asia', logo: '' },
  { id: 'brand-3', name: 'Starlight Studio', logo: '' },
  { id: 'brand-4', name: 'Vertex Systems', logo: '' },
]

export default function ClientBrandContent() {
  const toast = useToast()
  const fileInputRef = useRef(null)

  const [brands, setBrands] = useState([])
  const [activeBrandIdForUpload, setActiveBrandIdForUpload] = useState(null)
  const [editingBrandId, setEditingBrandId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch live brands list
  const { data: apiData, loading, error, refetch } = useApi(
    () => websiteContentService.getContent({ section: SECTION_KEY }),
    { deps: [] }
  )

  useEffect(() => {
    if (apiData) {
      const sections = apiData?.data?.sections || apiData?.sections || {}
      const sectionFields = sections[SECTION_KEY] || {}
      const rawVal = sectionFields[BRANDS_FIELD_KEY]?.value

      if (rawVal) {
        try {
          const parsed = JSON.parse(rawVal)
          if (Array.isArray(parsed)) {
            setBrands(parsed)
            return
          }
        } catch {
          const list = rawVal.split(',').map((name, i) => ({
            id: `brand-${i + 1}`,
            name: name.trim(),
            logo: '',
          })).filter((b) => b.name)
          setBrands(list.length > 0 ? list : DEFAULT_SAMPLE_BRANDS)
          return
        }
      }
      setBrands(DEFAULT_SAMPLE_BRANDS)
    }
  }, [apiData])

  // Save changes to database
  const persistBrands = async (updatedList) => {
    setIsSubmitting(true)
    try {
      const items = [
        {
          sectionKey: SECTION_KEY,
          fieldKey: BRANDS_FIELD_KEY,
          fieldLabel: 'Client & Brand Partners List',
          fieldType: 'image_url',
          fieldValue: JSON.stringify(updatedList),
        },
      ]

      await websiteContentService.updateContent(items)
      toast.success('Saved', 'Client & Brand partners updated in database.')
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update brands')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Add a new brand card
  const handleAddBrand = () => {
    const newBrand = {
      id: `brand-${Date.now()}`,
      name: `Partner ${brands.length + 1}`,
      logo: '',
    }
    const updated = [newBrand, ...brands]
    setBrands(updated)
    setEditingBrandId(newBrand.id)
    setEditingName(newBrand.name)
    persistBrands(updated)
  }

  // Delete a brand card
  const handleDeleteBrand = (id, name) => {
    if (!window.confirm(`Delete "${name || 'this brand'}"?`)) return
    const updated = brands.filter((b) => b.id !== id)
    setBrands(updated)
    persistBrands(updated)
  }

  // Upload or replace logo image
  const handleLogoUpload = (brandId) => {
    setActiveBrandIdForUpload(brandId)
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !activeBrandIdForUpload) return

    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result
      const updated = brands.map((b) =>
        b.id === activeBrandIdForUpload ? { ...b, logo: base64 } : b
      )
      setBrands(updated)
      persistBrands(updated)
      toast.success('Logo Saved', 'Partner logo updated successfully.')
    }
    reader.readAsDataURL(file)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Start editing brand name
  const handleStartEditName = (brand) => {
    setEditingBrandId(brand.id)
    setEditingName(brand.name)
  }

  // Commit brand name change
  const handleSaveName = (brandId) => {
    if (!editingName.trim()) {
      toast.error?.('Brand name cannot be empty')
      return
    }
    const updated = brands.map((b) =>
      b.id === brandId ? { ...b, name: editingName.trim() } : b
    )
    setBrands(updated)
    setEditingBrandId(null)
    persistBrands(updated)
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20 animate-in fade-in duration-200">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Client & Brand Content
          </h1>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleAddBrand}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Brand Partner</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">
          <LiquidWaveSpinner size="md" words={['Loading brand partners...', 'Syncing database...']} />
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
      {!loading && brands.length === 0 && (
        <div className="text-center py-16 px-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 grid place-items-center mx-auto mb-4">
            <Building2 className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            No brand partners added yet
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            Add client brand logos to display your partners on the public landing page.
          </p>
          <button
            type="button"
            onClick={handleAddBrand}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Brand Partner</span>
          </button>
        </div>
      )}

      {/* Modern UI/UX Cards Grid with Outer Grey Container */}
      {!loading && brands.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {brands.map((brand, index) => {
            const isEditingThis = editingBrandId === brand.id

            return (
              /* Outer Grey Container (Consistently matches Projects & Blog) */
              <div
                key={brand.id}
                className="rounded-3xl p-3.5 bg-zinc-100/90 dark:bg-zinc-800/40 border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700/80 transition-all duration-200 flex flex-col"
              >
                {/* Inner White/Dark Card */}
                <div className="group relative flex flex-col justify-between rounded-2xl border border-zinc-200/80 dark:border-zinc-800/90 bg-white dark:bg-zinc-900 shadow-xs hover:shadow-md transition-all duration-200 p-4 space-y-4 flex-1">
                  
                  {/* Card Header Tag & Delete Action */}
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleDeleteBrand(brand.id, brand.name)}
                      title="Delete Partner"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* High Quality Logo Canvas (Checkerboard/Subtle Grid + Ambient Glow) */}
                  <div
                    onClick={() => handleLogoUpload(brand.id)}
                    className="group/canvas relative aspect-16/10 w-full overflow-hidden rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 flex items-center justify-center p-4 cursor-pointer hover:border-emerald-500 transition-all duration-300 shadow-inner"
                  >
                    {/* Subtle grid pattern background to enhance transparency perception */}
                    <div
                      className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07] pointer-events-none"
                      style={{
                        backgroundImage:
                          'radial-gradient(#000 1px, transparent 1px)',
                        backgroundSize: '12px 12px',
                      }}
                    />

                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="max-h-full max-w-full object-contain filter drop-shadow-xs transition-transform duration-300 group-hover/canvas:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-zinc-400 gap-2 text-center">
                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-zinc-700/50 border border-zinc-200/80 dark:border-zinc-700 grid place-items-center text-zinc-400 group-hover/canvas:text-emerald-500 group-hover/canvas:border-emerald-400 transition-colors">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                          Click to upload logo
                        </span>
                      </div>
                    )}

                    {/* Hover Overlay Button to Replace Logo */}
                    <div className="absolute inset-0 bg-zinc-950/50 backdrop-blur-2xs opacity-0 group-hover/canvas:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-zinc-900 shadow-lg hover:bg-emerald-500 hover:text-white transition-all">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{brand.logo ? 'Change Logo' : 'Upload Logo'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Brand Name Section (Inline Editable with Clean Typography) */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Brand Name
                    </span>

                    {isEditingThis ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          placeholder="Brand name..."
                          className="w-full px-3 py-1.5 text-xs font-semibold bg-zinc-50 dark:bg-zinc-800 border-2 border-emerald-500 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden shadow-xs"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveName(brand.id)
                            if (e.key === 'Escape') setEditingBrandId(null)
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveName(brand.id)}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 shadow-xs cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBrandId(null)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => handleStartEditName(brand)}
                        title="Click to edit partner name"
                        className="group/name flex items-center justify-between p-2 rounded-xl border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700/80 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-all"
                      >
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                          {brand.name || 'Unnamed Partner'}
                        </h3>
                        <Edit2 className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover/name:opacity-100 transition-opacity shrink-0 ml-1.5" />
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Quick Action Bar */}
                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-zinc-400">
                      {brand.logo ? '🟢 Logo Ready' : '⚪ No Logo'}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleLogoUpload(brand.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <Upload className="w-3 h-3" />
                      <span>{brand.logo ? 'Replace' : 'Upload'}</span>
                    </button>
                  </div>

                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
