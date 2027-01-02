import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { ScrollTrigger } from '@/components/user/animations'
import { PillButton } from '@/components/user/shared'
import { MacbookPro } from '@/components/ui/MacbookProUI'
import { MacVideoMockup } from '@/components/ui/MacVideoMockup'
import { IphoneSwipper } from '@/components/ui/IphoneSwipper'
import { SERVICE_MOCKUP_CONFIG, SERVICE_PILLARS } from './serviceData'
import { pickLocale, resolveSolutionFromHash } from './serviceHelpers'
import { catalogueService } from '@/services/index'

const CATALOG_CODE_MAP = {
  'web-landing-static': 'landing-page-static',
  'web-landing-cms': 'landing-page-cms',
  'web-profile-static': 'company-profile-static',
  'web-profile-cms': 'company-profile-cms',
  'web-corporate-static': 'corporate-website-static',
  'web-corporate-cms': 'corporate-website-cms',
  'web-ecommerce-catalog': 'ecommerce-catalog',
  'web-system-inventory': 'web-system-inventory',
  'web-system-hris': 'web-system-hris',
  'web-system-finance': 'web-system-finance',
  'web-system-erp': 'web-system-erp',
  'mobile-catalog-whatsapp': 'mobile-catalog-whatsapp',
  'mobile-loyalty-member': 'mobile-loyalty-member',
  'mobile-booking-appointment': 'mobile-booking-appointment',
  'mobile-commerce-checkout': 'mobile-commerce-checkout',
  'mobile-field-ops-hris': 'mobile-field-ops-hris',
  'mobile-marketplace-tracking': 'mobile-marketplace-tracking',
}

function computeStrikeThrough(price, lang) {
  const num = Number(price) || 0
  if (num <= 0) return null
  const raw = num * 1.25
  if (lang === 'en') {
    return Math.round(raw / 5) * 5
  }
  return Math.round(raw / 50000) * 50000
}

import { useStudioProfile } from '@/context/studioProfileContext'

const FALLBACK_WHATSAPP_NUMBER = (
  import.meta.env.VITE_WHATSAPP_NUMBER || '6285865840194'
).replace(/\D/g, '')

/**
 * Verified starting rates & full deliverables sourced from cataloguePricelist.json.
 * Strike-through reference price is computed at +25% above the actual rate.
 */
