import { useEffect, useRef, useState } from 'react'
import { Clock, CheckCircle2, RefreshCw, ArrowUpRight, Layers } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ScrollTrigger } from '@/components/user/animations'
import { Container, SectionHeading } from '@/components/user/shared'
import PromptBox from '@/components/ui/promptBox'

const DEFAULT_TYPING_PROMPTS = [
  'Create a modern portfolio & company profile website with interactive animations and CMS…',
  'Build a cross-platform e-commerce mobile app for iOS and Android with payment gateway…',
  'Develop a custom SaaS web dashboard with real-time analytics and role-based access…',
  'Redesign our existing website to improve loading speed, UI/UX, and mobile responsiveness…',
]

/**
 * Simulated backend estimation handler.
 * Replace the body of this function with your actual API call (e.g. POST /api/estimate)
 * and return an object matching:
 * `{ estimatedTimeline, totalCost, dpCost, finalCost, items: [{ id, module, duration, features: string[] }] }`
 */
async function fetchEstimateBreakdown(brief, language = 'id') {
  await new Promise((resolve) => setTimeout(resolve, 1400))

  const isId = String(language).toLowerCase().startsWith('id')

  if (isId) {
    return {
      brief,
      estimatedTimeline: '4 – 6 Minggu',
      totalCost: 'Rp 18.000.000',
      dpCost: 'Rp 9.000.000',
      finalCost: 'Rp 9.000.000',
      items: [
        {
          id: '01',
          module: 'Manajemen Pelanggan',
          duration: '1 Minggu',
          features: [
            'Tambah, edit, hapus data pelanggan',
            'Pencarian dan filter pelanggan',
            'Detail riwayat transaksi pelanggan',
            'Impor data pelanggan dari Excel',
          ],
        },
        {
          id: '02',
          module: 'Manajemen Katalog & Layanan',
          duration: '1.5 Minggu',
          features: [
            'Manajemen daftar produk atau layanan beserta kategori',
            'Pengaturan harga, stok, dan status ketersediaan',
            'Upload multi-gambar dengan optimasi ukuran otomatis',
            'Pencarian instan dan pengurutan katalog',
          ],
        },
        {
          id: '03',
          module: 'Transaksi, Invoice & Pembayaran',
          duration: '1.5 Minggu',
          features: [
            'Pembuatan pesanan dan kalkulasi biaya otomatis',
            'Integrasi metode pembayaran & konfirmasi status',
            'Cetak dan unduh invoice dalam format PDF',
            'Notifikasi status transaksi otomatis ke pelanggan',
          ],
        },
        {
          id: '04',
          module: 'Dashboard Admin & Laporan Analitik',
          duration: '1 Minggu',
          features: [
            'Ringkasan metrik performa dan grafik pendapatan bulanan',
            'Manajemen hak akses pengguna (Admin & Staf)',
            'Ekspor laporan rekapitulasi ke Excel / CSV',
            ' Konfigurasi server, SSL, dan deployment produksi',
          ],
        },
      ],
    }
  }

  return {
    brief,
    estimatedTimeline: '4 – 6 Weeks',
    totalCost: 'Rp 18.000.000',
    dpCost: 'Rp 9.000.000',
    finalCost: 'Rp 9.000.000',
    items: [
      {
        id: '01',
        module: 'Customer Management',
        duration: '1 Week',
        features: [
          'Create, edit, and delete customer records',
          'Advanced customer search and filtering',
          'Detailed customer transaction history log',
          'Bulk customer data import from Excel',
        ],
      },
      {
        id: '02',
        module: 'Catalog & Service Management',
        duration: '1.5 Weeks',
        features: [
          'Manage products or service listings with custom attributes',
          'Dynamic pricing, inventory, and availability controls',
          'Multi-image upload with automatic compression',
          'Instant catalog search and sorting',
        ],
      },
      {
        id: '03',
        module: 'Transactions, Invoicing & Payments',
        duration: '1.5 Weeks',
        features: [
          'Order creation and automated cost calculation',
          'Payment gateway integration and status verification',
          'Generate and download PDF invoices',
          'Automated transaction notifications for customers',
        ],
      },
      {
        id: '04',
        module: 'Admin Dashboard & Analytics Reports',
        duration: '1 Week',
        features: [
          'Executive KPI summary and monthly revenue charts',
          'Role-based access control (Admin & Staff)',
          'Export summary reports to Excel / CSV',
          'Production cloud deployment, SSL, and QA testing',
        ],
      },
    ],
  }
}

