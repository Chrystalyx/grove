import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Clock,
  CheckCircle2,
  RefreshCw,
  ArrowUpRight,
  Layers,
  AlertCircle,
  Tag,
  MessageSquareText,
  Plus,
  Check,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ScrollTrigger } from '@/components/user/animations'
import { Container, SectionHeading } from '@/components/user/shared'
import PromptBox from '@/components/ui/promptBox'
import { catalogueService } from '@/services/index'
import { executeRecaptchaAction, preloadRecaptchaScript } from '@/helpers'
import { useStudioProfile } from '@/context/studioProfileContext'

const FALLBACK_WHATSAPP_NUMBER = (
  import.meta.env.VITE_WHATSAPP_NUMBER || '6285865840194'
).replace(/[^\d]/g, '')

function formatEstimateMoney(amount, currency = 'IDR') {
  const num = Number(amount) || 0
  if (String(currency).toUpperCase() === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(num)
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num)
}

function buildEstimateWhatsAppUrl(result, language = 'id', whatsappNumber = FALLBACK_WHATSAPP_NUMBER) {
  const isId = String(language).toLowerCase().startsWith('id')
  const items = Array.isArray(result?.items) ? result.items : []

  const itemLines = items.flatMap((item, idx) => {
    const header = `${idx + 1}. ${item.module || item.feature}${item.priceFormatted ? ` - ${item.priceFormatted}` : ''}${item.duration ? ` (${item.duration})` : ''}`
    const features = Array.isArray(item.features)
      ? item.features.map((f) => `   - ${String(f).trim()}`)
      : []
    return [header, ...features]
  })

  const aiNotes = result?.aiNotes
  const aiNoteLines = []
  if (aiNotes?.rationale) {
    aiNoteLines.push(
      '',
      isId ? '*Catatan Analisis Scope:*' : '*Scope Analysis Notes:*',
      aiNotes.rationale,
    )
  }
  if (Array.isArray(aiNotes?.followUpQuestions) && aiNotes.followUpQuestions.length > 0) {
    aiNoteLines.push(
      '',
      isId ? '*Pertanyaan Klarifikasi:*' : '*Clarifying Questions:*',
      ...aiNotes.followUpQuestions.map((q) => `- ${q}`),
    )
  }

  const monthlyLine =
    result?.monthlyOptionalTotal > 0
      ? [
          isId
            ? `Add-on Bulanan (Opsional): ${formatEstimateMoney(result.monthlyOptionalTotal, result.currency)}/bulan`
            : `Optional Monthly Add-ons: ${formatEstimateMoney(result.monthlyOptionalTotal, result.currency)}/month`,
        ]
      : []

  const lines = isId
    ? [
        'Halo tim Grove, saya tertarik untuk mendiskusikan estimasi proyek berikut:',
        '',
        '*Brief Proyek:*',
        result?.brief || '-',
        '',
        '*Paket yang Sesuai:*',
        `${result?.matchedPackage?.name || '-'}${result?.matchedPackage?.category ? ` (${result.matchedPackage.category})` : ''}`,
        `Estimasi Waktu: ${result?.estimatedTimeline || '-'}`,
        '',
        '*Rincian Paket & Add-on:*',
        ...(itemLines.length > 0 ? itemLines : ['-']),
        ...aiNoteLines,
        '',
        '*Ringkasan Biaya:*',
        `Total Estimasi: ${result?.totalCost || '-'}`,
        `- Tahap 1 (DP ${result?.dpPercent || 50}%): ${result?.dpCost || '-'}`,
        `- Tahap 2 (Pelunasan ${result?.finalPercent || 50}%): ${result?.finalCost || '-'}`,
        ...monthlyLine,
        ...(result?.renewalNote ? [`Perpanjangan Tahun ke-2+: ${result.renewalNote}`] : []),
        '',
        'Mohon info jadwal diskusi & langkah selanjutnya. Terima kasih!',
      ]
    : [
        'Hello Grove team, I would like to discuss the following project estimate:',
        '',
        '*Project Brief:*',
        result?.brief || '-',
        '',
        '*Matched Package:*',
        `${result?.matchedPackage?.name || '-'}${result?.matchedPackage?.category ? ` (${result.matchedPackage.category})` : ''}`,
        `Estimated Timeline: ${result?.estimatedTimeline || '-'}`,
        '',
        '*Package & Add-on Breakdown:*',
        ...(itemLines.length > 0 ? itemLines : ['-']),
        ...aiNoteLines,
        '',
        '*Cost Summary:*',
        `Total Estimate: ${result?.totalCost || '-'}`,
        `- Stage 1 (DP ${result?.dpPercent || 50}%): ${result?.dpCost || '-'}`,
        `- Stage 2 (Final ${result?.finalPercent || 50}%): ${result?.finalCost || '-'}`,
        ...monthlyLine,
        ...(result?.renewalNote ? [`Year 2+ Renewal: ${result.renewalNote}`] : []),
        '',
        'Please let me know the next steps and available time for a discussion. Thank you!',
      ]

  const targetNumber = String(whatsappNumber || FALLBACK_WHATSAPP_NUMBER).replace(/[^\d]/g, '')
  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(lines.join('\n'))}`
}

const DEFAULT_TYPING_PROMPTS = [
  'Create a modern portfolio & company profile website with interactive animations and CMS...',
  'Build a cross-platform e-commerce mobile app for iOS and Android with payment gateway...',
  'Develop a custom SaaS web dashboard with real-time analytics and role-based access...',
  'Redesign our existing website to improve loading speed, UI/UX, and mobile responsiveness...',
]

export default function Estimate() {
  const { t, i18n } = useTranslation()
  const { publicProfile } = useStudioProfile()
  const sectionRef = useRef(null)
  const [isLoading, setIsLoading] = useState(false)
  const [estimateResult, setEstimateResult] = useState(null)
  const [estimateError, setEstimateError] = useState(null)
  const [selectedAddonCodes, setSelectedAddonCodes] = useState([])

  useEffect(() => {
    preloadRecaptchaScript()
  }, [])

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })
    const timerId = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 150)

    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(timerId)
    }
  }, [estimateResult, estimateError, selectedAddonCodes])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof ResizeObserver === 'undefined') return undefined

    const observer = new ResizeObserver(() => {
      ScrollTrigger.refresh()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const rawTypingPrompts = t('estimate.typingPrompts', { returnObjects: true })
  const typingPrompts =
    Array.isArray(rawTypingPrompts) && rawTypingPrompts.length > 0
      ? rawTypingPrompts
      : DEFAULT_TYPING_PROMPTS

  const handleSubmit = async (value) => {
    setIsLoading(true)
    setEstimateError(null)
    try {
      const recaptchaToken = await executeRecaptchaAction('estimate_project')
      const response = await catalogueService.estimateProject({
        brief: value,
        language: i18n.language,
        ...(recaptchaToken ? { recaptchaToken } : {}),
      })
      const payload = response?.data || response
      if (!payload || !payload.totalCost) {
        throw new Error('Unable to compute estimate from catalogue')
      }
      setEstimateResult(payload)
      setSelectedAddonCodes(
        Array.isArray(payload.selectedAddons)
          ? payload.selectedAddons.map((a) => a.code)
          : []
      )
    } catch (err) {
      setEstimateResult(null)
      setSelectedAddonCodes([])
      setEstimateError(
        err?.response?.data?.message ||
          t('estimate.errorMessage', 'Could not calculate estimate right now. Please try again in a moment.')
      )
    } finally {
      setIsLoading(false)
    }
  }

  // Re-calculate active estimate immediately when user toggles ID <-> EN so currency switches Rp <-> USD
  useEffect(() => {
    if (!estimateResult?.brief) return
    const targetLang = String(i18n.language || 'id').toLowerCase().startsWith('id') ? 'id' : 'en'
    if (estimateResult.language === targetLang) return

    let active = true
    executeRecaptchaAction('estimate_project')
      .then((recaptchaToken) =>
        catalogueService.estimateProject({
          brief: estimateResult.brief,
          language: i18n.language,
          ...(recaptchaToken ? { recaptchaToken } : {}),
        })
      )
      .then((response) => {
        if (!active) return
        const payload = response?.data || response
        if (payload && payload.totalCost) {
          setEstimateResult(payload)
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [i18n.language, estimateResult?.brief, estimateResult?.language])

  const toggleAddon = (code) => {
    setSelectedAddonCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    )
  }

  // Live totals computed deterministically from matched package + user-checked add-ons
  const computedEstimate = useMemo(() => {
    if (!estimateResult) return null
    const currency = estimateResult.currency || 'IDR'
    const availableAddons = Array.isArray(estimateResult.availableAddons)
      ? estimateResult.availableAddons
      : []
    const dpPercent = Number(estimateResult.dpPercent) || 50
    const finalPercent = Number(estimateResult.finalPercent) || 50

    const packageItem = Array.isArray(estimateResult.items)
      ? estimateResult.items.find((i) => i.type === 'package') || estimateResult.items[0]
      : null

    const packagePrice = Number(estimateResult.matchedPackage?.price ?? packageItem?.price ?? 0)
    const checkedAddons = availableAddons.filter((a) => selectedAddonCodes.includes(a.code))
    const includedAddons = checkedAddons.filter((a) => a.billingCycle !== 'monthly')
    const monthlyAddons = checkedAddons.filter((a) => a.billingCycle === 'monthly')

    const totalAmount =
      packagePrice + includedAddons.reduce((sum, a) => sum + (Number(a.price) || 0), 0)
    const dpAmount = Math.round((totalAmount * dpPercent) / 100)
    const finalAmount = totalAmount - dpAmount
    const monthlyOptionalTotal = monthlyAddons.reduce(
      (sum, a) => sum + (Number(a.price) || 0),
      0
    )

    const items = [
      ...(packageItem ? [packageItem] : []),
      ...checkedAddons.map((addon, idx) => ({
        id: String(idx + 2).padStart(2, '0'),
        code: addon.code,
        module: `${addon.name}${addon.billingCycle !== 'one-time' ? ` (${addon.billingCycle})` : ''}`,
        type: 'addon',
        duration: addon.billingCycle === 'monthly' ? 'Monthly (optional)' : 'Included in scope',
        price: addon.price,
        priceFormatted: addon.priceFormatted || formatEstimateMoney(addon.price, currency),
        billingCycle: addon.billingCycle,
        features: addon.summary ? [addon.summary] : [],
      })),
    ]

    return {
      ...estimateResult,
      currency,
      items,
      checkedAddons,
      availableAddons,
      totalAmount,
      dpAmount,
      finalAmount,
      dpPercent,
      finalPercent,
      monthlyOptionalTotal,
      totalCost: formatEstimateMoney(totalAmount, currency),
      dpCost: formatEstimateMoney(dpAmount, currency),
      finalCost: formatEstimateMoney(finalAmount, currency),
    }
  }, [estimateResult, selectedAddonCodes])

  const isId = String(i18n.language || 'id').toLowerCase().startsWith('id')

  return (
    <section
      ref={sectionRef}
      id="estimate"
      className="relative bg-transparent py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 -bottom-20 -z-10"
      >
        <div className="absolute right-0 top-1/4 size-96 rounded-full bg-lime-100/30 blur-[120px]" />
        <div className="absolute -left-24 bottom-8 size-96 rounded-full bg-emerald-100/25 blur-[120px]" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <SectionHeading
            eyebrow={t('estimate.eyebrow')}
            title={t('estimate.title')}
            description={t('estimate.subtitle')}
            align="center"
          />
        </div>

        <div className="mx-auto mt-12 max-w-3xl">
          <div data-reveal data-delay="0.1" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
              <span className="font-semibold text-forest/70">
                {t('estimate.badgeTech')}
              </span>
            </div>

            <PromptBox
              maxLength={450}
              placeholder={t('estimate.placeholder')}
              placeholders={typingPrompts}
              submitLabel={t('estimate.submitLabel')}
              loadingLabel={t('estimate.loadingLabel', 'Analyzing Scope...')}
              footerNote={t('estimate.freeNote', '100% Free - Calculated live from our active service catalogue')}
              isLoading={isLoading}
              onSubmit={handleSubmit}
            />
          </div>
        </div>

        {estimateError && (
          <div
            role="alert"
            className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-semibold">{t('estimate.errorTitle', 'Estimate Unavailable')}</p>
              <p className="mt-0.5 text-xs text-rose-700">{estimateError}</p>
            </div>
          </div>
        )}

        {computedEstimate && (
          <div
            aria-live="polite"
            className="mt-10 w-full overflow-hidden rounded-3xl border border-forest/15 bg-[#FDFDFD] shadow-xl shadow-forest/[0.05] animate-fade-in"
          >
            {/* Header */}
            <div className="flex flex-col gap-3 border-b border-forest/10 bg-[#FDFDFD] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-lime-400 shadow-xs">
                  <Layers className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-forest">
                    {t('estimate.tableTitle', 'Feature Breakdown & Cost Estimate')}
                  </h3>
                  <p className="text-xs text-forest/60">
                    {computedEstimate.matchedPackage?.name
                      ? `${t('estimate.matchedLabel', 'Matched package')}: ${computedEstimate.matchedPackage.name} (${computedEstimate.matchedPackage.category})`
                      : t('estimate.tableSubtitle', 'Calculated from our live service catalogue')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {computedEstimate.matchedPackage?.category && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                    <Tag className="size-3.5" aria-hidden="true" />
                    <span>{computedEstimate.matchedPackage.category}</span>
                  </span>
                )}
                {computedEstimate.estimatedTimeline && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-[#FDFDFD] px-3.5 py-1.5 text-xs font-semibold text-forest shadow-2xs tabular-nums">
                    <Clock className="size-3.5 text-emerald-600" aria-hidden="true" />
                    <span>
                      {t('estimate.timelineLabel', 'Timeline')}: {computedEstimate.estimatedTimeline}
                    </span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEstimateResult(null)
                    setSelectedAddonCodes([])
                    setEstimateError(null)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-[#FDFDFD] px-3 py-1.5 text-xs font-medium text-forest/70 transition-colors hover:border-forest/30 hover:text-forest cursor-pointer"
                >
                  <RefreshCw className="size-3" aria-hidden="true" />
                  <span>{t('estimate.clearTable', 'Reset')}</span>
                </button>
              </div>
            </div>

            {/* Package & Selected Add-ons Table */}
            <div className="overflow-x-auto bg-[#FDFDFD]">
              <table className="w-full border-collapse bg-[#FDFDFD] text-left">
                <thead>
                  <tr className="border-b border-forest/10 bg-[#FDFDFD] text-[11px] font-semibold uppercase tracking-wider text-forest/55">
                    <th scope="col" className="w-14 py-3.5 pl-6 pr-2 sm:pl-8">
                      No
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      {t('estimate.colFeature', 'Package / Add-on & Deliverables')}
                    </th>
                    <th scope="col" className="w-40 py-3.5 px-4 text-right">
                      {t('estimate.colPrice', 'Price')}
                    </th>
                    <th scope="col" className="w-40 py-3.5 pl-4 pr-6 text-right sm:pr-8">
                      {t('estimate.colDuration', 'Estimated Duration')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10 bg-[#FDFDFD] text-sm">
                  {computedEstimate.items?.map((item, idx) => (
                    <tr key={item.code || item.id || idx} className="bg-[#FDFDFD]">
                      <td className="py-5 pl-6 pr-2 align-top text-xs font-semibold text-forest/45 tabular-nums sm:pl-8">
                        {item.id || String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="px-4 py-5 align-top">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-base font-bold text-forest leading-snug">
                                {item.module || item.feature}
                              </p>
                              {item.type === 'addon' && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                                  Add-on
                                </span>
                              )}
                            </div>
                            {Array.isArray(item.features) && item.features.length > 0 && (
                              <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-forest/75">
                                {item.features.map((subFeature, subIdx) => (
                                  <li key={subIdx} className="flex items-start gap-2 leading-relaxed">
                                    <span className="select-none font-semibold text-forest/45" aria-hidden="true">
                                      -
                                    </span>
                                    <span>{String(subFeature).trim()}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-4 align-top text-right text-xs sm:text-sm font-semibold text-forest tabular-nums whitespace-nowrap">
                        {item.priceFormatted || '-'}
                      </td>
                      <td className="py-5 pl-4 pr-6 align-top text-right text-xs sm:text-sm font-semibold text-forest/75 tabular-nums whitespace-nowrap sm:pr-8">
                        {item.duration}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Interactive Optional Add-ons Checklist */}
            {computedEstimate.availableAddons.length > 0 && (
              <div className="border-t border-forest/10 bg-zinc-50/60 px-6 py-5 sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-2">
                    <Plus className="size-4 text-emerald-700" aria-hidden="true" />
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest/75">
                      {isId
                        ? 'Add-on Opsional (Centang untuk masukkan ke paket)'
                        : 'Optional Add-ons (Check to include in your package)'}
                    </p>
                  </div>
                  {selectedAddonCodes.length > 0 && (
                    <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[11px] font-semibold text-forest tabular-nums">
                      {selectedAddonCodes.length} {isId ? 'dipilih' : 'selected'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {computedEstimate.availableAddons.map((addon) => {
                    const checked = selectedAddonCodes.includes(addon.code)
                    return (
                      <label
                        key={addon.code}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-all cursor-pointer select-none ${
                          checked
                            ? 'border-emerald-600/50 bg-emerald-50/60 shadow-2xs'
                            : 'border-forest/12 bg-white hover:border-forest/30'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.code)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            checked
                              ? 'border-forest bg-forest text-lime-300'
                              : 'border-forest/25 bg-white'
                          }`}
                        >
                          {checked && <Check className="size-3 stroke-[3]" />}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs sm:text-sm font-semibold text-forest leading-snug">
                              {addon.name}
                            </span>
                            <span className="shrink-0 text-xs sm:text-sm font-bold text-forest tabular-nums whitespace-nowrap">
                              +{addon.priceFormatted}
                              {addon.billingCycle === 'monthly' && (
                                <span className="text-[11px] font-medium text-forest/60">
                                  /{isId ? 'bln' : 'mo'}
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-forest/[0.06] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-forest/65">
                              {addon.billingCycle}
                            </span>
                            {addon.summary && (
                              <span className="text-[11px] text-forest/60 line-clamp-1">
                                {addon.summary}
                              </span>
                            )}
                          </div>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Optional AI Scope Recommendation Notes */}
            {(computedEstimate.aiNotes?.rationale ||
              (Array.isArray(computedEstimate.aiNotes?.followUpQuestions) &&
                computedEstimate.aiNotes.followUpQuestions.length > 0)) && (
              <div className="border-t border-forest/10 bg-emerald-50/40 px-6 py-5 sm:px-8">
                <div className="flex items-start gap-2.5">
                  <MessageSquareText className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest/75">
                      {t('estimate.aiNotesTitle', 'Scope Recommendation Notes')}
                    </p>
                    {computedEstimate.aiNotes.rationale && (
                      <p className="text-xs sm:text-sm leading-relaxed text-forest/80">
                        {computedEstimate.aiNotes.rationale}
                      </p>
                    )}
                    {Array.isArray(computedEstimate.aiNotes.followUpQuestions) &&
                      computedEstimate.aiNotes.followUpQuestions.length > 0 && (
                        <div className="pt-1">
                          <p className="text-[11px] font-semibold text-forest/65 mb-1">
                            {t('estimate.aiQuestionsTitle', 'Helpful details to prepare for discussion:')}
                          </p>
                          <ul className="space-y-1 text-xs text-forest/75">
                            {computedEstimate.aiNotes.followUpQuestions.map((q, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="select-none font-semibold text-emerald-700" aria-hidden="true">
                                  -
                                </span>
                                <span>{q}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            )}

            {/* Pricing Footer & WhatsApp CTA */}
            <div className="border-t-2 border-forest/15 bg-[#FDFDFD] px-6 py-6 sm:px-8">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-forest/60">
                    {t('estimate.paymentSchemeTitle', 'Payment Scheme (Split into 2 Stages)')}
                  </p>
                  <p className="mt-1 text-xs text-forest/65">
                    {t(
                      'estimate.paymentSchemeDesc',
                      'Total project cost is split into a 50% down payment (DP) upfront and 50% final payment upon approval and handover.',
                    )}
                  </p>

                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-forest/12 bg-[#FDFDFD] p-4 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-forest/70">
                          {t('estimate.dpLabel', 'Stage 1 - Down Payment (DP)')}
                        </span>
                        <span className="rounded-full bg-lime-400/35 px-2 py-0.5 text-[11px] font-bold text-forest tabular-nums">
                          {computedEstimate.dpPercent}%
                        </span>
                      </div>
                      <p className="mt-1.5 font-user-heading text-lg sm:text-xl font-bold text-forest tabular-nums">
                        {computedEstimate.dpCost}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-forest/12 bg-[#FDFDFD] p-4 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-forest/70">
                          {t('estimate.finalPaymentLabel', 'Stage 2 - Final Payment')}
                        </span>
                        <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[11px] font-bold text-forest tabular-nums">
                          {computedEstimate.finalPercent}%
                        </span>
                      </div>
                      <p className="mt-1.5 font-user-heading text-lg sm:text-xl font-bold text-forest tabular-nums">
                        {computedEstimate.finalCost}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-forest/15 bg-[#FDFDFD] p-5 lg:col-span-5">
                  <div>
                    <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-forest/55">
                      <span>{t('estimate.totalLabel', 'Total Estimated Cost')}</span>
                      <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[10px] font-bold tracking-normal text-forest">
                        {computedEstimate.currency}
                      </span>
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-user-heading text-2xl sm:text-3xl font-bold tracking-tight text-forest tabular-nums">
                        {computedEstimate.totalCost}
                      </span>
                    </div>
                    {computedEstimate.monthlyOptionalTotal > 0 && (
                      <p className="mt-1.5 text-xs font-semibold text-emerald-700 tabular-nums">
                        {isId ? 'Add-on bulanan (opsional): ' : 'Optional monthly add-ons: '}
                        +{formatEstimateMoney(computedEstimate.monthlyOptionalTotal, computedEstimate.currency)}
                        /{isId ? 'bulan' : 'month'}
                      </p>
                    )}
                    {computedEstimate.renewalNote && (
                      <p className="mt-1.5 text-[11px] font-medium text-forest/70">
                        Year 2+ renewal: {computedEstimate.renewalNote}
                      </p>
                    )}
                    <p className="mt-1.5 text-[11px] leading-relaxed text-forest/60">
                      {t(
                        'estimate.disclaimer',
                        '*Initial estimate derived from our active catalogue pricelist. Final pricing is confirmed after discovery.',
                      )}
                    </p>
                  </div>

                  <a
                    href={buildEstimateWhatsAppUrl(
                      computedEstimate,
                      i18n.language,
                      publicProfile.whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors hover:bg-forest-soft"
                  >
                    <span>{t('estimate.discussCta', 'Discuss This Estimate')}</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </section>
  )
}