const WEB_CATALOG_PRICELIST = {
  'web-landing-static': {
    idr: 1500000,
    usd: 95,
    renewal: {
      en: 'Domain only (~$22/year)',
      id: 'Domain saja (~Rp 350.000/tahun)',
    },
    deliverables: [
      {
        en: '1 page with 4-6 structured content sections',
        id: '1 halaman dengan 4-6 bagian konten terstruktur',
      },
      {
        en: 'Responsive layout optimized for mobile and desktop',
        id: 'Tampilan responsif optimal untuk HP dan desktop',
      },
      {
        en: 'WhatsApp CTA button and contact form',
        id: 'Tombol CTA WhatsApp dan formulir kontak',
      },
      {
        en: 'Basic on-page SEO (titles, meta descriptions, heading hierarchy, sitemap)',
        id: 'SEO on-page dasar (title, meta description, struktur heading, sitemap)',
      },
      {
        en: 'Deployed on free static hosting (Cloudflare Pages / Vercel)',
        id: 'Deploy di hosting statis gratis (Cloudflare Pages / Vercel)',
      },
      {
        en: '3 free minor updates during year 1 and 3-month bug warranty',
        id: '3 kali update minor gratis tahun pertama & garansi bug 3 bulan',
      },
    ],
  },
  'web-landing-cms': {
    idr: 3000000,
    usd: 190,
    renewal: {
      en: 'Domain + cloud hosting ($95/year)',
      id: 'Domain + cloud hosting (Rp 1.500.000/tahun)',
    },
    deliverables: [
      {
        en: 'Everything included in Static Landing Page',
        id: 'Semua fitur pada paket Landing Page Statis',
      },
      {
        en: 'Admin CMS panel to update copy, images, testimonials, and contact info',
        id: 'Panel admin CMS untuk ubah teks, gambar, testimoni, dan info kontak',
      },
      {
        en: 'Contact form submissions stored in database',
        id: 'Data formulir kontak tersimpan otomatis di database',
      },
      {
        en: 'Responsive layout optimized for mobile and desktop',
        id: 'Tampilan responsif optimal untuk HP dan desktop',
      },
      {
        en: 'Basic on-page SEO and analytics integration',
        id: 'SEO on-page dasar dan integrasi analitik',
      },
      {
        en: '3-month bug warranty after launch',
        id: 'Garansi perbaikan bug 3 bulan setelah rilis',
      },
    ],
  },
  'web-profile-static': {
    idr: 3000000,
    usd: 190,
    renewal: {
      en: 'Domain only (~$22/year)',
      id: 'Domain saja (~Rp 350.000/tahun)',
    },
    deliverables: [
      {
        en: '2-5 pages: Home, About, Services, Portfolio, Contact',
        id: '2-5 halaman: Beranda, Tentang, Layanan, Portofolio, Kontak',
      },
      {
        en: 'On-page SEO configured per page',
        id: 'Pengaturan SEO on-page untuk setiap halaman',
      },
      {
        en: 'WhatsApp integration and Google Maps embed',
        id: 'Integrasi WhatsApp dan sematan Google Maps',
      },
      {
        en: 'Responsive layout optimized for mobile and desktop',
        id: 'Tampilan responsif optimal untuk HP dan desktop',
      },
      {
        en: '3 free minor updates during year 1 and 3-month bug warranty',
        id: '3 kali update minor gratis tahun pertama & garansi bug 3 bulan',
      },
    ],
  },
  'web-profile-cms': {
    idr: 6000000,
    usd: 375,
    renewal: {
      en: 'Domain + cloud hosting ($95/year)',
      id: 'Domain + cloud hosting (Rp 1.500.000/tahun)',
    },
    deliverables: [
      {
        en: 'Everything included in Static Company Profile',
        id: 'Semua fitur pada paket Company Profile Statis',
      },
      {
        en: 'Admin CMS panel for articles/blog, portfolio projects, and galleries',
        id: 'Panel admin CMS untuk artikel/blog, proyek portofolio, dan galeri',
      },
      {
        en: 'Contact form inquiries stored in database',
        id: 'Pesan formulir kontak tersimpan otomatis di database',
      },
      {
        en: 'On-page SEO per page and analytics setup',
        id: 'SEO on-page per halaman dan integrasi analitik',
      },
      {
        en: '3-month bug warranty after launch',
        id: 'Garansi perbaikan bug 3 bulan setelah rilis',
      },
    ],
  },
  'web-corporate-static': {
    idr: 5000000,
    usd: 315,
    renewal: {
      en: 'Domain only (~$22/year)',
      id: 'Domain saja (~Rp 350.000/tahun)',
    },
    deliverables: [
      {
        en: '6-10 pages: Vision & Mission, Team, Services, Portfolio, FAQ, Careers, Contact',
        id: '6-10 halaman: Visi & Misi, Tim, Layanan, Portofolio, FAQ, Karier, Kontak',
      },
      {
        en: 'Comprehensive on-page SEO across all pages',
        id: 'SEO on-page menyeluruh di seluruh halaman',
      },
      {
        en: 'Responsive layout optimized for mobile and desktop',
        id: 'Tampilan responsif optimal untuk HP dan desktop',
      },
      {
        en: 'WhatsApp integration, contact forms, and Google Maps',
        id: 'Integrasi WhatsApp, formulir kontak, dan Google Maps',
      },
      {
        en: '3 free minor updates during year 1 and 3-month bug warranty',
        id: '3 kali update minor gratis tahun pertama & garansi bug 3 bulan',
      },
    ],
  },
  'web-corporate-cms': {
    idr: 10000000,
    usd: 625,
    renewal: {
      en: 'Domain + cloud hosting ($95/year)',
      id: 'Domain + cloud hosting (Rp 1.500.000/tahun)',
    },
    deliverables: [
      {
        en: 'Everything included in Static Corporate Website',
        id: 'Semua fitur pada paket Website Korporat Statis',
      },
      {
        en: 'Admin CMS for news, press releases, careers, and division profiles',
        id: 'Admin CMS untuk berita, rilis media, lowongan karier, dan profil divisi',
      },
      {
        en: 'Role-based admin access and database-backed inquiries',
        id: 'Akses admin berbasis role dan data pesan tersimpan di database',
      },
      {
        en: 'Comprehensive SEO, analytics, and Meta Pixel setup',
        id: 'Setup SEO menyeluruh, analitik, dan Meta Pixel',
      },
      {
        en: '3-month bug warranty after launch',
        id: 'Garansi perbaikan bug 3 bulan setelah rilis',
      },
    ],
  },
  'web-ecommerce-catalog': {
    idr: 7000000,
    usd: 440,
    renewal: {
      en: 'Domain + cloud hosting ($95/year)',
      id: 'Domain + cloud hosting (Rp 1.500.000/tahun)',
    },
    deliverables: [
      {
        en: 'Product categories, variants, and detail pages',
        id: 'Kategori produk, varian, dan halaman detail produk',
      },
      {
        en: 'Shopping cart and checkout flow via WhatsApp',
        id: 'Keranjang belanja dan alur checkout via WhatsApp',
      },
      {
        en: 'Admin panel for inventory, catalog, and order management',
        id: 'Panel admin untuk manajemen stok, katalog, dan pesanan',
      },
      {
        en: 'Responsive mobile-first shopping experience',
        id: 'Pengalaman belanja responsif mobile-first',
      },
      {
        en: '3-month bug warranty after launch',
        id: 'Garansi perbaikan bug 3 bulan setelah rilis',
      },
    ],
  },
  'web-system-inventory': {
    idr: 12000000,
    usd: 750,
    renewal: {
      en: 'Domain + cloud hosting ($95/year)',
      id: 'Domain + cloud hosting (Rp 1.500.000/tahun)',
    },
    deliverables: [
      {
        en: 'Overview dashboard with SKU summary, stock value & low-stock alerts',
        id: 'Dashboard ringkasan SKU, nilai stok & notifikasi stok menipis',
      },
      {
        en: 'Product, category, variant & unit master catalog',
        id: 'Master data produk, kategori, varian & konversi satuan',
      },
      {
        en: 'Stock-in, stock-out & digital stock ledger tracking',
        id: 'Pencatatan stok masuk/keluar & kartu stok digital (ledger)',
      },
      {
        en: 'Supplier directory, Purchase Orders (PO) & stock opname',
        id: 'Manajemen supplier, Purchase Order (PO) & stock opname',
      },
      {
        en: 'Daily/monthly inventory reports with Excel & PDF export',
        id: 'Laporan stok harian/bulanan dengan ekspor Excel & PDF',
      },
      {
        en: 'Role-based user access (Warehouse, Supervisor, Owner) & 3-month bug warranty',
        id: 'Hak akses per role (Gudang, Supervisor, Owner) & garansi bug 3 bulan',
      },
    ],
  },
  'web-system-hris': {
    idr: 15000000,
    usd: 950,
    renewal: {
      en: 'Domain + cloud hosting ($95/year)',
      id: 'Domain + cloud hosting (Rp 1.500.000/tahun)',
    },
    deliverables: [
      {
        en: 'HR dashboard with active headcount, daily attendance & pending approvals',
        id: 'Dashboard HR: karyawan aktif, kehadiran harian & antrean approval',
      },
      {
        en: 'Employee directory, contract records & department hierarchy',
        id: 'Direktori karyawan, arsip kontrak & struktur departemen',
      },
      {
        en: 'Online attendance check-in/out & flexible shift schedules',
        id: 'Absensi online berbasis web/lokasi & pengaturan jadwal shift',
      },
      {
        en: 'Leave, permit & overtime requests with manager approval flow',
        id: 'Pengajuan cuti, izin & lembur dengan alur approval atasan',
      },
      {
        en: 'Monthly payroll calculation & downloadable PDF digital payslips',
        id: 'Perhitungan payroll bulanan & cetak slip gaji digital (PDF)',
      },
      {
        en: 'Excel/PDF HR reports, role-based access & 3-month bug warranty',
        id: 'Laporan HR (Excel/PDF), kontrol akses RBAC & garansi bug 3 bulan',
      },
    ],
  },
  'web-system-finance': {
    idr: 15000000,
    usd: 950,
    renewal: {
      en: 'Domain + cloud hosting ($95/year)',
      id: 'Domain + cloud hosting (Rp 1.500.000/tahun)',
    },
    deliverables: [
      {
        en: 'Finance dashboard with income, expenses, net cashflow & overdue invoices',
        id: 'Dashboard keuangan: pemasukan, pengeluaran, kas bersih & jatuh tempo',
      },
      {
        en: 'Automated PDF invoicing with Unpaid/Partial/Paid status tracking',
        id: 'Pembuatan invoice PDF otomatis & pelacakan status pembayaran',
      },
      {
        en: 'Client receivables & vendor payables ledger',
        id: 'Buku piutang klien (AR) & daftar tagihan vendor (AP)',
      },
      {
        en: 'Income, operational expense & staff reimbursement tracker with receipt uploads',
        id: 'Pencatatan kas masuk/keluar & reimbursement staf + upload struk',
      },
      {
        en: 'Cashflow and Profit & Loss reports per period (Excel & PDF export)',
        id: 'Laporan Arus Kas & Laba Rugi per periode (ekspor Excel & PDF)',
      },
      {
        en: 'Multi-account cash/bank tracking, audit trail & 3-month bug warranty',
        id: 'Multi-akun kas/bank, audit trail & garansi bug 3 bulan',
      },
    ],
  },
  'web-system-erp': {
    idr: 35000000,
    usd: 2200,
    renewal: {
      en: 'Domain + dedicated cloud server (from $190/year)',
      id: 'Domain + cloud server dedicated (mulai Rp 3.000.000/tahun)',
    },
    deliverables: [
      {
        en: 'Executive dashboard unifying Sales, Inventory, Cashflow & Team KPIs',
        id: 'Executive dashboard lintas divisi (Sales, Stok, Cashflow & Tim)',
      },
      {
        en: 'Integrated Inventory & Purchasing module synced with transactions',
        id: 'Modul Inventory & Purchasing tersinkronisasi otomatis ke transaksi',
      },
      {
        en: 'Sales Orders, Quotations, Delivery Notes & automated Invoicing',
        id: 'Modul Sales Order, Penawaran, Surat Jalan & Invoice otomatis',
      },
      {
        en: 'Connected Finance & Cashflow ledger linked directly to invoices & POs',
        id: 'Modul Keuangan & Arus Kas terhubung langsung ke Invoice & PO',
      },
      {
        en: 'Core HR module (employee directory, attendance, leave & basic payroll)',
        id: 'Modul Core HR (direktori karyawan, absensi, cuti & payroll dasar)',
      },
      {
        en: 'Multi-role RBAC approvals, full audit trail & 3-month bug warranty',
        id: 'Approval berjenjang multi-role (RBAC), audit trail & garansi bug 3 bulan',
      },
    ],
  },
}

