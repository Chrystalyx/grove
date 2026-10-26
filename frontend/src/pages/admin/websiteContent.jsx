import React, { useState, useEffect } from 'react'
import {
  Globe,
  Save,
  CheckCircle2,
  Sparkles,
  Upload,
  Eye,
  FileText,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { websiteContentService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

const CONTENT_CONFIG = {
  'content-hero': {
    title: 'Hero Banner',
    badge: 'Landing Page Header',
    description:
      'Manage main headline, subtext, call-to-action buttons, and hero media assets.',
    fields: [
      {
        id: 'headline',
        label: 'Main Headline',
        type: 'text',
        placeholder: 'e.g. Next-Generation Engineering Workspace Studio',
        defaultValue: '',
      },
      {
        id: 'subtext',
        label: 'Sub-headline',
        type: 'textarea',
        placeholder: 'e.g. Collaborate in realtime, automate sprints, and monitor cloud telemetry.',
        defaultValue: '',
      },
      {
        id: 'cta_primary',
        label: 'Primary CTA Button Text',
        type: 'text',
        placeholder: 'e.g. Get Started Free',
        defaultValue: '',
      },
      {
        id: 'cta_url',
        label: 'Primary CTA URL',
        type: 'text',
        placeholder: 'e.g. /register',
        defaultValue: '',
      },
    ],
  },
  'content-about': {
    title: 'About Us',
    badge: 'Company Profile & Story',
    description:
      'Manage company mission, story, leadership statement, and key stats.',
    fields: [
      {
        id: 'about_title',
        label: 'Section Heading',
        type: 'text',
        placeholder: 'e.g. Pioneering Collaborative Developer Workspaces',
        defaultValue: '',
      },
      {
        id: 'about_story',
        label: 'Company Story & Mission',
        type: 'textarea',
        placeholder: 'e.g. Grove was founded with a singular mission...',
        defaultValue: '',
      },
      {
        id: 'stat_1',
        label: 'Years of Experience',
        type: 'text',
        placeholder: 'e.g. 8+ Years',
        defaultValue: '',
      },
      {
        id: 'stat_2',
        label: 'Engineers Supported',
        type: 'text',
        placeholder: 'e.g. 45,000+ Worldwide',
        defaultValue: '',
      },
    ],
  },
  'content-excellence': {
    title: 'Excellence',
    badge: 'Quality & Benchmarks',
    description:
      'Manage excellence standards, performance guarantees, and certifications.',
    fields: [
      {
        id: 'excellence_title',
        label: 'Section Heading',
        type: 'text',
        placeholder: 'e.g. Engineered for Flawless Performance & Security',
        defaultValue: '',
      },
      {
        id: 'excellence_desc',
        label: 'Pillars of Excellence',
        type: 'textarea',
        placeholder: 'e.g. Zero Latency Sync, SOC2 Type II Certified, and 99.99% Uptime.',
        defaultValue: '',
      },
      {
        id: 'certifications',
        label: 'Compliance Badges',
        type: 'text',
        placeholder: 'e.g. SOC2 Type II, ISO 27001, TLS Encryption',
        defaultValue: '',
      },
    ],
  },
  'content-project': {
    title: 'Project',
    badge: 'Case Studies & Portfolio',
    description:
      'Showcase highlighted projects, client deliverables, and case study outcomes.',
    fields: [
      {
        id: 'project_heading',
        label: 'Portfolio Header',
        type: 'text',
        placeholder: 'e.g. Featured Enterprise Case Studies',
        defaultValue: '',
      },
      {
        id: 'featured_client',
        label: 'Featured Client Project',
        type: 'text',
        placeholder: 'e.g. Nexus Cloud High-Throughput Gateway',
        defaultValue: '',
      },
      {
        id: 'project_result',
        label: 'Key Metric Outcome',
        type: 'text',
        placeholder: 'e.g. +42% Sprint Velocity',
        defaultValue: '',
      },
    ],
  },
  'content-client-brand': {
    title: 'Client & Brand',
    badge: 'Partners & Brand Logos',
    description:
      'Manage partner brand logos, enterprise customer testimonials, and trust badges.',
    fields: [
      {
        id: 'brand_heading',
        label: 'Section Heading',
        type: 'text',
        placeholder: 'e.g. Trusted by Leading Global Engineering Teams',
        defaultValue: '',
      },
      {
        id: 'partners_list',
        label: 'Partner Brand Names',
        type: 'text',
        placeholder: 'e.g. Nexus Cloud Corp, Fintech Global Asia',
        defaultValue: '',
      },
      {
        id: 'testimonial_quote',
        label: 'Featured Testimonial Quote',
        type: 'textarea',
        placeholder: 'e.g. Grove replaced four separate tools for our teams...',
        defaultValue: '',
      },
    ],
  },
  'content-faq': {
    title: 'FAQ',
    badge: 'Frequently Asked Questions',
    description:
      'Manage public Q&A items, customer guidance, and onboarding answers.',
    fields: [
      {
        id: 'faq_heading',
        label: 'Section Heading',
        type: 'text',
        placeholder: 'e.g. Frequently Asked Questions',
        defaultValue: '',
      },
      {
        id: 'q1',
        label: 'Question 1',
        type: 'text',
        placeholder: 'Enter question 1...',
        defaultValue: '',
      },
      {
        id: 'a1',
        label: 'Answer 1',
        type: 'textarea',
        placeholder: 'Enter answer 1...',
        defaultValue: '',
      },
      {
        id: 'q2',
        label: 'Question 2',
        type: 'text',
        placeholder: 'Enter question 2...',
        defaultValue: '',
      },
      {
        id: 'a2',
        label: 'Answer 2',
        type: 'textarea',
        placeholder: 'Enter answer 2...',
        defaultValue: '',
      },
    ],
  },
  'content-legal': {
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
        defaultValue: '',
      },
      {
        id: 'incident_hotline',
        label: '72-Hour Security Incident Hotline',
        type: 'text',
        placeholder: 'e.g. +62-21-5099-GROVE',
        defaultValue: '',
      },
      {
        id: 'legal_entity',
        label: 'Registered Operating Entity',
        type: 'text',
        placeholder: 'e.g. PT Grove Studio Indonesia',
        defaultValue: '',
      },
      {
        id: 'pdp_notice',
        label: 'Affirmative Consent Notice Text',
        type: 'textarea',
        placeholder: 'e.g. I agree that my credentials are processed for authentication & service notifications per Indonesian UU PDP No. 27/2022. Consent can be revoked anytime.',
        defaultValue: '',
      },
    ],
  },
}

