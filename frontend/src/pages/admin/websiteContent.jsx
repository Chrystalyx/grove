import React, { useState } from 'react'
import {
  Globe,
  Save,
  CheckCircle2,
  Sparkles,
  Upload,
  Eye,
  FileText,
} from 'lucide-react'
import { useToast } from '@/context/toastContext'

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
        defaultValue: 'Next-Generation Engineering Workspace Studio',
      },
      {
        id: 'subtext',
        label: 'Sub-headline',
        type: 'textarea',
        defaultValue:
          'Collaborate in realtime 3D offices, automate sprints, and monitor cloud telemetry in one unified cockpit.',
      },
      {
        id: 'cta_primary',
        label: 'Primary CTA Button Text',
        type: 'text',
        defaultValue: 'Get Started Free',
      },
      {
        id: 'cta_url',
        label: 'Primary CTA URL',
        type: 'text',
        defaultValue: '/register',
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
        defaultValue: 'Pioneering Collaborative Developer Workspaces',
      },
      {
        id: 'about_story',
        label: 'Company Story & Mission',
        type: 'textarea',
        defaultValue:
          'Grove was founded with a singular mission: to make distributed engineering feel localized and hyper-productive.',
      },
      {
        id: 'stat_1',
        label: 'Years of Experience',
        type: 'text',
        defaultValue: '8+ Years',
      },
      {
        id: 'stat_2',
        label: 'Engineers Supported',
        type: 'text',
        defaultValue: '45,000+ Worldwide',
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
        defaultValue: 'Engineered for Flawless Performance & Security',
      },
      {
        id: 'excellence_desc',
        label: 'Pillars of Excellence',
        type: 'textarea',
        defaultValue:
          'Zero Latency Sync, SOC2 Type II Certified, and 99.99% Guaranteed Enterprise Uptime SLA.',
      },
      {
        id: 'certifications',
        label: 'Compliance Badges',
        type: 'text',
        defaultValue: 'SOC2 Type II, ISO 27001, 256-Bit TLS Encryption',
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
        defaultValue: 'Featured Enterprise Case Studies',
      },
      {
        id: 'featured_client',
        label: 'Featured Client Project',
        type: 'text',
        defaultValue: 'Nexus Cloud High-Throughput Gateway',
      },
      {
        id: 'project_result',
        label: 'Key Metric Outcome',
        type: 'text',
        defaultValue: '+42% Sprint Velocity, -68% Incident Resolution Time',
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
        defaultValue: 'Trusted by Leading Global Engineering Teams',
      },
      {
        id: 'partners_list',
        label: 'Partner Brand Names',
        type: 'text',
        defaultValue:
          'Nexus Cloud Corp, Fintech Global Asia, Aura Design Studios',
      },
      {
        id: 'testimonial_quote',
        label: 'Featured Testimonial Quote',
        type: 'textarea',
        defaultValue:
          'Grove replaced four separate tools for our teams, accelerating our delivery cycles by over 35%.',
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
        defaultValue: 'Frequently Asked Questions',
      },
      {
        id: 'q1',
        label: 'Question 1',
        type: 'text',
        defaultValue: 'How does Grove connect with our existing tools?',
      },
      {
        id: 'a1',
        label: 'Answer 1',
        type: 'textarea',
        defaultValue:
          'Grove integrates via GitHub, Slack, and webhook endpoints with 1-click authentication.',
      },
      {
        id: 'q2',
        label: 'Question 2',
        type: 'text',
        defaultValue: 'Can we deploy on our private cloud or Kubernetes?',
      },
      {
        id: 'a2',
        label: 'Answer 2',
        type: 'textarea',
        defaultValue:
          'Yes, Grove Enterprise supports self-hosted AWS, GCP, and on-premise clusters.',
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
      initial[f.id] = f.defaultValue
    })
    return initial
  })

  const [isSaved, setIsSaved] = useState(false)

  const handleFieldChange = (id, val) => {
    setFormData((prev) => ({ ...prev, [id]: val }))
    setIsSaved(false)
  }

  const handleSave = (e) => {
    e.preventDefault()
    setIsSaved(true)
    toast.success(
      'Konten Berhasil Disimpan',
      `Bagian "${config.title}" telah dipublikasikan dan live di website.`
    )
    setTimeout(() => setIsSaved(false), 3000)
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 dark:text-zinc-500 mb-1">
            <span className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
              Website Content
            </span>
            <span>&gt;</span>
            <span className="text-zinc-700 dark:text-zinc-300 font-semibold">
              {config.title}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
            <span>{config.title} Content</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              {config.badge}
            </span>
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {config.description}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Saved Live!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Card Container */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Section Editor & Fields
            </span>
          </div>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Published Live on Website
          </span>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSave} className="space-y-5">
          {config.fields.map((field) => (
            <div key={field.id} className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {field.label}
              </label>

              {field.type === 'textarea' ? (
                <textarea
                  rows={3}
                  value={formData[field.id] || ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden transition-all resize-none shadow-2xs"
                />
              ) : (
                <input
                  type="text"
                  value={formData[field.id] || ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden transition-all shadow-2xs"
                />
              )}
            </div>
          ))}

          {/* Media Asset Preview Zone */}
          <div className="pt-2">
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Section Media & Visual Banner
            </label>
            <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 text-center hover:border-blue-500/50 transition-colors cursor-pointer bg-zinc-50/50 dark:bg-zinc-900/50">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto mb-2">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Click to upload or drag & drop media asset
              </p>
              <p className="text-[11px] text-zinc-400 mt-1">
                Supports SVG, PNG, JPG or WebP (Max 10MB)
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
            <span className="text-xs text-zinc-400">
              Last synchronized: Just now
            </span>
            <button
              type="submit"
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