/**
 * Verified optional add-ons sourced directly from cataloguePricelist.json.
 */
const WEB_ADDONS = [
  {
    code: 'addon-domain-com',
    name: {
      en: 'Domain .com (Managed Setup)',
      id: 'Domain .com (Setup Terkelola)',
    },
    summary: {
      en: "Managed .com domain registration and DNS setup registered under the client's name.",
      id: 'Registrasi domain .com dan konfigurasi DNS terdaftar resmi atas nama klien.',
    },
    idr: 350000,
    usd: 22,
    cycle: { en: '/year', id: '/tahun' },
  },
  {
    code: 'addon-domain-hosting',
    name: {
      en: 'Domain .com + Cloud Hosting',
      id: 'Domain .com + Cloud Hosting',
    },
    summary: {
      en: 'Annual managed .com domain plus cloud hosting bundle recommended for CMS and e-commerce websites.',
      id: 'Paket tahunan domain .com dan cloud hosting terkelola, direkomendasikan untuk website CMS & toko online.',
    },
    idr: 1500000,
    usd: 95,
    cycle: { en: '/year', id: '/tahun' },
  },
  {
    code: 'addon-extra-page',
    name: {
      en: 'Additional Page',
      id: 'Halaman Tambahan',
    },
    summary: {
      en: 'Design and build an additional content page beyond the selected package page count.',
      id: 'Desain dan pembuatan halaman konten tambahan di luar kuota halaman paket yang dipilih.',
    },
    idr: 300000,
    usd: 19,
    cycle: { en: '/page', id: '/halaman' },
  },
  {
    code: 'addon-extra-update',
    name: {
      en: 'Content Update (Beyond Free Quota)',
      id: 'Update Konten (Di Luar Kuota Gratis)',
    },
    summary: {
      en: 'Minor text, image, or layout update request after the first-year free quota is exhausted.',
      id: 'Permintaan pembaruan teks, gambar, atau layout minor setelah kuota gratis tahun pertama habis.',
    },
    idr: 300000,
    usd: 19,
    cycle: { en: '/request', id: '/permintaan' },
  },
  {
    code: 'addon-maintenance-static',
    name: {
      en: 'Static Website Maintenance',
      id: 'Maintenance Website Statis',
    },
    summary: {
      en: 'Optional monthly monitoring, uptime checks, and minor content updates for static websites.',
      id: 'Monitoring bulanan opsional, pengecekan uptime, dan pembaruan konten minor untuk website statis.',
    },
    idr: 350000,
    usd: 22,
    cycle: { en: '/month', id: '/bulan' },
  },
  {
    code: 'addon-maintenance-cms',
    name: {
      en: 'CMS Website Maintenance',
      id: 'Maintenance Website CMS',
    },
    summary: {
      en: 'Optional monthly database backup, security updates, uptime monitoring, and CMS support.',
      id: 'Backup database bulanan, update keamanan, monitoring uptime, dan dukungan teknis CMS.',
    },
    idr: 750000,
    usd: 47,
    cycle: { en: '/month', id: '/bulan' },
  },
  {
    code: 'addon-payment-gateway',
    name: {
      en: 'Payment Gateway Integration',
      id: 'Integrasi Payment Gateway',
    },
    summary: {
      en: 'Automated payment gateway integration (QRIS, Virtual Account, e-Wallet, credit card) with status callbacks.',
      id: 'Integrasi pembayaran otomatis (QRIS, Virtual Account, e-Wallet, kartu kredit) lengkap dengan callback status.',
    },
    idr: 1500000,
    usd: 95,
    cycle: { en: 'one-time', id: 'sekali bayar' },
  },
]

/**
 * Verified Mobile App starting rates & deliverables sourced from mobileAppPricelist.json.
 * Strike-through reference price is computed at +25% above the actual rate.
 */
const MOBILE_CATALOG_PRICELIST = {
  'mobile-catalog-whatsapp': {
    idr: 18000000,
    usd: 1125,
    renewal: {
      en: 'Cloud backend + Apple Dev renewal (~$300/year)',
      id: 'Cloud backend + store/maintenance (~Rp 4.800.000/tahun)',
    },
    deliverables: [
      {
        en: 'Android & iOS build (Flutter/React Native)',
        id: 'Build Android & iOS (Flutter / React Native)',
      },
      {
        en: 'Product catalog, categories, variants, and cart',
        id: 'Katalog produk, kategori, varian, dan keranjang belanja',
      },
      {
        en: 'Direct WhatsApp checkout payload & basic admin panel',
        id: 'Checkout langsung ke WhatsApp & panel admin dasar',
      },
      {
        en: 'Push notification setup & 3-month bug warranty',
        id: 'Setup push notification & garansi bug 3 bulan',
      },
    ],
  },
  'mobile-loyalty-member': {
    idr: 28000000,
    usd: 1750,
    renewal: {
      en: 'Cloud DB + Apple Dev renewal (~$406/year)',
      id: 'Cloud DB + push service + maintenance (~Rp 6.500.000/tahun)',
    },
    deliverables: [
      {
        en: 'Auth (OTP/email), digital member QR/barcode, and points ledger',
        id: 'Login OTP/email, kartu member QR/barcode & buku poin',
      },
      {
        en: 'Voucher redemption & promo banner CMS',
        id: 'Penukaran voucher & CMS banner promo',
      },
      {
        en: 'Admin dashboard for member & campaign management',
        id: 'Dashboard admin untuk manajemen member & kampanye',
      },
      {
        en: 'Store submission support & 3-month bug warranty',
        id: 'Pendampingan rilis store & garansi bug 3 bulan',
      },
    ],
  },
  'mobile-booking-appointment': {
    idr: 38000000,
    usd: 2375,
    renewal: {
      en: 'Cloud hosting + Apple Dev renewal (~$500/year)',
      id: 'Cloud hosting + infra notifikasi (~Rp 8.000.000/tahun)',
    },
    deliverables: [
      {
        en: 'Service catalog, staff/court availability slots, and booking flow',
        id: 'Katalog layanan, slot ketersediaan staf/lapangan & alur booking',
      },
      {
        en: 'Payment gateway integration (QRIS, VA, e-Wallet)',
        id: 'Integrasi payment gateway (QRIS, VA, e-Wallet)',
      },
      {
        en: 'Automated booking reminders & staff/admin schedule panel',
        id: 'Pengingat jadwal otomatis & panel jadwal staf/admin',
      },
      {
        en: '3-month bug warranty after launch',
        id: 'Garansi perbaikan bug 3 bulan setelah rilis',
      },
    ],
  },
  'mobile-commerce-checkout': {
    idr: 55000000,
    usd: 3438,
    renewal: {
      en: 'Managed cloud + Apple Dev renewal (~$688/year)',
      id: 'Managed cloud + backup + maintenance (~Rp 11.000.000/tahun)',
    },
    deliverables: [
      {
        en: 'Search, filters, wishlist, cart, and automated payment callbacks',
        id: 'Pencarian, filter, wishlist, keranjang & callback pembayaran otomatis',
      },
      {
        en: 'Shipping rate/resi integration & in-app order status',
        id: 'Integrasi ongkir/cek resi & status pesanan di dalam aplikasi',
      },
      {
        en: 'Inventory, promo, and order management dashboard',
        id: 'Dashboard manajemen stok, promo, dan pesanan',
      },
      {
        en: '3-month bug warranty after launch',
        id: 'Garansi perbaikan bug 3 bulan setelah rilis',
      },
    ],
  },
  'mobile-field-ops-hris': {
    idr: 65000000,
    usd: 4063,
    renewal: {
      en: 'Private cloud + Apple Dev renewal (~$750/year)',
      id: 'Private cloud + storage + security patch (~Rp 12.000.000/tahun)',
    },
    deliverables: [
      {
        en: 'GPS attendance, photo evidence upload, and offline-first queue',
        id: 'Absensi GPS, unggah foto bukti kerja & antrean offline-first',
      },
      {
        en: 'Role-based access (staff, supervisor, admin) & approval flow',
        id: 'Hak akses per role (staf, supervisor, admin) & alur approval',
      },
      {
        en: 'Exportable reports (CSV/PDF) & audit logs',
        id: 'Ekspor laporan (CSV/PDF) & catatan audit (audit logs)',
      },
      {
        en: '3-month bug warranty after launch',
        id: 'Garansi perbaikan bug 3 bulan setelah rilis',
      },
    ],
  },
  'mobile-marketplace-tracking': {
    idr: 120000000,
    usd: 7500,
    renewal: {
      en: 'Scalable cloud + Apple Dev renewal (~$1,500/year)',
      id: 'Scalable cloud + kuota maps/realtime + SLA (~Rp 24.000.000/tahun)',
    },
    deliverables: [
      {
        en: 'Customer & partner/driver app flows plus web admin console',
        id: 'Alur aplikasi pelanggan & mitra/driver + konsol admin web',
      },
      {
        en: 'Live map/status tracking, chat/notifications, and escrow/payout logic',
        id: 'Pelacakan peta/status live, chat/notifikasi & logika escrow/payout',
      },
      {
        en: 'API documentation, QA staging, and store release support',
        id: 'Dokumentasi API, QA staging & pendampingan rilis store',
      },
      {
        en: '3-month bug warranty after launch',
        id: 'Garansi perbaikan bug 3 bulan setelah rilis',
      },
    ],
  },
}

