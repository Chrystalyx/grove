import React, { useState, useEffect } from 'react'
import {
  HelpCircle,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Loader2,
  AlertCircle,
  MoveUp,
  MoveDown,
  MessageSquare,
  Sparkles,
} from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { websiteContentService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

const SECTION_KEY = 'content-faq'
const FAQS_FIELD_KEY = 'faq_items'

// Base 6 FAQs from landingData
export const BASE_INITIAL_FAQS = [
  {
    id: 'faq-1',
    q: 'What services does Grove offer?',
    a: 'We cover the full digital product lifecycle: custom web development, existing website redesign & modernization, mobile app development (iOS & Android), UI/UX design, AI & automation, and ongoing maintenance. You can engage us for a single capability or a complete end-to-end build.',
  },
  {
    id: 'faq-2',
    q: 'How long does a typical project take?',
    a: 'Most MVPs ship in 8-12 weeks. Larger platforms are delivered in phases so you start getting value early. After discovery we give you a clear timeline with milestones and weekly demos.',
  },
  {
    id: 'faq-3',
    q: 'How much does a project cost?',
    a: 'Pricing depends on scope, team size and timeline. We offer fixed-scope packages for well-defined work and monthly squads for ongoing product development. Share your goals and we will send a transparent estimate within 48 hours.',
  },
  {
    id: 'faq-4',
    q: 'Do you work with startups or only enterprises?',
    a: 'Both. We have helped seed-stage startups launch their first product and supported enterprises modernizing legacy systems. Our process scales to the size of your team and ambition.',
  },
  {
    id: 'faq-5',
    q: 'What happens after the product launches?',
    a: 'Launch is the starting line. We offer maintenance, monitoring, performance tuning and feature roadmaps under flexible support plans, with a 24/7 on-call option for critical systems.',
  },
  {
    id: 'faq-6',
    q: 'How do you keep our data and code secure?',
    a: 'All work happens in access-controlled repositories with enforced code review, automated dependency and secret scanning, and encrypted environments. We sign NDAs as standard and can align with ISO 27001 and SOC 2 requirements.',
  },
]

export default function FaqContent() {
  const toast = useToast()

  const [faqs, setFaqs] = useState([])
  const [editingFaqId, setEditingFaqId] = useState(null)
  const [draftQ, setDraftQ] = useState('')
  const [draftA, setDraftA] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editLang, setEditLang] = useState('id') // 'id' | 'en' (auto-syncs opposite language on Save)

  // Fetch live FAQ data from CMS database
  const { data: apiData, loading, error, refetch } = useApi(
    () => websiteContentService.getContent({ section: SECTION_KEY }),
    { deps: [] }
  )

  useEffect(() => {
    if (apiData) {
      const sections = apiData?.data?.sections || apiData?.sections || {}
      const faqSection = sections[SECTION_KEY] || {}
      const rawVal = faqSection[FAQS_FIELD_KEY]?.value

      if (rawVal) {
        try {
          const parsed = JSON.parse(rawVal)
          if (Array.isArray(parsed) && parsed.length > 0) {
            setFaqs(parsed)
            return
          }
        } catch {
          // fallback if error parsing
        }
      }
      // If database doesn't have custom FAQ yet, initialize with base 6 FAQs!
      setFaqs(BASE_INITIAL_FAQS)
    }
  }, [apiData])

  // Save changes to CMS database
  const persistFaqs = async (updatedList) => {
    setIsSubmitting(true)
    try {
      const items = [
        {
          sectionKey: SECTION_KEY,
          fieldKey: FAQS_FIELD_KEY,
          fieldLabel: 'Frequently Asked Questions List',
          fieldType: 'image_url', // using LONGTEXT for JSON payload
          fieldValue: JSON.stringify(updatedList),
          editLang,
        },
      ]

      await websiteContentService.updateContent(items)
      toast.success('Saved', 'FAQ list updated & auto-translated.')
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update FAQ list')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Add new FAQ item
  const handleAddFaq = () => {
    const newItem = {
      id: `faq-${Date.now()}`,
      q: `New Question #${faqs.length + 1}`,
      a: 'Add detailed and comprehensive answer here...',
    }
    const updated = [...faqs, newItem]
    setFaqs(updated)
    setEditingFaqId(newItem.id)
    setDraftQ(newItem.q)
    setDraftA(newItem.a)
    persistFaqs(updated)
  }

  // Delete FAQ item
  const handleDeleteFaq = (id, question) => {
    if (!window.confirm(`Delete question "${question || 'this item'}"?`)) return
    const updated = faqs.filter((f) => f.id !== id)
    setFaqs(updated)
    if (editingFaqId === id) setEditingFaqId(null)
    persistFaqs(updated)
  }

  // Start editing FAQ item
  const handleStartEdit = (item) => {
    const localized = item.translations?.[editLang]
    setEditingFaqId(item.id)
    setDraftQ(localized?.q || item.q)
    setDraftA(localized?.a || item.a)
  }

  // Save inline edit
  const handleSaveEdit = (id) => {
    if (!draftQ.trim()) {
      toast.error?.('Question cannot be empty')
      return
    }
    if (!draftA.trim()) {
      toast.error?.('Answer cannot be empty')
      return
    }

    const updated = faqs.map((f) => {
      if (f.id !== id) return f
      const nextQ = draftQ.trim()
      const nextA = draftA.trim()
      return {
        ...f,
        q: nextQ,
        a: nextA,
        translations: {
          ...(f.translations || {}),
          [editLang]: { q: nextQ, a: nextA },
        },
      }
    })
    setFaqs(updated)
    setEditingFaqId(null)
    persistFaqs(updated)
  }

  // Move FAQ order
  const handleMove = (index, direction) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= faqs.length) return
    const updated = [...faqs]
    const temp = updated[index]
    updated[index] = updated[targetIndex]
    updated[targetIndex] = temp
    setFaqs(updated)
    persistFaqs(updated)
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20 animate-in fade-in duration-200">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Frequently Asked Questions (FAQ)
          </h1>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Bilingual Language Switcher (Auto-Sync ID <-> EN on Save) */}
          <div
            className="inline-flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
            title="Edit ID otomatis menyinkronkan EN, begitu juga sebaliknya"
          >
            {['id', 'en'].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setEditLang(lang)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                  editLang === lang
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddFaq}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Question</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">
          <LiquidWaveSpinner size="md" words={['Loading FAQ contents...', 'Syncing database...']} />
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
      {!loading && faqs.length === 0 && (
        <div className="text-center py-16 px-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 grid place-items-center mx-auto mb-4">
            <HelpCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            No FAQ questions added yet
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            Create frequently asked questions to help onboard and guide prospective clients.
          </p>
          <button
            type="button"
            onClick={handleAddFaq}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add First FAQ Item</span>
          </button>
        </div>
      )}

      {/* FAQ Cards Stack */}
      {!loading && faqs.length > 0 && (
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isEditing = editingFaqId === faq.id
            const localized = faq.translations?.[editLang]
            const displayQ = localized?.q || faq.q
            const displayA = localized?.a || faq.a

            return (
              /* Outer Grey Container Box (Mirrors ClientBrand & Project Cards) */
              <div
                key={faq.id}
                className="rounded-3xl p-3.5 bg-zinc-100/90 dark:bg-zinc-800/40 border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700/80 transition-all duration-200"
              >
                {/* Inner Card */}
                <div className="group relative rounded-2xl border border-zinc-200/80 dark:border-zinc-800/90 bg-white dark:bg-zinc-900 shadow-xs hover:shadow-md transition-all duration-200 p-5 sm:p-6 space-y-4">
                  
                  {/* Top Bar: Sequence Number, Move Up/Down & Delete */}
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800/80">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                        Q#{String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs text-zinc-400">FAQ Item</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMove(index, -1)}
                        disabled={index === 0}
                        title="Move Up"
                        className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
                      >
                        <MoveUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(index, 1)}
                        disabled={index === faqs.length - 1}
                        title="Move Down"
                        className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
                      >
                        <MoveDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(faq.id, faq.q)}
                        title="Delete FAQ"
                        className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer ml-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Editable / Display Question & Answer */}
                  {isEditing ? (
                    <div className="space-y-4 animate-in fade-in duration-150">
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                          Question ({editLang.toUpperCase()} · Auto-Sync)
                        </label>
                        <input
                          type="text"
                          value={draftQ}
                          onChange={(e) => setDraftQ(e.target.value)}
                          placeholder="Enter question text..."
                          className="w-full px-3.5 py-2 text-sm font-semibold bg-zinc-50 dark:bg-zinc-800 border-2 border-emerald-500 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                          autoFocus
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                          Answer Content ({editLang.toUpperCase()} · Auto-Sync)
                        </label>
                        <textarea
                          rows={3}
                          value={draftA}
                          onChange={(e) => setDraftA(e.target.value)}
                          placeholder="Enter answer explanation..."
                          className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border-2 border-emerald-500 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden resize-y leading-relaxed"
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(faq.id)}
                          disabled={isSubmitting}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-lg shadow-xs cursor-pointer"
                        >
                          {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                          <span>Save Changes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingFaqId(null)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => handleStartEdit(faq)}
                      title="Click anywhere to edit this FAQ item"
                      className="cursor-pointer space-y-2.5 rounded-xl p-2 -m-2 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                          {displayQ}
                        </h3>
                        <Edit2 className="w-4 h-4 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />
                      </div>

                      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {displayA}
                      </p>
                    </div>
                  )}

                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

