import React, { useState, useEffect } from 'react'
import { Save, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { websiteContentService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

const LEGAL_CONFIG = {
  key: 'content-legal',
  title: 'Legal & PDP Compliance',
  badge: 'UU PDP No. 27/2022',
  description:
    'Manage corporate Data Protection Officer (DPO) contact, incident response escalation hotline, and legal notice disclosures.',
  fields: [
    {
      id: 'dpo_email',
      label: 'Data Protection Officer (DPO) Email',
      type: 'text',
      placeholder: 'e.g. dpo@grove.dev',
    },
    {
      id: 'incident_hotline',
      label: '72-Hour Security Incident Hotline',
      type: 'text',
      placeholder: 'e.g. +62-21-5099-GROVE',
    },
    {
      id: 'legal_entity',
      label: 'Registered Operating Entity',
      type: 'text',
      placeholder: 'e.g. PT Grove Studio Indonesia',
    },
    {
      id: 'pdp_notice',
      label: 'Affirmative Consent Notice Text',
      type: 'textarea',
      placeholder:
        'e.g. I agree that my credentials are processed for authentication & service notifications per Indonesian UU PDP No. 27/2022. Consent can be revoked anytime.',
    },
  ],
}

export default function ContentLegal() {
  const toast = useToast()
  const [formData, setFormData] = useState({
    dpo_email: '',
    incident_hotline: '',
    legal_entity: '',
    pdp_notice: '',
  })
  const [isSaved, setIsSaved] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch live Legal content
  const { data: apiData, loading, error, refetch } = useApi(
    () => websiteContentService.getContent({ section: LEGAL_CONFIG.key }),
    { deps: [] }
  )

  useEffect(() => {
    if (apiData) {
      const sections = apiData?.data?.sections || apiData?.sections || {}
      const legalFields = sections[LEGAL_CONFIG.key] || {}
      const next = {}
      LEGAL_CONFIG.fields.forEach((f) => {
        next[f.id] = legalFields[f.id]?.value !== undefined ? legalFields[f.id].value : ''
      })
      setFormData(next)
    }
  }, [apiData])

  const handleFieldChange = (id, val) => {
    setFormData((prev) => ({ ...prev, [id]: val }))
    setIsSaved(false)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const items = LEGAL_CONFIG.fields.map((f) => ({
        sectionKey: LEGAL_CONFIG.key,
        fieldKey: f.id,
        fieldLabel: f.label,
        fieldType: f.type,
        fieldValue: formData[f.id] || '',
      }))

      await websiteContentService.updateContent(items)
      setIsSaved(true)
      toast.success(
        'Legal Content Published',
        'Legal & PDP compliance information has been updated and persisted to the database.'
      )
      setTimeout(() => setIsSaved(false), 3000)
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update legal content')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              {LEGAL_CONFIG.badge}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {LEGAL_CONFIG.title} Content
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {LEGAL_CONFIG.description}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isSaved ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{isSubmitting ? 'Publishing...' : isSaved ? 'Published!' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <LiquidWaveSpinner size="md" words={['Loading Legal contents...', 'Syncing database...']} />
        </div>
      )}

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

      {/* Main Form */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-6 shadow-xs space-y-6">
        <form onSubmit={handleSave} className="space-y-5">
          {LEGAL_CONFIG.fields.map((field) => (
            <div key={field.id} className="space-y-1.5">
              <label
                htmlFor={field.id}
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider"
              >
                {field.label}
              </label>

              {field.type === 'textarea' ? (
                <textarea
                  id={field.id}
                  rows={4}
                  value={formData[field.id] || ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-500 text-zinc-900 dark:text-zinc-100 outline-hidden transition-all resize-y leading-relaxed"
                />
              ) : (
                <input
                  id={field.id}
                  type="text"
                  value={formData[field.id] || ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-500 text-zinc-900 dark:text-zinc-100 outline-hidden transition-all"
                />
              )}
            </div>
          ))}

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSubmitting ? 'Publishing...' : 'Save & Publish Section'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