/**
 * Verified optional Mobile App add-ons sourced directly from mobileAppPricelist.json.
 */
const MOBILE_ADDONS = [
  {
    code: 'addon-mobile-store-publish',
    name: {
      en: 'Store Publishing & Review Setup',
      id: 'Publish Store & Setup Review',
    },
    summary: {
      en: 'Assisted submission, store listing assets, privacy policy setup, and review-rejection handling for Google Play and/or App Store.',
      id: 'Bantuan submit aplikasi, aset listing store, kebijakan privasi, dan penanganan revisi review Google Play / App Store.',
    },
    idr: 1500000,
    usd: 94,
    cycle: { en: 'one-time', id: 'sekali bayar' },
  },
  {
    code: 'addon-mobile-push-otp',
    name: {
      en: 'Push Notification & OTP Auth Setup',
      id: 'Setup Push Notification & Login OTP',
    },
    summary: {
      en: 'Firebase Cloud Messaging / APNs configuration plus SMS or WhatsApp OTP verification flow.',
      id: 'Konfigurasi Firebase Cloud Messaging / APNs lengkap dengan alur verifikasi OTP via SMS atau WhatsApp.',
    },
    idr: 1800000,
    usd: 113,
    cycle: { en: 'one-time', id: 'sekali bayar' },
  },
  {
    code: 'addon-mobile-maps-shipping',
    name: {
      en: 'Maps, Ongkir & Tracking Integration',
      id: 'Integrasi Maps, Ongkir & Tracking',
    },
    summary: {
      en: 'Address autocomplete, courier rate calculation, airbill/resi lookup, and live delivery status integration.',
      id: 'Autocomplete alamat, hitung ongkir kurir otomatis, cek resi, dan integrasi status pengiriman live.',
    },
    idr: 2500000,
    usd: 156,
    cycle: { en: 'one-time', id: 'sekali bayar' },
  },
  {
    code: 'addon-mobile-analytics-crash',
    name: {
      en: 'Analytics, Crashlytics & ASO Pack',
      id: 'Paket Analytics, Crashlytics & ASO',
    },
    summary: {
      en: 'Event tracking, crash monitoring setup, and basic App Store Optimization (keywords, screenshots, title framing).',
      id: 'Pelacakan event pengguna, monitoring crash otomatis, dan optimasi dasar App Store / Play Store (ASO).',
    },
    idr: 1200000,
    usd: 75,
    cycle: { en: 'one-time', id: 'sekali bayar' },
  },
  {
    code: 'addon-mobile-maintenance-lite',
    name: {
      en: 'Mobile App Maintenance (Lite)',
      id: 'Maintenance Aplikasi Mobile (Lite)',
    },
    summary: {
      en: 'Monthly uptime/crash checks, OS SDK compatibility patches, and minor UI/copy adjustments.',
      id: 'Pengecekan uptime/crash bulanan, patch kompatibilitas OS SDK, dan penyesuaian teks/UI minor.',
    },
    idr: 1200000,
    usd: 75,
    cycle: { en: '/month', id: '/bulan' },
  },
  {
    code: 'addon-mobile-maintenance-pro',
    name: {
      en: 'Mobile App Maintenance & SLA (Pro)',
      id: 'Maintenance Aplikasi Mobile & SLA (Pro)',
    },
    summary: {
      en: 'Priority bug triage, backend/database backups, store release coordination, and monthly feature buffer.',
      id: 'Penanganan bug prioritas, backup backend/database, koordinasi rilis store, dan kuota fitur bulanan.',
    },
    idr: 2500000,
    usd: 156,
    cycle: { en: '/month', id: '/bulan' },
  },
  {
    code: 'addon-mobile-single-platform-adj',
    name: {
      en: 'Single-Platform Build Adjustment (Android-Only)',
      id: 'Penyesuaian 1 Platform (Khusus Android)',
    },
    summary: {
      en: 'Optional price adjustment (-20% from base mobile package) when iOS build and App Store release are excluded from scope.',
      id: 'Penyesuaian harga opsional (-20% dari paket dasar) bila tidak membutuhkan build iOS dan rilis App Store.',
    },
    percentDiscount: -20,
    cycle: { en: 'from base rate', id: 'dari harga paket' },
  },
]