export default function WebsiteContentPage({ contentKey = 'content-hero' }) {
  const toast = useToast()
  const config = CONTENT_CONFIG[contentKey] || CONTENT_CONFIG['content-hero']

  const [formData, setFormData] = useState(() => {
    const initial = {}
    config.fields.forEach((f) => {
      initial[f.id] = ''
    })
    return initial
  })

  const [isSaved, setIsSaved] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch live CMS content from database
  const { data: apiData, loading, error, refetch } = useApi(
    () => websiteContentService.getContent({ section: contentKey }),
    { deps: [contentKey] }
  )

  useEffect(() => {
    const next = {}
    config.fields.forEach((f) => {
      next[f.id] = ''
    })

    if (apiData) {
      const sections = apiData?.data?.sections || apiData?.sections || {}
      const sectionFields = sections[contentKey] || {}

      config.fields.forEach((f) => {
        if (sectionFields[f.id]?.value !== undefined) {
          next[f.id] = sectionFields[f.id].value
        }
      })
    }
    setFormData(next)
  }, [apiData, contentKey])

  const handleFieldChange = (id, val) => {
    setFormData((prev) => ({ ...prev, [id]: val }))
    setIsSaved(false)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const items = config.fields.map((f) => ({
        sectionKey: contentKey,
        fieldKey: f.id,
        fieldLabel: f.label,
        fieldType: f.type,
        fieldValue: formData[f.id] || '',
      }))

      await websiteContentService.updateContent(items)
      setIsSaved(true)
      toast.success(
        'Content Published',
        `The "${config.title}" section has been updated and persisted to the database.`
      )
      setTimeout(() => setIsSaved(false), 3000)
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update website content')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              {config.badge}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {config.title} Content
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {config.description}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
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
          <LiquidWaveSpinner size="md" words={["Loading CMS contents...", "Syncing database..."]} />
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

      {/* Main Form Fields Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-6 shadow-xs space-y-6">
        <form onSubmit={handleSave} className="space-y-5">
          {config.fields.map((field) => (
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
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden transition-all resize-y leading-relaxed"
                />
              ) : (
                <input
                  id={field.id}
                  type="text"
                  value={formData[field.id] || ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden transition-all"
                />
              )}
            </div>
          ))}

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isSubmitting ? 'Publishing...' : 'Save & Publish Section'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