export default function Estimate() {
  const { t, i18n } = useTranslation()
  const sectionRef = useRef(null)
  const [isLoading, setIsLoading] = useState(false)
  const [estimateResult, setEstimateResult] = useState(null)

  // Refresh GSAP ScrollTrigger whenever the estimation output table mounts/unmounts or resizes
  // so pinned sections below (#process) recalculate their scroll positions and never overlap.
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
  }, [estimateResult])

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
    try {
      const data = await fetchEstimateBreakdown(value, i18n.language)
      setEstimateResult(data)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section
      ref={sectionRef}
      id="estimate"
      className="relative bg-transparent py-20 sm:py-28"
    >
      {/* Unclipped ambient backdrop so splashes fade cleanly across neighbors */}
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

        {/* Interactive Prompt Box Area */}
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
              loadingLabel={t('estimate.loadingLabel', 'Analyzing Scope…')}
              footerNote={t('estimate.freeNote', '100% Gratis — Coba fitur estimasi proyek ini tanpa biaya')}
              isLoading={isLoading}
              onSubmit={handleSubmit}
            />
          </div>
        </div>

        {/* Output Estimation Breakdown Table Below PromptBox (Full Container Width Like Navbar) */}
        {estimateResult && (
          <div
            aria-live="polite"
            className="mt-10 w-full overflow-hidden rounded-3xl border border-forest/15 bg-[#FDFDFD] shadow-xl shadow-forest/[0.05] animate-fade-in"
          >
            {/* Table Card Header */}
            <div className="flex flex-col gap-3 border-b border-forest/10 bg-[#FDFDFD] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-lime-400 shadow-xs">
                  <Layers className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-forest">
                    {t('estimate.tableTitle', 'Rincian Fitur & Estimasi Biaya')}
                  </h3>
                  <p className="text-xs text-forest/60">
                    {t('estimate.tableSubtitle', 'Berdasarkan analisis spesifikasi kebutuhan proyek Anda')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {estimateResult.estimatedTimeline && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-[#FDFDFD] px-3.5 py-1.5 text-xs font-semibold text-forest shadow-2xs tabular-nums">
                    <Clock className="size-3.5 text-emerald-600" aria-hidden="true" />
                    <span>
                      {t('estimate.timelineLabel', 'Estimasi Waktu')}: {estimateResult.estimatedTimeline}
                    </span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setEstimateResult(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-[#FDFDFD] px-3 py-1.5 text-xs font-medium text-forest/70 transition-colors hover:border-forest/30 hover:text-forest cursor-pointer"
                >
                  <RefreshCw className="size-3" aria-hidden="true" />
                  <span>{t('estimate.clearTable', 'Reset')}</span>
                </button>
              </div>
            </div>

            {/* Upper Section: Full Features & Modules Table (Inside #FDFDFD) */}
            <div className="overflow-x-auto bg-[#FDFDFD]">
              <table className="w-full border-collapse bg-[#FDFDFD] text-left">
                <thead>
                  <tr className="border-b border-forest/10 bg-[#FDFDFD] text-[11px] font-semibold uppercase tracking-wider text-forest/55">
                    <th scope="col" className="w-14 py-3.5 pl-6 pr-2 sm:pl-8">
                      No
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      {t('estimate.colFeature', 'Modul & Rincian Fitur')}
                    </th>
                    <th scope="col" className="w-40 py-3.5 pl-4 pr-6 text-right sm:pr-8">
                      {t('estimate.colDuration', 'Estimasi Durasi')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10 bg-[#FDFDFD] text-sm">
                  {estimateResult.items?.map((item, idx) => (
                    <tr key={item.id || idx} className="bg-[#FDFDFD]">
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
                            <p className="text-base font-bold text-forest leading-snug">
                              {item.module || item.feature}
                            </p>
                            {Array.isArray(item.features) && item.features.length > 0 && (
                              <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-forest/75">
                                {item.features.map((subFeature, subIdx) => (
                                  <li key={subIdx} className="flex items-start gap-2 leading-relaxed">
                                    <span className="select-none font-semibold text-forest/45" aria-hidden="true">
                                      -
                                    </span>
                                    <span>{subFeature.trim()}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-5 pl-4 pr-6 align-top text-right text-xs sm:text-sm font-semibold text-forest/75 tabular-nums whitespace-nowrap sm:pr-8">
                        {item.duration}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Section: Pricing Breakdown (Total + 50% DP & 50% Final Payment on #FDFDFD) */}
            <div className="border-t-2 border-forest/15 bg-[#FDFDFD] px-6 py-6 sm:px-8">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
                {/* Payment Split Info & 2 Stage Cards */}
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-forest/60">
                    {t('estimate.paymentSchemeTitle', 'Skema Pembayaran (Dibagi 2 Tahap)')}
                  </p>
                  <p className="mt-1 text-xs text-forest/65">
                    {t(
                      'estimate.paymentSchemeDesc',
                      'Total biaya pengerjaan dibagi menjadi 2 tahap pembayaran yaitu DP 50% di awal dan Pelunasan 50% saat proyek selesai.',
                    )}
                  </p>

                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-forest/12 bg-[#FDFDFD] p-4 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-forest/70">
                          {t('estimate.dpLabel', 'Tahap 1 — DP (Down Payment)')}
                        </span>
                        <span className="rounded-full bg-lime-400/35 px-2 py-0.5 text-[11px] font-bold text-forest tabular-nums">
                          50%
                        </span>
                      </div>
                      <p className="mt-1.5 font-user-heading text-lg sm:text-xl font-bold text-forest tabular-nums">
                        {estimateResult.dpCost}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-forest/12 bg-[#FDFDFD] p-4 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-forest/70">
                          {t('estimate.finalPaymentLabel', 'Tahap 2 — Pelunasan')}
                        </span>
                        <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[11px] font-bold text-forest tabular-nums">
                          50%
                        </span>
                      </div>
                      <p className="mt-1.5 font-user-heading text-lg sm:text-xl font-bold text-forest tabular-nums">
                        {estimateResult.finalCost}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Total Cost & CTA */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-forest/15 bg-[#FDFDFD] p-5 lg:col-span-5">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-forest/55">
                      {t('estimate.totalLabel', 'Total Estimasi Biaya')}
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-user-heading text-2xl sm:text-3xl font-bold tracking-tight text-forest tabular-nums">
                        {estimateResult.totalCost}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-forest/60">
                      {t(
                        'estimate.disclaimer',
                        '*Estimasi awal bersifat indikatif dan dapat disesuaikan dengan detail ruang lingkup teknis.',
                      )}
                    </p>
                  </div>

                  <a
                    href="#contact"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors hover:bg-forest-soft"
                  >
                    <span>{t('estimate.discussCta', 'Konsultasikan Estimasi Ini')}</span>
                    <ArrowUpRight className="size-4 text-lime-400" aria-hidden="true" />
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