const CUSTOM_MOBILE_SOLUTION = {
  id: 'mobile-custom',
  tierType: 'custom',
  name: {
    id: 'Custom Mobile App',
    en: 'Custom Mobile App',
  },
  timeline: {
    id: 'Sesuai Kebutuhan',
    en: 'Tailored Scope',
  },
  tagline: {
    id: 'Punya ide aplikasi khusus seperti super-app, integrasi hardware/IoT, fintech, atau ekosistem enterprise? Mari diskusikan arsitektur terbaiknya.',
    en: 'Building a bespoke mobile product like a super-app, IoT/hardware companion, fintech, or enterprise ecosystem? Talk with us to scope it.',
  },
  outcomeSummary: {
    id: 'Untuk kebutuhan aplikasi Android & iOS di luar paket standar, tim kami merancang UI/UX, arsitektur backend, serta rencana sprint rilis khusus sesuai target bisnis Anda.',
    en: 'For Android & iOS products beyond standard tiers, our engineers tailor the UX, backend architecture, and milestone release roadmap around your goals.',
  },
  deliverables: [
    {
      en: 'Custom cross-platform (Flutter / React Native) or native mobile architecture',
      id: 'Arsitektur mobile kustom cross-platform (Flutter / React Native) atau native',
    },
    {
      en: 'Dedicated backend API, real-time sync, and role-based web admin console',
      id: 'Backend API khusus, sinkronisasi real-time, dan konsol admin web berbasis role',
    },
    {
      en: 'Third-party integrations (ERP, payment gateway, maps, hardware/IoT)',
      id: 'Integrasi sistem pihak ketiga (ERP, payment gateway, maps, atau perangkat IoT)',
    },
    {
      en: 'Transparent milestone proposal, QA staging & store submission support',
      id: 'Proposal bertahap transparan, QA staging & pendampingan rilis Play Store / App Store',
    },
  ],
}

const CUSTOM_WEB_SOLUTION = {
  id: 'web-custom',
  tierType: 'custom',
  name: {
    id: 'Custom Website',
    en: 'Custom Website',
  },
  timeline: {
    id: 'Sesuai Kebutuhan',
    en: 'Tailored Scope',
  },
  tagline: {
    id: 'Punya kebutuhan khusus seperti platform SaaS, sistem internal, booking otomatis, atau integrasi API? Mari diskusikan dan sesuaikan dengan bisnis Anda.',
    en: 'Need a custom SaaS platform, internal system, automated booking flow, or API integration? Talk with us to tailor the architecture to your project.',
  },
  outcomeSummary: {
    id: 'Jika kebutuhan website Anda di luar paket standar di atas, tim kami siap merancang arsitektur, fitur, dan estimasi jadwal khusus yang paling pas untuk target bisnis Anda.',
    en: 'When your project goes beyond our standard packages, our team works directly with you to scope custom features, architecture, and a tailored delivery plan.',
  },
  deliverables: [
    {
      en: 'Custom UI/UX design & tailored system architecture',
      id: 'Desain UI/UX kustom & arsitektur sistem sesuai alur bisnis',
    },
    {
      en: 'Custom database, role-based dashboard & workflow automation',
      id: 'Database kustom, dashboard multi-role & otomatisasi alur kerja',
    },
    {
      en: 'Third-party API, payment gateway, or ERP integrations',
      id: 'Integrasi API pihak ketiga, payment gateway, atau sistem internal',
    },
    {
      en: 'Transparent milestone proposal & dedicated engineering sprint',
      id: 'Proposal bertahap yang transparan & sprint pengerjaan khusus',
    },
  ],
}

function formatPackagePrice(amount, lang) {
  if (lang === 'en') {
    return `$${Math.round(amount).toLocaleString('en-US')}`
  }
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`
}

function buildPackageWhatsAppUrl({
  serviceCategory,
  packageName,
  basePrice,
  selectedAddons = [],
  lang,
  whatsappNumber = FALLBACK_WHATSAPP_NUMBER,
  studioName = 'Grove Technologies Inc.',
}) {
  const isId = lang === 'id'
  const lines = []

  lines.push(
    isId
      ? `Halo ${studioName}, saya tertarik untuk mendiskusikan paket berikut:`
      : `Hello ${studioName}, I would like to discuss the following package:`
  )
  lines.push('')
  lines.push(`*${isId ? 'Layanan' : 'Service'}:* ${serviceCategory}`)
  lines.push(`*${isId ? 'Paket' : 'Package'}:* ${packageName}`)

  const numericBase = Number(basePrice) || 0
  if (numericBase > 0) {
    lines.push(
      `*${isId ? 'Harga Paket' : 'Package Price'}:* ${formatPackagePrice(numericBase, lang)}`
    )
  }

  let oneTimeAddonsTotal = 0
  let monthlyAddonsTotal = 0

  if (selectedAddons.length > 0) {
    lines.push('')
    lines.push(`*${isId ? 'Add-ons Dipilih' : 'Selected Add-ons'}:*`)
    selectedAddons.forEach((addon) => {
      const name = pickLocale(addon.name, lang)
      const cycleText = pickLocale(addon.cycle, lang)
      const cycleEn = String(addon.cycle?.en || '').toLowerCase()
      const cycleId = String(addon.cycle?.id || '').toLowerCase()
      const isMonthly = cycleEn.includes('month') || cycleId.includes('bulan')
      const isPercent = typeof addon.percentDiscount === 'number'

      if (isPercent) {
        lines.push(`- ${name} (${addon.percentDiscount}% · ${cycleText})`)
        return
      }

      const addonPrice = Number(lang === 'en' ? addon.usd : addon.idr) || 0
      const formattedAddonPrice = formatPackagePrice(addonPrice, lang)
      const cycleSuffix = cycleText.startsWith('/') ? cycleText : ` · ${cycleText}`
      lines.push(`- ${name} (${formattedAddonPrice}${cycleSuffix})`)

      if (isMonthly) {
        monthlyAddonsTotal += addonPrice
      } else {
        oneTimeAddonsTotal += addonPrice
      }
    })
  }

  if (numericBase > 0 || oneTimeAddonsTotal > 0 || monthlyAddonsTotal > 0) {
    const upfrontTotal = numericBase + oneTimeAddonsTotal
    lines.push('')
    lines.push(`*${isId ? 'Ringkasan Estimasi' : 'Cost Summary'}:*`)

    if (upfrontTotal > 0) {
      const dpAmount = Math.round(upfrontTotal * 0.5)
      const finalAmount = upfrontTotal - dpAmount
      lines.push(
        `${isId ? 'Total Biaya Awal (Sekali Bayar)' : 'Total Upfront Estimate (One-Time)'}: ${formatPackagePrice(upfrontTotal, lang)}`
      )
      lines.push(
        `- ${isId ? 'Tahap 1 (DP 50%)' : 'Stage 1 (DP 50%)'}: ${formatPackagePrice(dpAmount, lang)}`
      )
      lines.push(
        `- ${isId ? 'Tahap 2 (Pelunasan 50%)' : 'Stage 2 (Final 50%)'}: ${formatPackagePrice(finalAmount, lang)}`
      )
    }

    if (monthlyAddonsTotal > 0) {
      const perMonth = isId ? '/bulan' : '/month'
      lines.push(
        `${isId ? 'Biaya Bulanan Berjalan' : 'Monthly Recurring'}: ${formatPackagePrice(monthlyAddonsTotal, lang)}${perMonth}`
      )
    }
  }

  lines.push('')
  lines.push(
    isId
      ? 'Bisa dijadwalkan diskusi lebih lanjut mengenai detail kebutuhan dan timeline pengerjaannya? Terima kasih!'
      : 'Could we schedule a quick discussion on the scope and timeline? Thank you!'
  )

  const targetNumber = String(whatsappNumber || FALLBACK_WHATSAPP_NUMBER).replace(/\D/g, '')
  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(lines.join('\n'))}`
}

