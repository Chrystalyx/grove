import React, { useState, useEffect, useMemo } from 'react'
import {
  ShieldCheck,
  FileText,
  Search,
  Printer,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Lock,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Sun,
  Moon,
  Copy,
  Check,
  Building2,
  Mail,
  HelpCircle,
} from 'lucide-react'
import logoGrove from '@/assets/Logo_Grove.png'
import { usePageSeo } from '@/lib/seo'
import { PRIVACY_POLICY, TERMS_AND_CONDITIONS } from './legalContent'

export default function LegalViewer({
  initialTab = 'privacy', // 'privacy' | 'terms'
  isEmbedded = false, // if embedded within Admin layout
  onBack = () => {},
}) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSectionId, setActiveSectionId] = useState('')
  const [copiedSection, setCopiedSection] = useState(null)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window === 'undefined') return true
    return (
      localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)
    )
  })

  useEffect(() => {
    setActiveTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  const toggleTheme = () => {
    const nextDark = !isDarkMode
    setIsDarkMode(nextDark)
    if (nextDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  const documentData = activeTab === 'privacy' ? PRIVACY_POLICY : TERMS_AND_CONDITIONS

  usePageSeo({
    titleId:
      activeTab === 'privacy'
        ? 'Kebijakan Privasi & Perlindungan Data | Grove'
        : 'Syarat & Ketentuan Layanan | Grove',
    titleEn:
      activeTab === 'privacy'
        ? 'Privacy Policy & Data Protection | Grove'
        : 'Terms of Service | Grove',
    descriptionId: documentData.subtitle,
    descriptionEn: documentData.subtitle,
    path: activeTab === 'privacy' ? '/privacy' : '/terms',
    noindex: isEmbedded,
  })

  // Filter sections based on search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return documentData.sections
    const q = searchQuery.toLowerCase()
    return documentData.sections.filter((sec) => {
      const titleMatch = sec.title.toLowerCase().includes(q)
      const summaryMatch = sec.summary?.toLowerCase().includes(q)
      const contentMatch = sec.content?.some((p) => p.toLowerCase().includes(q))
      const subMatch = sec.subsections?.some(
        (sub) =>
          sub.subtitle.toLowerCase().includes(q) ||
          sub.details.toLowerCase().includes(q)
      )
      return titleMatch || summaryMatch || contentMatch || subMatch
    })
  }, [documentData, searchQuery])

  const handleCopyLink = (sectionId) => {
    const url = `${window.location.origin}${window.location.pathname}#${activeTab}-${sectionId}`
    navigator.clipboard?.writeText(url)
    setCopiedSection(sectionId)
    setTimeout(() => setCopiedSection(null), 2000)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div
      className={`min-h-screen w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-200 ${
        isEmbedded ? 'p-0 font-sans' : 'user-layout font-user-body p-4 sm:p-6 lg:p-10'
      }`}
    >
      {/* Top Header & Navigation Bar */}
      <header className="max-w-6xl mx-auto mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          {!isEmbedded && (
            <button
              type="button"
              onClick={onBack}
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80 transition-all shadow-2xs cursor-pointer group"
              title="Return to Grove"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            </button>
          )}

          <div className="flex items-center gap-3">
            <img
              src={logoGrove}
              alt="Grove Studio"
              className="w-9 h-9 rounded-xl object-contain shadow-xs bg-white dark:bg-zinc-900 p-1 border border-zinc-200/80 dark:border-zinc-800"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                  Grove Legal Center
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-md border border-emerald-500/20">
                  v{documentData.version}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Statutory Compliance & Enterprise Operational Protocols
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:self-center">
          {/* Tab Switcher Pills */}
          <div className="flex items-center p-1 rounded-2xl bg-zinc-200/60 dark:bg-zinc-800/80 border border-zinc-300/50 dark:border-zinc-700/50 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setActiveTab('privacy')
                setSearchQuery('')
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'privacy'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Privacy Policy</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('terms')
                setSearchQuery('')
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'terms'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-500" />
              <span>Terms of Service</span>
            </button>
          </div>

          {/* Print Button */}
          <button
            type="button"
            onClick={handlePrint}
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80 transition-all shadow-2xs cursor-pointer"
            title="Print or Save as PDF"
            aria-label="Print Document"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Theme Toggle */}
          {!isEmbedded && (
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all shadow-2xs cursor-pointer"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-zinc-600" />
              )}
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto space-y-8">
        {/* Banner: Statutory Mandate Citation */}
        <section className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-br from-emerald-950/40 via-zinc-900 to-zinc-950 border border-emerald-500/30 text-white shadow-xl shadow-emerald-950/20">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  Statutory Indonesian Mandate
                </span>
                <span className="text-xs text-zinc-400">
                  Effective Oct 17, 2024 • UU No. 27/2022
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {documentData.title}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
                {documentData.subtitle}
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-xs space-y-1">
                <p className="text-zinc-400 font-medium">Regulatory Framework</p>
                <p className="font-semibold text-emerald-300">
                  UU PDP & UU ITE Compliant
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-xs space-y-1">
                <p className="text-zinc-400 font-medium">Last Audit Date</p>
                <p className="font-semibold text-zinc-200">
                  {documentData.lastUpdated}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6 Key Pillars Highlight Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(activeTab === 'privacy'
            ? PRIVACY_POLICY.complianceHighlights
            : TERMS_AND_CONDITIONS.keyGuarantees
          ).map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition-all space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-500/20">
                  {item.badge}
                </span>
                {item.article && (
                  <span className="text-[11px] font-semibold text-zinc-400">
                    {item.article}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {item.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </section>

        {/* Search Bar & Document Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Quick Table of Contents (Sticky on Desktop) */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6">
            <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-4">
              {/* Search Inside Document */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search articles, clauses, keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-hidden transition-all"
                />
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">
                  Table of Contents ({documentData.sections.length} Articles)
                </p>
                <nav className="space-y-1 max-h-[460px] overflow-y-auto pr-1">
                  {documentData.sections.map((sec) => {
                    const isSelected = activeSectionId === sec.id
                    return (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        onClick={() => setActiveSectionId(sec.id)}
                        className={`group flex items-start gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-all ${
                          isSelected
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60'
                        }`}
                      >
                        <span className="w-5 h-5 shrink-0 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold flex items-center justify-center text-zinc-500 dark:text-zinc-400 group-hover:bg-emerald-500/20 group-hover:text-emerald-600">
                          {sec.number}
                        </span>
                        <span className="truncate">{sec.title}</span>
                      </a>
                    )
                  })}
                </nav>
              </div>

              {/* DPO / Legal Desk Quick Card */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  <Mail className="w-3.5 h-3.5 text-emerald-500" />
                  <span>DPO Compliance Inquiries</span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Contact our designated Data Protection Officer for data rights,
                  rectification, or security reports.
                </p>
                <a
                  href="mailto:dpo@grovelabs.id"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <span>dpo@grovelabs.id</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </aside>

          {/* Right Column: Full Legal Text Sections */}
          <div className="lg:col-span-8 space-y-6">
            {/* Overview / Preamble Card */}
            <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                <Scale className="w-4 h-4 text-emerald-500" />
                <span>Preamble & Statutory Scope</span>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {documentData.overview}
              </p>
            </div>

            {/* Articles List */}
            {filteredSections.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
                <Search className="w-8 h-8 mx-auto text-zinc-400" />
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  No matching clauses found
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Try adjusting your search query or clear the filter to read all articles.
                </p>
              </div>
            ) : (
              filteredSections.map((sec) => (
                <article
                  key={sec.id}
                  id={sec.id}
                  className="scroll-mt-6 p-6 sm:p-7 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                >
                  {/* Article Header */}
                  <div className="flex items-start justify-between gap-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                          Article {sec.number}
                        </span>
                        <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                          {sec.title}
                        </h4>
                      </div>
                      {sec.summary && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {sec.summary}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyLink(sec.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      title="Copy link to clause"
                    >
                      {copiedSection === sec.id ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Paragraphs */}
                  {sec.content && (
                    <div className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {sec.content.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>
                  )}

                  {/* Subsections if present */}
                  {sec.subsections && (
                    <div className="space-y-3 pt-2">
                      {sec.subsections.map((sub, sIdx) => (
                        <div
                          key={sIdx}
                          className="p-3.5 rounded-2xl bg-zinc-50/80 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 space-y-1"
                        >
                          <h5 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            {sub.subtitle}
                          </h5>
                          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                            {sub.details}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))
            )}

            {/* Document Footer Endorsement */}
            <div className="p-6 rounded-3xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800/80 text-xs text-zinc-500 dark:text-zinc-400 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-zinc-400" />
                <span>
                  Official Legal Publication of PT Grove Studio Indonesia
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span>Governed under Indonesian Jurisdiction</span>
                <span>•</span>
                <span>Active Protection</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
