import React, { useState, useEffect } from 'react'
import {
  MessageSquareQuote,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Loader2,
  AlertCircle,
  MoveUp,
  MoveDown,
} from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { websiteContentService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'
import { testimonials as DEFAULT_TESTIMONIALS } from '@/components/user/landingData'

const SECTION_KEY = 'content-testimonials'
const ITEMS_FIELD_KEY = 'testimonial_items'

function normalizeInitialList() {
  return DEFAULT_TESTIMONIALS.map((item, idx) => ({
    id: item.id || `testimonial-${idx + 1}`,
    name: item.name || '',
    role: item.role || '',
    quote: item.quote || '',
    quoteId: item.quoteId || item.quote || '',
  }))
}

export default function TestimonialsContent() {
  const toast = useToast()

  const [items, setItems] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState({
    name: '',
    role: '',
    quote: '',
    quoteId: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: apiData, loading, error, refetch } = useApi(
    () => websiteContentService.getContent({ section: SECTION_KEY }),
    { deps: [] },
  )

  useEffect(() => {
    if (!apiData) return
    const sections = apiData?.data?.sections || apiData?.sections || {}
    const sectionData = sections[SECTION_KEY] || {}
    const rawVal = sectionData[ITEMS_FIELD_KEY]?.value

    if (rawVal) {
      try {
        const parsed = JSON.parse(rawVal)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(
            parsed.map((item, idx) => ({
              id: item.id || `testimonial-${idx + 1}`,
              name: item.name || '',
              role: item.role || '',
              quote: item.quote || '',
              quoteId: item.quoteId || item.quote || '',
            })),
          )
          return
        }
      } catch {
        // fallback to defaults
      }
    }
    setItems(normalizeInitialList())
  }, [apiData])

  const persistTestimonials = async (updatedList) => {
    setIsSubmitting(true)
    try {
      await websiteContentService.updateContent([
        {
          sectionKey: SECTION_KEY,
          fieldKey: ITEMS_FIELD_KEY,
          fieldLabel: 'Home Testimonials Carousel Items',
          fieldType: 'image_url', // LONGTEXT column for JSON array
          fieldValue: JSON.stringify(updatedList),
        },
      ])
      toast.success('Saved', 'Testimonials updated and synced with Home page.')
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update testimonials')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAdd = () => {
    const newItem = {
      id: `testimonial-${Date.now()}`,
      name: `Client Name #${items.length + 1}`,
      role: 'Role, Company',
      quote: 'Write the English testimonial quote here.',
      quoteId: 'Tulis kutipan testimoni Bahasa Indonesia di sini.',
    }
    const updated = [...items, newItem]
    setItems(updated)
    setEditingId(newItem.id)
    setDraft({
      name: newItem.name,
      role: newItem.role,
      quote: newItem.quote,
      quoteId: newItem.quoteId,
    })
    persistTestimonials(updated)
  }

  const handleStartEdit = (item) => {
    setEditingId(item.id)
    setDraft({
      name: item.name || '',
      role: item.role || '',
      quote: item.quote || '',
      quoteId: item.quoteId || '',
    })
  }

  const handleSaveEdit = () => {
    if (!draft.name.trim() || !draft.quote.trim()) {
      toast.error?.('Client name and English quote are required.')
      return
    }
    const updated = items.map((item) =>
      item.id === editingId
        ? {
            ...item,
            name: draft.name.trim(),
            role: draft.role.trim(),
            quote: draft.quote.trim(),
            quoteId: (draft.quoteId || draft.quote).trim(),
          }
        : item,
    )
    setItems(updated)
    setEditingId(null)
    persistTestimonials(updated)
  }

  const handleDelete = (id, name) => {
    if (!window.confirm(`Delete testimonial from "${name || 'this client'}"?`)) return
    const updated = items.filter((item) => item.id !== id)
    setItems(updated)
    if (editingId === id) setEditingId(null)
    persistTestimonials(updated)
  }

  const handleMove = (index, direction) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= items.length) return
    const updated = [...items]
    const [moved] = updated.splice(index, 1)
    updated.splice(targetIndex, 0, moved)
    setItems(updated)
    persistTestimonials(updated)
  }

  if (loading && items.length === 0) {
    return (
      <div className="flex min-h-[360px] items-center justify-center">
        <LiquidWaveSpinner size="md" words={['Loading Testimonials...']} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <MessageSquareQuote className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Testimonials
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Kelola daftar kutipan testimoni dwibahasa (EN &amp; ID) yang tampil pada carousel gelombang di halaman Home.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-lime-400 dark:text-zinc-950 dark:hover:bg-lime-300"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          <span>Add Testimonial</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Testimonials List */}
      <div className="space-y-4">
        {items.map((item, idx) => {
          const isEditing = editingId === item.id

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
            >
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                        Client / Author Name
                      </label>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        placeholder="e.g. Amanda Rhodes"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                        Role &amp; Company
                      </label>
                      <input
                        type="text"
                        value={draft.role}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, role: e.target.value }))
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        placeholder="e.g. VP of Product, Finora"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                        Quote (English)
                      </label>
                      <textarea
                        rows={3}
                        value={draft.quote}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, quote: e.target.value }))
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        placeholder="Write English testimonial quote..."
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                        Kutipan (Bahasa Indonesia)
                      </label>
                      <textarea
                        rows={3}
                        value={draft.quoteId}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, quoteId: e.target.value }))
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        placeholder="Tulis kutipan testimoni Bahasa Indonesia..."
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      <X className="size-3.5" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveEdit}
                      disabled={isSubmitting}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="size-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="text-xs font-bold text-zinc-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                        {item.name}
                      </h3>
                      {item.role && (
                        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          · {item.role}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 pt-1 lg:grid-cols-2">
                      <div className="rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-950/70">
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          English
                        </p>
                        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                          “{item.quote}”
                        </p>
                      </div>
                      <div className="rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-950/70">
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          Bahasa Indonesia
                        </p>
                        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                          “{item.quoteId || item.quote}”
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0 || isSubmitting}
                      aria-label="Move up"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition hover:bg-zinc-100 disabled:opacity-30 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    >
                      <MoveUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === items.length - 1 || isSubmitting}
                      aria-label="Move down"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition hover:bg-zinc-100 disabled:opacity-30 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    >
                      <MoveDown className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      aria-label="Edit testimonial"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      <Edit2 className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.name)}
                      disabled={isSubmitting}
                      aria-label="Delete testimonial"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-50 disabled:opacity-40 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Belum ada testimoni. Klik <strong>Add Testimonial</strong> untuk menambahkan.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