export default function ServiceCatalog({
  pillar: propPillar,
  activePillar = 'web',
}) {
  const { t, i18n } = useTranslation()
  const { publicProfile } = useStudioProfile()
  const lang = i18n.language?.startsWith('en') ? 'en' : 'id'
  const pillar = propPillar || SERVICE_PILLARS[activePillar] || SERVICE_PILLARS.web
  const isWeb = pillar.id === 'web'
  const catalogSectionRef = useRef(null)
  const detailRef = useRef(null)

  const solutions = useMemo(
    () =>
      isWeb
        ? [...pillar.solutions, CUSTOM_WEB_SOLUTION]
        : [...pillar.solutions, CUSTOM_MOBILE_SOLUTION],
    [isWeb, pillar.solutions],
  )
  const [tierFilter, setTierFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(() =>
    resolveSolutionFromHash(solutions),
  )
  const [videoIndex, setVideoIndex] = useState(0)
  const [selectedAddonCodes, setSelectedAddonCodes] = useState([])
  const [liveCatalogueByCode, setLiveCatalogueByCode] = useState({})

  useEffect(() => {
    let active = true
    catalogueService
      .getCatalogue({ isActive: 'true' })
      .then((res) => {
        if (!active) return
        const rows = Array.isArray(res?.data?.items)
          ? res.data.items
          : Array.isArray(res?.data)
            ? res.data
            : []
        const map = {}
        for (const item of rows) {
          if (item?.code) map[item.code] = item
        }
        setLiveCatalogueByCode(map)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const toggleAddon = (code) => {
    setSelectedAddonCodes((prev) =>
      prev.includes(code)
        ? prev.filter((item) => item !== code)
        : [...prev, code],
    )
  }

  useEffect(() => {
    const syncAndScrollToSolution = () => {
      const hash = window.location.hash || ''
      const hasSolutionParam =
        hash.includes('solution=') || window.location.search.includes('solution=')
      if (!hasSolutionParam) return

      const requested = resolveSolutionFromHash(solutions)
      if (requested) {
        setTierFilter('all')
        setSelectedId(requested)
        setVideoIndex(0)
      }

      setTimeout(() => {
        catalogSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 180)
    }

    syncAndScrollToSolution()
    window.addEventListener('hashchange', syncAndScrollToSolution)
    return () => window.removeEventListener('hashchange', syncAndScrollToSolution)
  }, [solutions])

  useEffect(() => {
    const timer = setTimeout(() => ScrollTrigger.refresh(), 120)
    return () => clearTimeout(timer)
  }, [selectedId, tierFilter])

  const filterTabs = useMemo(() => {
    if (isWeb) {
      return [
        { value: 'all', label: lang === 'id' ? 'Semua' : 'All' },
        { value: 'static', label: lang === 'id' ? 'Statis' : 'Static' },
        { value: 'cms', label: lang === 'id' ? 'Dengan CMS' : 'With CMS' },
        { value: 'system', label: lang === 'id' ? 'Sistem Bisnis' : 'Business Systems' },
      ]
    }
    return [
      { value: 'all', label: lang === 'id' ? 'Semua' : 'All' },
      { value: 'customer', label: lang === 'id' ? 'Pelanggan' : 'Customer' },
      { value: 'internal', label: lang === 'id' ? 'Operasional' : 'Operations' },
    ]
  }, [isWeb, lang])

  const visibleSolutions = useMemo(() => {
    if (tierFilter === 'all') return solutions
    const customId = isWeb ? 'web-custom' : 'mobile-custom'
    return solutions.filter(
      (s) => s.tierType === tierFilter || s.id === customId,
    )
  }, [isWeb, solutions, tierFilter])

  const activeSolution =
    visibleSolutions.find((s) => s.id === selectedId) ||
    solutions.find((s) => s.id === selectedId) ||
    visibleSolutions[0] ||
    solutions[0]

  const handleSelectSolution = (id) => {
    setSelectedId(id)
    setVideoIndex(0)
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  const webScreen = SERVICE_MOCKUP_CONFIG.web.packageScreens[activeSolution.id] || {
    desktop: '/assets/service/Dashboard.webp',
  }

  const webVideos = Array.isArray(webScreen.videos) && webScreen.videos.length > 0
    ? webScreen.videos
    : webScreen.video
      ? [{ src: webScreen.video, label: '' }]
      : []

  const safeVideoIndex = videoIndex >= webVideos.length ? 0 : videoIndex
  const activeWebVideo = webVideos[safeVideoIndex] || null

  const handlePrevVideo = () => {
    if (webVideos.length <= 1) return
    setVideoIndex((prev) => (prev - 1 + webVideos.length) % webVideos.length)
  }

  const handleNextVideo = () => {
    if (webVideos.length <= 1) return
    setVideoIndex((prev) => (prev + 1) % webVideos.length)
  }

  const mobileScreen =
    SERVICE_MOCKUP_CONFIG.mobile.packageScreens[activeSolution.id] || {
      slides: SERVICE_MOCKUP_CONFIG.mobile.swipperSlides,
    }
  const mobileSlides =
    Array.isArray(mobileScreen.slides) && mobileScreen.slides.length > 0
      ? mobileScreen.slides
      : SERVICE_MOCKUP_CONFIG.mobile.swipperSlides

  const isCustomPackage =
    activeSolution.id === 'web-custom' || activeSolution.id === 'mobile-custom'
  const activeCatalogMeta = isWeb
    ? WEB_CATALOG_PRICELIST[activeSolution.id]
    : MOBILE_CATALOG_PRICELIST[activeSolution.id]
  const liveItem = liveCatalogueByCode[CATALOG_CODE_MAP[activeSolution.id]]
  const activeBasePrice = liveItem
    ? lang === 'en'
      ? Number(liveItem.priceUsd) || activeCatalogMeta?.usd || null
      : Number(liveItem.price) || activeCatalogMeta?.idr || null
    : activeCatalogMeta
      ? lang === 'en'
        ? activeCatalogMeta.usd
        : activeCatalogMeta.idr
      : null
  const activeStrikePrice = computeStrikeThrough(activeBasePrice, lang)
  const activeDeliverables =
    activeCatalogMeta?.deliverables || activeSolution.deliverables || []
  const activeAddons = isWeb ? WEB_ADDONS : MOBILE_ADDONS

  const selectedAddons = useMemo(
    () =>
      !isCustomPackage
        ? activeAddons.filter((addon) => selectedAddonCodes.includes(addon.code))
        : [],
    [isCustomPackage, activeAddons, selectedAddonCodes],
  )

  const serviceCategoryLabel = isWeb
    ? lang === 'id'
      ? 'Web Development'
      : 'Web Development'
    : lang === 'id'
      ? 'Mobile App Development (iOS & Android)'
      : 'Mobile App Development (iOS & Android)'

  const whatsappUrl = buildPackageWhatsAppUrl({
    serviceCategory: serviceCategoryLabel,
    packageName: pickLocale(activeSolution.name, lang),
    basePrice: activeBasePrice,
    selectedAddons,
    lang,
    whatsappNumber: publicProfile.whatsappNumber,
    studioName: publicProfile.studioName,
  })

  return (
    <section
      id="service-catalog"
      ref={catalogSectionRef}
      className="relative scroll-mt-24 py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[92rem] px-5 sm:px-8 lg:px-12">
        {/* Clean Header + Minimal Filter Tabs */}
        <div
          data-srv-reveal
          className="mb-10 flex flex-col justify-between gap-6 border-b border-forest/10 pb-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <h2 className="font-user-heading text-3xl font-bold leading-[1.12] tracking-tight text-forest sm:text-4xl">
              {isWeb
                ? lang === 'id'
                  ? 'Pilihan Paket Website'
                  : 'Website Packages'
                : lang === 'id'
                  ? 'Pilihan Solusi Aplikasi Mobile'
                  : 'Mobile App Solutions'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-forest/65 sm:text-base">
              {isWeb
                ? lang === 'id'
                  ? 'Pilih paket di sebelah kiri untuk melihat pratinjau tampilan, harga, dan rincian hasil kerja.'
                  : 'Select a package on the left to inspect pricing, preview, and deliverables.'
                : lang === 'id'
                  ? 'Pilih paket aplikasi di sebelah kiri untuk melihat pratinjau tampilan, harga, dan rincian hasil kerja.'
                  : 'Select a mobile app package on the left to inspect pricing, preview, and deliverables.'}
            </p>
          </div>

          {/* Flat Minimal Filter Tabs */}
          <div className="flex items-center gap-6">
            {filterTabs.map((tab) => {
              const isActive = tierFilter === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setTierFilter(tab.value)
                    const nextList =
                      tab.value === 'all'
                        ? solutions
                        : solutions.filter((s) => s.tierType === tab.value)
                    if (nextList.length > 0 && !nextList.some((s) => s.id === selectedId)) {
                      setSelectedId(nextList[0].id)
                    }
                  }}
                  className={cn(
                    'relative cursor-pointer pb-2 text-sm font-semibold transition-colors',
                    isActive
                      ? 'text-forest'
                      : 'text-forest/45 hover:text-forest/80',
                  )}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-forest"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Interactive Split Studio: Left Sticky Package List (5 cols) | Right Configurator Card (7 cols) */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Clean Sticky Selector Cards */}
          <div
            role="tablist"
            aria-label={pickLocale(pillar.title, lang)}
            className="flex flex-col gap-2.5 lg:sticky lg:top-28 lg:col-span-5"
          >
            {visibleSolutions.map((solution) => {
              const isSelected = solution.id === activeSolution.id

              return (
                <button
                  key={solution.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectSolution(solution.id)}
                  className={cn(
                    'group relative flex w-full cursor-pointer flex-col rounded-2xl px-5 py-4 text-left transition-[background-color,border-color,box-shadow] duration-200',
                    isSelected
                      ? 'border border-forest/20 bg-white shadow-md shadow-forest/[0.05]'
                      : 'border border-transparent bg-paper/55 hover:border-forest/10 hover:bg-white/80',
                  )}
                >
                  <h3
                    className={cn(
                      'font-user-heading text-base font-bold leading-snug sm:text-[1.0625rem]',
                      isSelected
                        ? 'text-forest'
                        : 'text-forest/80 group-hover:text-forest',
                    )}
                  >
                    {pickLocale(solution.name, lang)}
                  </h3>

                  {isSelected && (
                    <p className="mt-2.5 border-t border-forest/[0.07] pt-2.5 text-xs leading-relaxed text-forest/65 sm:text-sm">
                      {pickLocale(solution.tagline, lang)}
                    </p>
                  )}
                </button>
              )
            })}
          </div>

          {/* Right Column: MacBook / Mobile Showcase + Pricing + Deliverables + Optional Add-ons + CTA */}
          <div
            ref={detailRef}
            className="scroll-mt-24 lg:col-span-7"
          >
            <div className="overflow-hidden rounded-[2rem] border border-forest/10 bg-white p-6 shadow-xl shadow-forest/[0.04] sm:p-8">
              {/* Top Header: Package Title + Prominent Pricing (Strike-through + Actual) */}
              <div className="mb-6 flex flex-col justify-between gap-4 border-b border-forest/10 pb-5 sm:flex-row sm:items-end sm:gap-6">
                <div className="min-w-0 flex-1">
                  <h3 className="font-user-heading text-xl font-bold leading-snug tracking-tight text-forest sm:text-2xl">
                    {pickLocale(activeSolution.name, lang)}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-forest/55 tabular-nums sm:text-sm">
                    {t('servicePage.timelineLabel')}: {pickLocale(activeSolution.timeline, lang)}
                  </p>
                </div>

                {activeBasePrice && activeStrikePrice ? (
                  <div className="shrink-0 text-left sm:text-right tabular-nums">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-forest/50">
                      {lang === 'id' ? 'Mulai dari' : 'Start from'}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 sm:flex-nowrap sm:justify-end">
                      <span className="whitespace-nowrap text-sm font-medium text-forest/40 line-through">
                        {formatPackagePrice(activeStrikePrice, lang)}
                      </span>
                      <span className="whitespace-nowrap font-user-heading text-2xl font-bold tracking-tight text-forest sm:text-[1.75rem]">
                        {formatPackagePrice(activeBasePrice, lang)}
                      </span>
                    </div>
                    <p className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-forest/50 sm:text-xs">
                      {lang === 'id'
                        ? 'Estimasi awal · Sesuai kebutuhan'
                        : 'Estimated rate · Subject to scope'}
                    </p>
                  </div>
                ) : isCustomPackage ? (
                  <div className="shrink-0 text-left sm:text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-forest/50">
                      {lang === 'id' ? 'Harga Kustom' : 'Custom Pricing'}
                    </p>
                    <p className="mt-0.5 whitespace-nowrap font-user-heading text-2xl font-bold tracking-tight text-forest sm:text-[1.75rem]">
                      {lang === 'id' ? 'Diskusikan Bersama' : 'Talk With Us'}
                    </p>
                    <p className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-forest/50 sm:text-xs">
                      {lang === 'id'
                        ? 'Menyesuaikan ruang lingkup proyek'
                        : 'Tailored to your project scope'}
                    </p>
                  </div>
                ) : null}
              </div>

              {/* Clean Single-Focus Device Stage (MacBook for Web; IphoneSwipper 3-Phone Carousel for Mobile) */}
              <div
                className={cn(
                  'relative flex items-center justify-center overflow-hidden rounded-2xl border border-forest/[0.08] bg-linear-to-b from-paper/90 via-white to-paper/60',
                  isWeb
                    ? 'min-h-[290px] px-4 pt-12 pb-8 sm:min-h-[370px] sm:px-8 sm:pt-14 sm:pb-10'
                    : 'min-h-[330px] items-end px-3 pt-12 pb-0 sm:min-h-[400px] sm:px-6 sm:pt-14',
                )}
              >
                {!isCustomPackage && (
                  <span className="pointer-events-none absolute top-3.5 left-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white/90 px-3 py-1 text-[11px] font-semibold text-forest/75 shadow-2xs backdrop-blur-xs">
                    <span className="size-1.5 rounded-full bg-lime-500" aria-hidden="true" />
                    <span>{lang === 'id' ? 'Contoh Hasil' : 'Example Preview'}</span>
                  </span>
                )}

                {isWeb && webVideos.length > 1 && (
                  <div className="absolute top-3 right-4 z-20 flex items-center gap-1 rounded-full border border-forest/15 bg-white/95 p-1 shadow-xs backdrop-blur-xs">
                    <button
                      type="button"
                      onClick={handlePrevVideo}
                      aria-label={lang === 'id' ? 'Contoh sebelumnya' : 'Previous preview'}
                      className="flex size-6 cursor-pointer items-center justify-center rounded-full text-forest transition hover:bg-forest/10 active:scale-95"
                    >
                      <ChevronLeft className="size-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-1.5 text-[11px] font-semibold text-forest/70 tabular-nums">
                      {safeVideoIndex + 1} / {webVideos.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextVideo}
                      aria-label={lang === 'id' ? 'Contoh berikutnya' : 'Next preview'}
                      className="flex size-6 cursor-pointer items-center justify-center rounded-full text-forest transition hover:bg-forest/10 active:scale-95"
                    >
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-16 bottom-2 h-28 rounded-full bg-emerald-200/30 blur-3xl"
                />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeSolution.id}-${activeWebVideo?.src || 'static'}`}
                    initial={{ opacity: 0, y: 10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.985 }}
                    transition={{ duration: 0.24, ease: 'easeOut' }}
                    className="relative z-10 flex w-full items-center justify-center"
                  >
                    {isWeb ? (
                      activeWebVideo ? (
                        <MacVideoMockup
                          videoSrc={activeWebVideo.src}
                          poster={webScreen.desktop}
                          size="md"
                          variant="macbook-air"
                          color="starlight"
                        />
                      ) : (
                        <MacbookPro
                          src={webScreen.desktop}
                          width="100%"
                          height="auto"
                          viewBox="0 0 650 400"
                          className="h-auto w-full max-w-[520px] drop-shadow-[0_20px_35px_rgba(15,47,36,0.18)]"
                        />
                      )
                    ) : (
                      <div className="relative w-full">
                        <IphoneSwipper
                          images={mobileSlides}
                          compact
                          className="h-[300px] sm:h-[360px] pt-4"
                        />
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Concise Summary, Full Deliverables from cataloguePricelist.json & Direct WhatsApp CTA */}
              <div className="mt-6">
                <p className="text-sm leading-relaxed text-forest/75 sm:text-[15px]">
                  {pickLocale(activeSolution.outcomeSummary, lang)}
                </p>

                <div className="mt-5 border-t border-forest/10 pt-5">
                  <p className="mb-3.5 text-xs font-bold uppercase tracking-wider text-forest/55">
                    {isCustomPackage
                      ? lang === 'id'
                        ? 'Yang bisa kami sesuaikan untuk proyek Anda'
                        : 'What we can tailor for your project'
                      : lang === 'id'
                        ? 'Yang akan Anda dapatkan di paket ini'
                        : "What's included in this package"}
                  </p>
                  <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                    {activeDeliverables.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs font-medium leading-snug text-forest/85 sm:text-[13.5px]"
                      >
                        <Check className="mt-0.5 size-4 shrink-0 text-emerald-700 stroke-[2.5]" aria-hidden="true" />
                        <span>{pickLocale(item, lang)}</span>
                      </li>
                    ))}
                  </ul>

                  {activeCatalogMeta?.renewal && (
                    <p className="mt-4 text-xs font-medium text-forest/55 sm:text-[13px]">
                      <span className="font-semibold text-forest/75">
                        {lang === 'id' ? 'Estimasi perpanjangan tahunan:' : 'Annual renewal:'}
                      </span>{' '}
                      {pickLocale(activeCatalogMeta.renewal, lang)}
                    </p>
                  )}
                </div>

                {/* Integrated Optional Add-ons right before the CTA (Package -> Deliverables -> Add-ons -> CTA) */}
                {!isCustomPackage && (
                  <div className="mt-6 border-t border-forest/10 pt-5">
                    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-forest/55">
                          {lang === 'id' ? 'Layanan Tambahan (Opsional)' : 'Optional Add-ons'}
                        </p>
                        <p className="mt-0.5 text-xs text-forest/55">
                          {isWeb
                            ? lang === 'id'
                              ? 'Domain & hosting ditagihkan terpisah. Pilih add-on jika ingin disertakan ke WhatsApp.'
                              : 'Domain & hosting are billed separately. Select any add-ons to include in your inquiry.'
                            : lang === 'id'
                              ? 'Biaya akun Google Play & Apple Developer dibayar langsung ke akun klien. Pilih add-on jika ingin disertakan ke WhatsApp.'
                              : 'Google Play & Apple Developer fees are billed directly to your account. Select any add-ons to include in your inquiry.'}
                        </p>
                      </div>

                      {selectedAddonCodes.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedAddonCodes([])}
                          className="cursor-pointer text-xs font-semibold text-forest/55 underline underline-offset-4 transition-colors hover:text-forest"
                        >
                          {lang === 'id' ? 'Reset' : 'Clear'}
                        </button>
                      )}
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-forest/10 bg-paper/40 divide-y divide-forest/[0.08]">
                      {activeAddons.map((addon) => {
                        const isSelected = selectedAddonCodes.includes(addon.code)
                        const isPercent = typeof addon.percentDiscount === 'number'
                        const price = lang === 'en' ? addon.usd : addon.idr
                        const cycleText = pickLocale(addon.cycle, lang)

                        return (
                          <button
                            key={addon.code}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => toggleAddon(addon.code)}
                            className={cn(
                              'group flex w-full cursor-pointer items-start justify-between gap-4 px-4 py-3 text-left transition-colors duration-150 sm:items-center',
                              isSelected
                                ? 'bg-white'
                                : 'hover:bg-white/75',
                            )}
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                                  isSelected
                                    ? 'border-forest bg-forest text-lime-400'
                                    : 'border-forest/20 bg-white text-forest/40 group-hover:border-forest/40 group-hover:text-forest',
                                )}
                              >
                                {isSelected ? (
                                  <Check className="size-3 stroke-[2.75]" />
                                ) : (
                                  <Plus className="size-3 stroke-[2.25]" />
                                )}
                              </span>

                              <div className="min-w-0">
                                <p className="text-xs font-semibold leading-snug text-forest sm:text-[13.5px]">
                                  {pickLocale(addon.name, lang)}
                                </p>
                                <p className="mt-0.5 text-[11.5px] leading-snug text-forest/55">
                                  {pickLocale(addon.summary, lang)}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 text-right tabular-nums">
                              <span className="whitespace-nowrap text-xs font-bold text-forest sm:text-[13.5px]">
                                {isPercent
                                  ? `${addon.percentDiscount}%`
                                  : formatPackagePrice(price, lang)}
                              </span>
                              <span className="block whitespace-nowrap text-[11px] font-medium text-forest/50 sm:inline sm:ml-1">
                                {cycleText.startsWith('/') ? cycleText : `· ${cycleText}`}
                              </span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-6 border-t border-forest/10 pt-6">
                  <PillButton
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {isCustomPackage
                      ? lang === 'id'
                        ? 'Diskusi Proyek Anda'
                        : 'Talk With Us'
                      : selectedAddons.length > 0
                        ? lang === 'id'
                          ? `Tanyakan Paket + ${selectedAddons.length} Add-on`
                          : `Ask About Package + ${selectedAddons.length} Add-on${selectedAddons.length > 1 ? 's' : ''}`
                        : t('servicePage.consultPackageCta')}
                  </PillButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
