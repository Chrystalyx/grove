export const unsplash = (id, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

/**
 * Centralized Mockup Asset Configuration for #services, #service-web, and #service-mobile.
 * Replace these placeholder paths with your own WebP assets when ready:
 * - StudioDisplay / SafariMockup (16:9)   -> 1600 x 900 px (or 1920 x 1080 px)
 * - MacbookPro / MacbookSwipper (15.5:10) -> 1548 x 1000 px (or 1440 x 930 px)
 * - IpadMockup (4:3)                      -> 1600 x 1200 px
 * - IphoneSwipper / IphoneMockup / Iphone16Pro (9:19.5) -> 780 x 1690 px (or 1179 x 2556 px)
 */
export const SERVICE_MOCKUP_CONFIG = {
  overview: {
    heroMacbook: '/assets/service/Dashboard.webp', // 1548 x 1000 px (MacbookPro)
    heroIphone: unsplash('1616469829941-c7200edec809', 800), // 780 x 1690 px (Iphone16Pro)
  },
  web: {
    // Hero: MacMockup (StudioDisplay — 1600 x 900 px)
    heroStudioDisplay: '/assets/service/Dashboard.webp',
    // Overview Pillar & Interactive Swipper: MacbookSwipper (1548 x 1000 px)
    macbookSlides: [
      {
        src: '/assets/service/Dashboard.webp',
        alt: 'Business Analytics & CMS Dashboard',
      },
      {
        src: unsplash('1460925895917-afdab827c52f', 1500),
        alt: 'Corporate Web Platform Interface',
      },
      {
        src: unsplash('1547658719-da2b51169166', 1500),
        alt: 'Modern Responsive Landing Page',
      },
      {
        src: unsplash('1551288049-bebda4e38f71', 1500),
        alt: 'Real-Time Operations Web Portal',
      },
    ],
    // Spotlight Multi-Device Responsive Stage: SafariMockup (1600x900) + IpadMockup (1600x1200)
    spotlightSafari: '/assets/service/Dashboard.webp',
    spotlightSafariUrl: 'grovelabs.id',
    spotlightIpad: unsplash('1460925895917-afdab827c52f', 1600),
    // Per-package preview videos/images inside Catalog Explorer (MacVideoMockup / MacbookPro)
    packageScreens: {
      'web-landing-static': {
        videos: [
          {
            src: '/assets/service/Purrsona_Showcase_1440x900.mp4',
            label: 'GroveCats',
          },
          {
            src: '/assets/service/SmartWatch_Showcase_1440x900.mp4',
            label: 'GroveWatch',
          },
        ],
        desktop: '/assets/service/Dashboard.webp',
        tablet: unsplash('1547658719-da2b51169166', 1200),
        url: 'grovelabs.id/launch',
      },
      'web-landing-cms': {
        videos: [
          {
            src: '/assets/service/AURORA_Showcase_1440x900.mp4',
            label: 'GroveToGlow',
          },
        ],
        desktop: unsplash('1542744173-8e7e53415bb0', 1600),
        tablet: '/assets/service/Dashboard.webp',
        url: 'grovelabs.id/promo-cms',
      },
      'web-profile-static': {
        videos: [
          {
            src: '/assets/service/STRUCTURA_Showcase_1440x900.mp4',
            label: 'GroveBuilds',
          },
        ],
        desktop: unsplash('1460925895917-afdab827c52f', 1600),
        tablet: unsplash('1497215728101-856f4ea42174', 1200),
        url: 'grovelabs.id/company',
      },
      'web-profile-cms': {
        videos: [
          {
            src: '/assets/service/CreativeGroove_Showcase_1440x900.mp4',
            label: 'Creative Groove',
          },
        ],
        desktop: '/assets/service/Dashboard.webp',
        tablet: unsplash('1460925895917-afdab827c52f', 1200),
        url: 'grovelabs.id/profile-cms',
      },
      'web-corporate-static': {
        videos: [
          {
            src: '/assets/service/PIXOR_Showcase_1440x900.mp4',
            label: 'GroveVisual',
          },
        ],
        desktop: unsplash('1497215728101-856f4ea42174', 1600),
        tablet: '/assets/service/Dashboard.webp',
        url: 'grovelabs.id/enterprise',
      },
      'web-corporate-cms': {
        videos: [
          {
            src: '/assets/service/Vpay_Showcase_1440x900.mp4',
            label: 'GroveTech',
          },
        ],
        desktop: unsplash('1551288049-bebda4e38f71', 1600),
        tablet: '/assets/service/Dashboard.webp',
        url: 'grovelabs.id/portal',
      },
      'web-ecommerce-catalog': {
        videos: [
          {
            src: '/assets/service/CatalogSneakers_Showcase_1440x900.mp4',
            label: 'Sneakers Store',
          },
          {
            src: '/assets/service/GroveFurniture_Showcase_1440x900.mp4',
            label: 'Furniture Store',
          },
          {
            src: '/assets/service/GroveClothes_Showcase_1440x900.mp4',
            label: 'Fashion Store',
          },
        ],
        desktop: '/assets/service/Dashboard.webp',
        tablet: unsplash('1556742049-0cfed4f6a45d', 1200),
        url: 'grovelabs.id/store',
      },
      'web-system-inventory': {
        videos: [
          {
            src: '/assets/service/Grove_WMS_Showcase_1440x900.mp4',
            label: 'WMS',
          },
        ],
        desktop: '/assets/service/Dashboard.webp',
        tablet: '/assets/service/Dashboard.webp',
        url: 'grovelabs.id/inventory',
      },
      'web-system-hris': {
        videos: [
          {
            src: '/assets/service/Zenwork_Cinematic_1440x900.mp4',
            label: 'HRIS',
          },
        ],
        desktop: '/assets/service/Custom_Website.png',
        tablet: '/assets/service/Custom_Website.png',
        url: 'grovelabs.id/hris',
      },
      'web-system-finance': {
        videos: [
          {
            src: '/assets/service/Finexy_Cinematic_1440x900.mp4',
            label: 'Finance',
          },
        ],
        desktop: '/assets/service/Dashboard.webp',
        tablet: '/assets/service/Dashboard.webp',
        url: 'grovelabs.id/finance',
      },
      'web-system-erp': {
        videos: [
          {
            src: '/assets/service/SignalDesk_Cinematic_1440x900.mp4',
            label: 'Mini-ERP',
          },
        ],
        desktop: '/assets/service/Custom_Website.png',
        tablet: '/assets/service/Custom_Website.png',
        url: 'grovelabs.id/erp',
      },
      'web-custom': {
        desktop: '/assets/service/Custom_Website.png',
        tablet: '/assets/service/Custom_Website.png',
        url: 'grovelabs.id/custom',
      },
    },
  },
  mobile: {
    // Hero & Overview Pillar: IphoneSwipper (3-Phone Stacked Carousel — 780 x 1690 px)
    swipperSlides: [
      {
        src: unsplash('1616469829941-c7200edec809', 800),
        alt: 'Mobile Booking & Wallet App',
      },
      {
        src: unsplash('1551288049-bebda4e38f71', 800),
        alt: 'Executive Mobile Analytics App',
      },
      {
        src: unsplash('1555774698-0b77e0d5fac6', 800),
        alt: 'Customer Store & Catalog App',
      },
      {
        src: unsplash('1512941937669-90a1b58e7e9c', 800),
        alt: 'Field Operations & Notification App',
      },
    ],
    // Spotlight Interactive Full Frame: IphoneMockup (PhoneMockupBasic — 780 x 1690 px)
    spotlightCarousel: [
      {
        src: unsplash('1616469829941-c7200edec809', 800),
        alt: 'Home Screen Customer Experience',
      },
      {
        src: unsplash('1556742049-0cfed4f6a45d', 800),
        alt: 'Instant Push Notification Flow',
      },
      {
        src: unsplash('1512941937669-90a1b58e7e9c', 800),
        alt: 'Offline-Ready Field App',
      },
    ],
    // Per-solution 3-phone slides inside Mobile Catalog Explorer (IphoneSwipper — 780 x 1690 px)
    packageScreens: {
      'mobile-catalog-whatsapp': {
        slides: [
          { src: unsplash('1555774698-0b77e0d5fac6', 800), alt: 'Catalog & Order Home' },
          { src: unsplash('1556742049-0cfed4f6a45d', 800), alt: 'Product Variants & Cart' },
          { src: unsplash('1616469829941-c7200edec809', 800), alt: 'WhatsApp Checkout Flow' },
        ],
      },
      'mobile-loyalty-member': {
        slides: [
          { src: unsplash('1556742049-0cfed4f6a45d', 800), alt: 'Digital Member QR Card' },
          { src: unsplash('1616469829941-c7200edec809', 800), alt: 'Points & Voucher Redemption' },
          { src: unsplash('1512941937669-90a1b58e7e9c', 800), alt: 'Promo Feed & Campaigns' },
        ],
      },
      'mobile-booking-appointment': {
        slides: [
          { src: unsplash('1616469829941-c7200edec809', 800), alt: 'Service & Slot Picker' },
          { src: unsplash('1512941937669-90a1b58e7e9c', 800), alt: 'QRIS & VA Payment Flow' },
          { src: unsplash('1556742049-0cfed4f6a45d', 800), alt: 'Automated Booking Reminders' },
        ],
      },
      'mobile-commerce-checkout': {
        slides: [
          { src: unsplash('1555774698-0b77e0d5fac6', 800), alt: 'Mobile Storefront & Filters' },
          { src: unsplash('1556742049-0cfed4f6a45d', 800), alt: 'Automated Checkout & Shipping' },
          { src: unsplash('1551288049-bebda4e38f71', 800), alt: 'In-App Order Tracking' },
        ],
      },
      'mobile-field-ops-hris': {
        slides: [
          { src: unsplash('1512941937669-90a1b58e7e9c', 800), alt: 'GPS Check-In & Attendance' },
          { src: unsplash('1551288049-bebda4e38f71', 800), alt: 'Field Inspection & Photo Proof' },
          { src: unsplash('1616469829941-c7200edec809', 800), alt: 'Supervisor Approvals & Logs' },
        ],
      },
      'mobile-marketplace-tracking': {
        slides: [
          { src: unsplash('1551288049-bebda4e38f71', 800), alt: 'Multi-Role Marketplace Home' },
          { src: unsplash('1512941937669-90a1b58e7e9c', 800), alt: 'Live Map & Driver Tracking' },
          { src: unsplash('1555774698-0b77e0d5fac6', 800), alt: 'Partner Payouts & Console' },
        ],
      },
      'mobile-custom': {
        slides: [
          { src: unsplash('1616469829941-c7200edec809', 800), alt: 'Custom Mobile Architecture' },
          { src: unsplash('1551288049-bebda4e38f71', 800), alt: 'Tailored Enterprise Workflows' },
          { src: unsplash('1555774698-0b77e0d5fac6', 800), alt: 'Cross-Platform Native UX' },
        ],
      },
    },
  },
};

export const HERO_SHOWCASE = {
  overview: {
    mainImage: unsplash('1522071820081-009f0129c71c', 1200),
    secondaryImage: unsplash('1551434678-e076c223a692', 900),
    caption: {
      id: 'Website bisnis, redesign website lama, dan aplikasi mobile Android/iOS yang dirancang cepat, ramah SEO, dan mudah dikelola.',
      en: 'Business websites, website redesigns, and Android/iOS mobile apps engineered to load fast, rank cleanly, and convert.',
    },
    stats: [
      {
        value: '1–8',
        unit: { id: 'Minggu', en: 'Weeks' },
        label: { id: 'Estimasi pengerjaan terukur', en: 'Measured delivery timeline' },
      },
      {
        value: '100%',
        unit: { id: 'Hak Milik', en: 'Ownership' },
        label: { id: 'Website, kode & akses penuh milik Anda', en: 'Full website, code & access ownership' },
      },
    ],
  },
  web: {
    mainImage: unsplash('1460925895917-afdab827c52f', 1200),
    secondaryImage: unsplash('1551288049-bebda4e38f71', 900),
    caption: {
      id: 'Mulai dari landing page statis, company profile 2–5 halaman, hingga website korporat 6–10 halaman lengkap dengan CMS—tersedia juga untuk redesign website lama.',
      en: 'From static landing pages and 2–5 page company profiles to 6–10 page corporate websites with CMS—also available for existing website redesigns.',
    },
    stats: [
      {
        value: '6',
        unit: { id: 'Pilihan Paket', en: 'Packages' },
        label: { id: 'Statis & CMS sesuai skala bisnis', en: 'Static & CMS tiers for every stage' },
      },
      {
        value: 'SEO',
        unit: { id: 'Siap Google', en: 'Ready' },
        label: { id: 'Struktur rapi & loading cepat di HP', en: 'Clean structure & fast mobile speed' },
      },
    ],
  },
  mobile: {
    mainImage: unsplash('1512941937669-90a1b58e7e9c', 1200),
    secondaryImage: unsplash('1556742049-0cfed4f6a45d', 900),
    caption: {
      id: 'Aplikasi Android & iPhone untuk pemesanan, toko online, membership loyalitas, operasional lapangan, hingga pantauan bisnis pemilik.',
      en: 'Android & iPhone apps for bookings, mobile stores, loyalty programs, field operations, and real-time business monitoring.',
    },
    stats: [
      {
        value: 'iOS &',
        unit: { id: 'Android', en: 'Android' },
        label: { id: 'Siap tayang di App Store & Play Store', en: 'Ready for App Store & Play Store' },
      },
      {
        value: '6',
        unit: { id: 'Solusi App', en: 'App Solutions' },
        label: { id: 'Dirancang sesuai alur bisnis nyata', en: 'Built around real business workflows' },
      },
    ],
  },
};

export const SERVICE_PILLARS = {
  web: {
    id: 'web',
    index: '01',
    route: '#service-web',
    badge: {
      id: 'Layanan 01 · Web Development & Redesign',
      en: 'Service 01 · Web Development & Redesign',
    },
    title: {
      id: 'Web Development',
      en: 'Web Development',
    },
    subtitle: {
      id: 'Landing Page, Company Profile, Website Korporat (Statis & CMS) & Redesign Website',
      en: 'Landing Pages, Company Profiles, Corporate Websites (Static & CMS) & Website Redesign',
    },
    heroImage: unsplash('1460925895917-afdab827c52f', 1200),
    contextPhoto: unsplash('1552664730-d307ca884978', 900),
    description: {
      id: 'Pilih paket website yang paling pas dengan kebutuhan usaha Anda—mulai dari landing page fokus konversi, company profile 2–5 halaman, hingga website korporat 6–10 halaman dengan CMS. Sudah punya website lama? Kami juga melayani redesign total agar tampil lebih modern, cepat, dan ramah SEO.',
      en: 'Choose the exact website tier your business needs—from conversion-focused landing pages and 2–5 page company profiles to 6–10 page corporate websites with CMS. Already have a site? We also redesign existing websites to look modern, load faster, and rank better.',
    },
    plainSummary: {
      id: 'Ringan dibuka di HP maupun laptop, struktur SEO rapi untuk Google, dan tersedia opsi CMS agar tim Anda bebas update konten sendiri.',
      en: 'Fast on both phones and laptops, clean SEO foundations for Google, and optional CMS so your team can update content anytime.',
    },
    mockupUrl: 'grovelabs.id/services/web-development',
    mockupImage: unsplash('1460925895917-afdab827c52f', 1200),
    visualHighlights: [
      {
        title: {
          id: 'Siap untuk Pembuatan Baru Maupun Redesign',
          en: 'Built for New Launches & Website Redesigns',
        },
        description: {
          id: 'Baik membangun dari nol maupun merombak website lama agar lebih modern, cepat di HP, dan lebih meyakinkan di mata calon klien.',
          en: 'Whether launching from scratch or revamping an outdated site for speed, modern UI/UX, and higher visitor trust.',
        },
        image: unsplash('1497215728101-856f4ea42174', 800),
      },
      {
        title: {
          id: 'Struktur SEO & Kecepatan Teroptimasi',
          en: 'SEO-Ready Structure & Fast Core Web Vitals',
        },
        description: {
          id: 'Heading, metadata, sitemap, dan kompresi gambar disusun sesuai standar SEO agar layanan Anda lebih mudah ditemukan di Google.',
          en: 'Semantic headings, metadata, sitemap, and optimized media engineered so your business ranks clearly on Google.',
        },
        image: unsplash('1551288049-bebda4e38f71', 800),
      },
      {
        title: {
          id: 'Fleksibel: Ringan Statis atau Bebas Edit via CMS',
          en: 'Flexible: Ultra-Fast Static or Editable via CMS',
        },
        description: {
          id: 'Pilih versi statis untuk biaya hemat dan performa instan, atau versi + CMS jika Anda rutin memperbarui promo, layanan, dan artikel.',
          en: 'Pick static for maximum speed and lean cost, or + CMS whenever your team regularly updates promos, services, or articles.',
        },
        image: unsplash('1542744173-8e7e53415bb0', 800),
      },
    ],
    idealForList: [
      {
        id: 'Bisnis yang ingin segera online lewat landing page atau company profile profesional yang langsung mengarah ke WhatsApp.',
        en: 'Businesses launching quickly with a professional landing page or company profile wired directly to WhatsApp.',
      },
      {
        id: 'Perusahaan dengan website lama yang lambat, kurang rapi di HP, dan ingin di-redesign agar lebih kredibel serta ramah SEO.',
        en: 'Companies with outdated, slow websites ready for a full redesign that boosts credibility and search visibility.',
      },
      {
        id: 'Tim marketing yang butuh panel CMS praktis untuk memperbarui teks, foto, portofolio, maupun artikel blog tanpa koding.',
        en: 'Marketing teams that want an intuitive CMS to update copy, photos, case studies, and blog posts without coding.',
      },
    ],
    solutions: [
      {
        id: 'web-landing-static',
        code: 'WEB-01',
        scopeBadge: { id: '1 Halaman · Statis', en: '1 Page · Static' },
        tierType: 'static',
        name: {
          id: 'Landing Page Statis',
          en: 'Static Landing Page',
        },
        tagline: {
          id: 'Satu halaman fokus konversi untuk promosi produk, jasa unggulan, atau kampanye iklan yang langsung mengarahkan pengunjung ke WhatsApp.',
          en: 'A single conversion-focused page built for product launches, featured services, or ad campaigns driving direct WhatsApp leads.',
        },
        bestFor: {
          id: 'UMKM, peluncuran produk baru, kampanye Meta/Google Ads, event, dan bisnis jasa yang butuh halaman penawaran super cepat.',
          en: 'SMBs, new product launches, Meta/Google Ads campaigns, events, and service businesses needing a fast sales page.',
        },
        timeline: { id: '2 – 4 Hari Kerja', en: '2 – 4 Business Days' },
        startingTier: { id: 'Paling Cepat & Ringan', en: 'Fastest & Leanest Launch' },
        image: unsplash('1460925895917-afdab827c52f', 1200),
        secondaryImage: unsplash('1551288049-bebda4e38f71', 800),
        outcomeSummary: {
          id: 'Pengunjung dari iklan atau bio media sosial langsung memahami penawaran Anda dalam hitungan detik dan menghubungi tim sales lewat tombol CTA WhatsApp.',
          en: 'Visitors from ads or social bios grasp your offer within seconds and reach your sales team through clear WhatsApp CTAs.',
        },
        highlights: [
          {
            title: { id: 'Copywriting & Alur Konversi Terstruktur', en: 'Conversion-Focused Page Flow' },
            desc: {
              id: 'Susunan hero, keunggulan, bukti testimoni, FAQ, dan tombol WhatsApp dirancang untuk memaksimalkan klik calon pembeli.',
              en: 'Hero, value props, social proof, FAQ, and WhatsApp CTA arranged to maximize prospect inquiries.',
            },
          },
          {
            title: { id: 'Loading Super Cepat & Mobile-First', en: 'Sub-Second Speed & Mobile-First' },
            desc: {
              id: 'Tanpa beban skrip berlebih sehingga nyaman dibuka dari HP bahkan pada koneksi seluler standar.',
              en: 'Zero heavy bloat so it opens smoothly on mobile phones even over standard cellular connections.',
            },
          },
          {
            title: { id: 'On-Page SEO & Meta Sharing Siap Pakai', en: 'On-Page SEO & Social Meta Ready' },
            desc: {
              id: 'Dilengkapi title, meta description, Open Graph, dan struktur heading rapi saat dibagikan di WhatsApp atau dicari di Google.',
              en: 'Configured with title tags, meta descriptions, Open Graph previews, and clean semantic headings.',
            },
          },
          {
            title: { id: 'Tersedia untuk Redesign Landing Page Lama', en: 'Available for Existing Page Redesign' },
            desc: {
              id: 'Sudah punya halaman promosi lama yang kurang menarik? Kami rombak ulang tampilan dan performanya menjadi jauh lebih modern.',
              en: 'Already have an underperforming promo page? We overhaul its visuals and speed into a modern converter.',
            },
          },
        ],
        deliverables: [
          { id: '1 halaman landing page responsif (HP & Desktop)', en: '1 responsive landing page (Mobile & Desktop)' },
          { id: 'Integrasi tombol WhatsApp & formulir prospek', en: 'WhatsApp CTA & lead form integration' },
          { id: 'Setup domain, SSL HTTPS, SEO dasar & serah terima penuh', en: 'Domain, HTTPS SSL, core SEO & full handover' },
        ],
      },
      {
        id: 'web-landing-cms',
        code: 'WEB-02',
        scopeBadge: { id: '1 Halaman · + CMS', en: '1 Page · + CMS' },
        tierType: 'cms',
        name: {
          id: 'Landing Page + CMS',
          en: 'Landing Page + CMS',
        },
        tagline: {
          id: 'Landing page berkonversi tinggi yang dilengkapi panel admin agar Anda bebas mengganti promo, harga, banner, dan FAQ sendiri kapan saja.',
          en: 'A high-converting landing page backed by an easy admin panel so you can update promos, pricing, banners, and FAQs anytime.',
        },
        bestFor: {
          id: 'Brand dengan promo berkala, kursus/webinar, klinik, dan bisnis yang sering memperbarui harga atau testimoni tanpa menunggu developer.',
          en: 'Brands running seasonal promos, courses, clinics, and teams that frequently update pricing or testimonials.',
        },
        timeline: { id: '3 – 5 Hari Kerja', en: '3 – 5 Business Days' },
        startingTier: { id: 'Bebas Update Promo Sendiri', en: 'Self-Editable Promotions' },
        image: unsplash('1542744173-8e7e53415bb0', 1200),
        secondaryImage: unsplash('1552664730-d307ca884978', 800),
        outcomeSummary: {
          id: 'Tim marketing cukup login ke dashboard admin untuk mengganti banner promo, daftar harga, atau testimoni terbaru dalam hitungan menit.',
          en: 'Your marketing team simply logs into the admin dashboard to refresh promo banners, pricing, or testimonials in minutes.',
        },
        highlights: [
          {
            title: { id: 'Dashboard CMS Khusus Tanpa Ribet', en: 'Clean, Purpose-Built CMS Panel' },
            desc: {
              id: 'Ubah headline, gambar hero, daftar paket, testimoni, dan FAQ semudah mengisi formulir tanpa risiko merusak layout.',
              en: 'Edit headlines, hero images, package lists, testimonials, and FAQs like a simple form without breaking layout.',
            },
          },
          {
            title: { id: 'Struktur SEO & Preview Link Dinamis', en: 'Dynamic SEO & Link Previews' },
            desc: {
              id: 'Judul halaman dan deskripsi SEO tetap rapi setiap kali Anda meluncurkan penawaran atau kampanye musiman baru.',
              en: 'Keep page titles and search descriptions sharp every time you launch a new seasonal offer.',
            },
          },
          {
            title: { id: 'Integrasi WhatsApp & Pelacakan Klik', en: 'WhatsApp Routing & Conversion Ready' },
            desc: {
              id: 'Siap dipasangi Google Analytics atau Meta Pixel untuk memantau efektivitas setiap kampanye iklan.',
              en: 'Ready for Google Analytics or Meta Pixel tracking so you can measure every campaign’s ROI.',
            },
          },
          {
            title: { id: 'Cocok untuk Upgrade & Redesign Halaman Lama', en: 'Ideal for Upgrading Legacy Pages' },
            desc: {
              id: 'Pindahkan landing page statis lama Anda ke desain baru yang lebih segar sekaligus mudah dikelola tim internal.',
              en: 'Upgrade an older static page into a fresh, fast design your internal team can manage effortlessly.',
            },
          },
        ],
        deliverables: [
          { id: '1 halaman landing page responsif + panel admin CMS', en: '1 responsive landing page + CMS admin panel' },
          { id: 'Panduan singkat edit konten untuk tim Anda', en: 'Quick content editing guide for your team' },
          { id: 'Setup domain, SSL HTTPS, SEO on-page & garansi bug 3 bulan', en: 'Domain, HTTPS SSL, on-page SEO & 3-month bug warranty' },
        ],
      },
      {
        id: 'web-profile-static',
        code: 'WEB-03',
        scopeBadge: { id: '2–5 Halaman · Statis', en: '2–5 Pages · Static' },
        tierType: 'static',
        name: {
          id: 'Company Profile Statis (2–5 Halaman)',
          en: 'Static Company Profile (2–5 Pages)',
        },
        tagline: {
          id: 'Website resmi perusahaan berisi 2–5 halaman inti (Beranda, Tentang Kami, Layanan, Portofolio, Kontak) yang cepat, elegan, dan hemat perawatan.',
          en: 'An official 2–5 page company website (Home, About, Services, Portfolio, Contact) engineered to be fast, credible, and low-maintenance.',
        },
        bestFor: {
          id: 'Perusahaan jasa, kontraktor, konsultan, firma hukum, klinik, dan studio kreatif yang ingin meningkatkan kepercayaan klien B2B maupun B2C.',
          en: 'Service firms, contractors, consultants, law practices, clinics, and agencies building strong B2B/B2C trust.',
        },
        timeline: { id: '~1 Minggu', en: '~1 Week' },
        startingTier: { id: 'Favorit Bisnis Berkembang', en: 'Growing Business Favorite' },
        image: unsplash('1497366216548-37526070297c', 1200),
        secondaryImage: unsplash('1486406146926-c627a92ad1ab', 800),
        outcomeSummary: {
          id: 'Calon klien dan mitra dapat meninjau legalitas, layanan, serta portofolio perusahaan Anda secara rapi sebelum menghubungi tim sales.',
          en: 'Prospective clients and partners review your credentials, services, and portfolio cleanly before reaching out.',
        },
        highlights: [
          {
            title: { id: '2–5 Halaman Inti yang Terstruktur Rapi', en: '2–5 Well-Structured Core Pages' },
            desc: {
              id: 'Mencakup Beranda, Tentang Perusahaan, Daftar Layanan, Galeri/Portofolio, dan Halaman Kontak lengkap peta lokasi.',
              en: 'Covers Home, About Us, Services, Portfolio/Gallery, and Contact with interactive map and inquiry links.',
            },
          },
          {
            title: { id: 'Desain Kustom Sesuai Identitas Brand', en: 'Custom Visual Identity Alignment' },
            desc: {
              id: 'Bukan template pasaran—tipografi, palet warna, dan tata letak dirancang khusus agar bisnis Anda tampil berkelas.',
              en: 'No generic cookie-cutter look—typography, colors, and layout crafted to elevate your brand credibility.',
            },
          },
          {
            title: { id: 'SEO Lokal & Teknis Siap Diindeks Google', en: 'Technical & Local SEO Ready' },
            desc: {
              id: 'Termasuk sitemap XML, robots.txt, schema Organization/ProfessionalService, dan kecepatan loading tinggi.',
              en: 'Includes XML sitemap, robots.txt, Organization structured data, and fast Core Web Vitals.',
            },
          },
          {
            title: { id: 'Opsi Redesign Website Company Profile Lama', en: 'Existing Company Profile Redesign' },
            desc: {
              id: 'Kami bantu merombak website lama agar jauh lebih profesional di layar HP dan mempertahankan URL SEO penting Anda.',
              en: 'We revamp outdated company sites into mobile-first experiences while preserving your valuable SEO URLs.',
            },
          },
        ],
        deliverables: [
          { id: 'Website company profile 2–5 halaman responsif', en: 'Responsive 2–5 page company profile website' },
          { id: 'Konfigurasi SEO on-page, sitemap & schema bisnis', en: 'On-page SEO, sitemap & business JSON-LD schema' },
          { id: 'Integrasi WhatsApp, email kontak & akses penuh 100%', en: 'WhatsApp, contact email & 100% full handover' },
        ],
      },
      {
        id: 'web-profile-cms',
        code: 'WEB-04',
        scopeBadge: { id: '2–5 Halaman · + CMS', en: '2–5 Pages · + CMS' },
        tierType: 'cms',
        name: {
          id: 'Company Profile + CMS (2–5 Halaman)',
          en: 'Company Profile + CMS (2–5 Pages)',
        },
        tagline: {
          id: 'Company profile 2–5 halaman lengkap dengan dashboard admin CMS untuk mengelola portofolio proyek, daftar layanan, FAQ, serta artikel SEO secara mandiri.',
          en: 'A 2–5 page company profile with a dedicated CMS dashboard to publish portfolio projects, services, FAQs, and SEO blog articles independently.',
        },
        bestFor: {
          id: 'Agensi, pengembang properti, perusahaan B2B, klinik, dan bisnis aktif yang ingin rutin menambah studi kasus atau artikel SEO di Google.',
          en: 'Agencies, property developers, B2B firms, clinics, and active teams publishing case studies or SEO articles.',
        },
        timeline: { id: '1 – 2 Minggu', en: '1 – 2 Weeks' },
        startingTier: { id: 'Paling Populer · Siap SEO Blog', en: 'Most Popular · SEO Blog Ready' },
        image: unsplash('1497215728101-856f4ea42174', 1200),
        secondaryImage: unsplash('1522071820081-009f0129c71c', 800),
        outcomeSummary: {
          id: 'Bisnis Anda tampil meyakinkan sekaligus terus mendatangkan trafik organik dari Google lewat artikel dan portofolio yang mudah dipublikasikan sendiri.',
          en: 'Present a credible brand while steadily growing organic Google traffic through self-published articles and case studies.',
        },
        highlights: [
          {
            title: { id: 'Kelola Portofolio, FAQ & Artikel Tanpa Koding', en: 'Manage Portfolio, FAQs & Blog Code-Free' },
            desc: {
              id: 'Tambah proyek terbaru, perbarui gambar, dan terbitkan artikel langsung dari dashboard admin yang sederhana.',
              en: 'Add new projects, swap photos, and publish blog articles directly from an intuitive admin dashboard.',
            },
          },
          {
            title: { id: 'Mesin Pertumbuhan Trafik SEO Organik', en: 'Built for Organic Search Growth' },
            desc: {
              id: 'URL slug bersih, meta tag otomatis per artikel, dan struktur data JSON-LD agar artikel cepat terindeks Google.',
              en: 'Clean URL slugs, per-article meta tags, and JSON-LD structured data to accelerate Google indexing.',
            },
          },
          {
            title: { id: 'Kontrol Penuh atas Konten Halaman Utama', en: 'Editable Core Page Sections' },
            desc: {
              id: 'Ganti logo klien, testimoni, info kontak, dan banner utama kapan pun bisnis Anda berkembang.',
              en: 'Update client logos, testimonials, contact details, and hero visuals as your company evolves.',
            },
          },
          {
            title: { id: 'Migrasi & Redesign dari Website Lama', en: 'Seamless Redesign & Content Migration' },
            desc: {
              id: 'Punya website WordPress atau lama yang berat? Kami redesign ulang dengan tampilan jauh lebih bersih dan ringan.',
              en: 'Stuck with a sluggish legacy site? We redesign and migrate your key content into a crisp, fast platform.',
            },
          },
        ],
        deliverables: [
          { id: 'Website 2–5 halaman + CMS (Proyek, Blog/Artikel, FAQ)', en: '2–5 page website + CMS (Projects, Blog, FAQ)' },
          { id: 'Optimasi SEO teknis, sitemap & panduan admin', en: 'Technical SEO setup, sitemap & admin training' },
          { id: 'Garansi perbaikan bug 3 bulan & hak milik kode 100%', en: '3-month bug warranty & 100% ownership' },
        ],
      },
      {
        id: 'web-corporate-static',
        code: 'WEB-05',
        scopeBadge: { id: '6–10 Halaman · Statis', en: '6–10 Pages · Static' },
        tierType: 'static',
        name: {
          id: 'Website Korporat Statis (6–10 Halaman)',
          en: 'Static Corporate Website (6–10 Pages)',
        },
        tagline: {
          id: 'Website perusahaan skala menengah–besar dengan 6–10 halaman terpisah untuk setiap lini layanan, profil manajemen, legalitas, dan halaman studi kasus.',
          en: 'An enterprise-grade 6–10 page corporate website with dedicated pages for each service line, leadership, credentials, and case studies.',
        },
        bestFor: {
          id: 'Perusahaan manufaktur, distributor nasional, grup bisnis multi-divisi, institusi pendidikan, dan korporasi yang mengutamakan citra resmi & kecepatan.',
          en: 'Manufacturers, national distributors, multi-division groups, institutions, and corporations prioritizing authority and speed.',
        },
        timeline: { id: '1 – 2 Minggu', en: '1 – 2 Weeks' },
        startingTier: { id: 'Standar Korporasi · Super Cepat', en: 'Corporate Grade · Ultra-Fast' },
        image: unsplash('1486406146926-c627a92ad1ab', 1200),
        secondaryImage: unsplash('1497366216548-37526070297c', 800),
        outcomeSummary: {
          id: 'Setiap divisi atau layanan utama memiliki halaman SEO tersendiri sehingga mudah ditemukan oleh pengambil keputusan dan mitra tender.',
          en: 'Each core service line gets its own dedicated SEO landing page to capture decision-makers and corporate tenders.',
        },
        highlights: [
          {
            title: { id: 'Arsitektur 6–10 Halaman Multi-Layanan', en: '6–10 Dedicated Multi-Service Pages' },
            desc: {
              id: 'Pisahkan setiap layanan, profil perusahaan, struktur tim, sertifikasi, studi kasus, dan halaman kontak agar mudah ditelusuri.',
              en: 'Separate pages for each service, company overview, leadership, certifications, case studies, and contact.',
            },
          },
          {
            title: { id: 'Keamanan Tinggi & Performa Maksimal', en: 'High Security & Peak Performance' },
            desc: {
              id: 'Arsitektur statis modern meminimalkan celah keamanan dan menjaga kecepatan buka halaman tetap instan di seluruh perangkat.',
              en: 'Modern static architecture minimizes attack surfaces while keeping load times instant across devices.',
            },
          },
          {
            title: { id: 'Halaman Teroptimasi per Kata Kunci SEO', en: 'Keyword-Targeted Service Pages' },
            desc: {
              id: 'Setiap halaman layanan memiliki title, meta description, canonical, dan structured data tersendiri untuk performa pencarian optimal.',
              en: 'Each service page carries unique titles, descriptions, canonicals, and structured data for stronger rankings.',
            },
          },
          {
            title: { id: 'Mendukung Redesign Website Korporat Lama', en: 'Corporate Website Redesign Ready' },
            desc: {
              id: 'Sempurna untuk meremajakan website korporasi lawas agar sejalan dengan standar desain modern dan kebutuhan tender saat ini.',
              en: 'Ideal for modernizing dated corporate websites to match contemporary design standards and buyer expectations.',
            },
          },
        ],
        deliverables: [
          { id: 'Website korporat 6–10 halaman desain eksklusif', en: 'Custom-designed 6–10 page corporate website' },
          { id: 'Audit & struktur SEO lengkap per halaman + sitemap XML', en: 'Per-page SEO architecture + XML sitemap' },
          { id: 'Dukungan dwibahasa (ID/EN opsional) & serah terima penuh', en: 'Optional bilingual (ID/EN) setup & full handover' },
        ],
      },
      {
        id: 'web-corporate-cms',
        code: 'WEB-06',
        scopeBadge: { id: '6–10 Halaman · + CMS', en: '6–10 Pages · + CMS' },
        tierType: 'cms',
        name: {
          id: 'Website Korporat + CMS (6–10 Halaman)',
          en: 'Corporate Website + CMS (6–10 Pages)',
        },
        tagline: {
          id: 'Solusi website korporat terlengkap (6–10 halaman) dengan CMS terintegrasi untuk mengelola berita, studi kasus, lowongan karier, katalog produk, dan konten dwibahasa.',
          en: 'Our flagship 6–10 page corporate platform with an integrated CMS to manage news, case studies, careers, catalogs, and bilingual content.',
        },
        bestFor: {
          id: 'Perusahaan bertumbuh pesat, grup korporasi, lembaga, dan brand besar yang membutuhkan skalabilitas konten tinggi dan kendali penuh tim internal.',
          en: 'Fast-growing enterprises, corporate groups, institutions, and established brands needing full internal content control.',
        },
        timeline: { id: '2 – 3 Minggu', en: '2 – 3 Weeks' },
        startingTier: { id: 'Paket Korporat Terlengkap', en: 'Complete Corporate Suite' },
        image: unsplash('1551434678-e076c223a692', 1200),
        secondaryImage: unsplash('1551288049-bebda4e38f71', 800),
        outcomeSummary: {
          id: 'Tim komunikasi dan marketing dapat mempublikasikan rilis berita, studi kasus, dan pembaruan layanan di seluruh 6–10 halaman dengan standar SEO terjaga.',
          en: 'Your communications and marketing teams publish press releases, case studies, and service updates across 6–10 pages with consistent SEO.',
        },
        highlights: [
          {
            title: { id: 'CMS Lengkap untuk Multi-Modul Konten', en: 'Multi-Module Corporate CMS' },
            desc: {
              id: 'Kelola halaman layanan, berita/blog, portofolio proyek, FAQ, testimoni, hingga dokumen legal dari satu dashboard terpusat.',
              en: 'Manage services, news/blog, project showcases, FAQs, testimonials, and legal pages from one dashboard.',
            },
          },
          {
            title: { id: 'Siap Dwibahasa (Indonesia & Inggris)', en: 'Bilingual Ready (Indonesian & English)' },
            desc: {
              id: 'Mendukung pengelolaan konten ID & EN dengan struktur hreflang dan canonical yang rapi untuk jangkauan lokal maupun internasional.',
              en: 'Supports ID & EN content with clean hreflang and canonical architecture for local and international audiences.',
            },
          },
          {
            title: { id: 'SEO & AI Search Visibility Menyeluruh', en: 'Full SEO & AI Search Optimization' },
            desc: {
              id: 'Dilengkapi structured data JSON-LD, sitemap otomatis, llms.txt, dan kontrol metadata per halaman.',
              en: 'Equipped with JSON-LD structured data, sitemap, llms.txt, and per-page metadata controls.',
            },
          },
          {
            title: { id: 'Redesign Total + Migrasi Data Website Lama', en: 'Full Redesign + Legacy Data Migration' },
            desc: {
              id: 'Kami bantu memindahkan artikel, halaman layanan, serta redirect SEO dari website lama Anda tanpa kehilangan peringkat pencarian.',
              en: 'We migrate articles, service pages, and SEO redirects from your legacy website without losing search rankings.',
            },
          },
        ],
        deliverables: [
          { id: 'Website korporat 6–10 halaman + dashboard CMS penuh', en: '6–10 page corporate website + full CMS dashboard' },
          { id: 'Pelatihan tim admin & dokumentasi pengelolaan konten', en: 'Admin team training & content management guide' },
          { id: 'Optimasi SEO lengkap, garansi bug 3 bulan & hak milik 100%', en: 'Full SEO optimization, 3-month bug warranty & 100% ownership' },
        ],
      },
      {
        id: 'web-ecommerce-catalog',
        code: 'WEB-07',
        scopeBadge: { id: 'E-Commerce · + Admin', en: 'E-Commerce · + Admin' },
        tierType: 'cms',
        name: {
          id: 'Katalog / Toko Online',
          en: 'Catalog / Online Store',
        },
        tagline: {
          id: 'Katalog produk dan toko online lengkap dengan varian, keranjang belanja, checkout via WhatsApp, serta panel admin stok & pesanan.',
          en: 'Product catalog and online store with variants, shopping cart, WhatsApp checkout, and inventory/order admin.',
        },
        bestFor: {
          id: 'Brand retail, F&B, fashion, distributor, dan bisnis yang ingin menampilkan katalog produk rapi serta menerima pesanan langsung lewat WhatsApp.',
          en: 'Retail brands, F&B, fashion, distributors, and businesses showcasing product catalogs with seamless WhatsApp orders.',
        },
        timeline: { id: '2 – 3 Minggu', en: '2 – 3 Weeks' },
        startingTier: { id: 'Siap Jualan Online', en: 'Ready for Online Sales' },
        image: unsplash('1556742049-0cfed4f6a45d', 1200),
        secondaryImage: unsplash('1460925895917-afdab827c52f', 800),
        outcomeSummary: {
          id: 'Pelanggan dapat menelusuri kategori dan varian produk dari HP, memasukkan ke keranjang, lalu langsung checkout ke WhatsApp sementara tim Anda mengelola stok & pesanan dari panel admin.',
          en: 'Shoppers browse product categories and variants on mobile, add items to cart, and check out via WhatsApp while your team manages inventory and orders from the admin panel.',
        },
        highlights: [
          {
            title: { id: 'Katalog Produk, Kategori & Varian Lengkap', en: 'Structured Product Categories & Variants' },
            desc: {
              id: 'Tampilkan foto produk, harga, ukuran/warna, dan halaman detail yang rapi agar pembeli mudah memilih.',
              en: 'Showcase product photos, pricing, size/color variants, and clean detail pages so shoppers choose effortlessly.',
            },
          },
          {
            title: { id: 'Keranjang Belanja & Checkout WhatsApp', en: 'Shopping Cart & WhatsApp Checkout' },
            desc: {
              id: 'Ringkasan pesanan, jumlah barang, dan total harga otomatis terkirim rapi ke WhatsApp tim sales Anda.',
              en: 'Order summaries, item quantities, and totals flow straight into your sales team’s WhatsApp cleanly.',
            },
          },
          {
            title: { id: 'Panel Admin Stok, Katalog & Pesanan', en: 'Inventory, Catalog & Order Admin Panel' },
            desc: {
              id: 'Tambah produk baru, ubah harga, pantau stok, dan kelola pesanan masuk kapan saja dari satu dashboard.',
              en: 'Add new products, update pricing, track inventory, and manage incoming orders from one dashboard.',
            },
          },
          {
            title: { id: 'Pengalaman Belanja Mobile-First', en: 'Mobile-First Shopping Experience' },
            desc: {
              id: 'Dirancang ringan dan nyaman dioperasikan dengan satu tangan di layar HP untuk konversi lebih tinggi.',
              en: 'Designed lightweight and thumb-friendly on mobile screens to keep browsing fast and boost conversions.',
            },
          },
        ],
        deliverables: [
          { id: 'Kategori produk, varian, dan halaman detail produk', en: 'Product categories, variants, and detail pages' },
          { id: 'Keranjang belanja dan alur checkout via WhatsApp', en: 'Shopping cart and checkout flow via WhatsApp' },
          { id: 'Panel admin untuk manajemen stok, katalog, dan pesanan', en: 'Admin panel for inventory, catalog, and order management' },
          { id: 'Pengalaman belanja responsif mobile-first', en: 'Responsive mobile-first shopping experience' },
          { id: 'Garansi perbaikan bug 3 bulan setelah rilis', en: '3-month bug warranty after launch' },
        ],
      },
      {
        id: 'web-system-inventory',
        code: 'WEB-08',
        scopeBadge: { id: 'Sistem Bisnis · Inventory', en: 'Business System · Inventory' },
        tierType: 'system',
        name: {
          id: 'Sistem Inventory & Gudang',
          en: 'Inventory & Warehouse System',
        },
        tagline: {
          id: 'Aplikasi web internal untuk manajemen produk, SKU, mutasi stok masuk/keluar, Purchase Order supplier, hingga stock opname real-time.',
          en: 'Custom web app for product catalog, SKU stock tracking, stock-in/out mutations, supplier purchase orders, and real-time stock opname.',
        },
        bestFor: {
          id: 'Retail, distributor, F&B, gudang bahan baku, dan bisnis berkembang yang ingin meninggalkan pencatatan stok manual di Excel.',
          en: 'Retailers, distributors, F&B, raw-material warehouses, and growing teams replacing manual stock spreadsheets.',
        },
        timeline: { id: '3 – 4 Minggu', en: '3 – 4 Weeks' },
        startingTier: { id: 'Kontrol Stok Real-Time', en: 'Real-Time Stock Control' },
        image: '/assets/service/Dashboard.webp',
        secondaryImage: '/assets/service/Dashboard.webp',
        outcomeSummary: {
          id: 'Pantau sisa stok, nilai inventori, peringatan barang menipis, serta histori keluar-masuk barang secara akurat tanpa biaya langganan per user.',
          en: 'Monitor stock levels, inventory valuation, low-stock alerts, and full stock mutation history accurately with zero per-user SaaS fees.',
        },
        highlights: [],
        deliverables: [
          { id: 'Dashboard ringkasan SKU, nilai stok & notifikasi stok menipis', en: 'Overview dashboard with SKU summary, stock value & low-stock alerts' },
          { id: 'Master data produk, kategori, varian & konversi satuan', en: 'Product, category, variant & unit master catalog' },
          { id: 'Pencatatan stok masuk/keluar & kartu stok digital (ledger)', en: 'Stock-in, stock-out & digital stock ledger tracking' },
          { id: 'Manajemen supplier, Purchase Order (PO) & stock opname', en: 'Supplier directory, Purchase Orders (PO) & stock opname' },
          { id: 'Laporan stok harian/bulanan dengan ekspor Excel & PDF', en: 'Daily/monthly inventory reports with Excel & PDF export' },
          { id: 'Hak akses per role (Gudang, Supervisor, Owner) & garansi bug 3 bulan', en: 'Role-based user access (Warehouse, Supervisor, Owner) & 3-month bug warranty' },
        ],
      },
      {
        id: 'web-system-hris',
        code: 'WEB-09',
        scopeBadge: { id: 'Sistem Bisnis · HRIS', en: 'Business System · HRIS' },
        tierType: 'system',
        name: {
          id: 'Sistem HRIS & Manajemen Karyawan',
          en: 'HRIS & Employee Management',
        },
        tagline: {
          id: 'Aplikasi web HR untuk database karyawan, absensi online, jadwal shift, approval cuti/lembur, hingga payroll & slip gaji digital.',
          en: 'Internal HR web app covering employee directory, online attendance, shift scheduling, leave/overtime approvals, and digital payslips.',
        },
        bestFor: {
          id: 'Perusahaan dengan 15–200+ karyawan yang ingin merapikan absensi, pengajuan cuti, dan penggajian bulanan dalam satu sistem internal.',
          en: 'Companies with 15–200+ staff streamlining attendance, leave approvals, and monthly payroll in one internal system.',
        },
        timeline: { id: '3 – 5 Minggu', en: '3 – 5 Weeks' },
        startingTier: { id: 'Bebas Biaya per Karyawan', en: 'Zero Per-Employee Fees' },
        image: '/assets/service/Custom_Website.png',
        secondaryImage: '/assets/service/Custom_Website.png',
        outcomeSummary: {
          id: 'Tim HR tidak lagi rekap absensi dan hitung gaji manual tiap bulan—semua data karyawan, cuti, dan slip gaji PDF terpusat dan 100% milik perusahaan.',
          en: 'Eliminate manual attendance recaps and spreadsheet payroll—centralize employee records, approvals, and PDF payslips with 100% ownership.',
        },
        highlights: [],
        deliverables: [
          { id: 'Dashboard HR: karyawan aktif, kehadiran harian & antrean approval', en: 'HR dashboard with active headcount, daily attendance & pending approvals' },
          { id: 'Direktori karyawan, arsip kontrak & struktur departemen', en: 'Employee directory, contract records & department hierarchy' },
          { id: 'Absensi online berbasis web/lokasi & pengaturan jadwal shift', en: 'Online attendance check-in/out & flexible shift schedules' },
          { id: 'Pengajuan cuti, izin & lembur dengan alur approval atasan', en: 'Leave, permit & overtime requests with manager approval flow' },
          { id: 'Perhitungan payroll bulanan & cetak slip gaji digital (PDF)', en: 'Monthly payroll calculation & downloadable PDF digital payslips' },
          { id: 'Laporan HR (Excel/PDF), kontrol akses RBAC & garansi bug 3 bulan', en: 'Excel/PDF HR reports, role-based access & 3-month bug warranty' },
        ],
      },
      {
        id: 'web-system-finance',
        code: 'WEB-10',
        scopeBadge: { id: 'Sistem Bisnis · Finance', en: 'Business System · Finance' },
        tierType: 'system',
        name: {
          id: 'Sistem Keuangan, Invoice & Arus Kas',
          en: 'Finance, Invoicing & Cashflow',
        },
        tagline: {
          id: 'Sistem keuangan web untuk pembuatan invoice otomatis, pencatatan piutang/utang, kontrol pengeluaran, dan laporan laba rugi.',
          en: 'Web-based financial management system for automated invoicing, receivables/payables, expense tracking, and profit & loss reports.',
        },
        bestFor: {
          id: 'Agensi, kontraktor, perusahaan jasa, dan distributor yang butuh kontrol kas masuk/keluar serta penagihan klien yang rapi.',
          en: 'Agencies, contractors, service firms, and distributors needing clear cashflow visibility and structured client billing.',
        },
        timeline: { id: '3 – 5 Minggu', en: '3 – 5 Weeks' },
        startingTier: { id: 'Arus Kas & Penagihan Rapi', en: 'Clean Cashflow & Billing' },
        image: '/assets/service/Dashboard.webp',
        secondaryImage: '/assets/service/Dashboard.webp',
        outcomeSummary: {
          id: 'Pantau pemasukan, pengeluaran, invoice jatuh tempo, hingga laporan Laba Rugi secara real-time untuk keputusan bisnis yang lebih cepat.',
          en: 'Track revenue, operational expenses, overdue invoices, and Profit & Loss statements in real time for faster business decisions.',
        },
        highlights: [],
        deliverables: [
          { id: 'Dashboard keuangan: pemasukan, pengeluaran, kas bersih & jatuh tempo', en: 'Finance dashboard with income, expenses, net cashflow & overdue invoices' },
          { id: 'Pembuatan invoice PDF otomatis & pelacakan status pembayaran', en: 'Automated PDF invoicing with Unpaid/Partial/Paid status tracking' },
          { id: 'Buku piutang klien (AR) & daftar tagihan vendor (AP)', en: 'Client receivables & vendor payables ledger' },
          { id: 'Pencatatan kas masuk/keluar & reimbursement staf + upload struk', en: 'Income, operational expense & staff reimbursement tracker with receipt uploads' },
          { id: 'Laporan Arus Kas & Laba Rugi per periode (ekspor Excel & PDF)', en: 'Cashflow and Profit & Loss reports per period (Excel & PDF export)' },
          { id: 'Multi-akun kas/bank, audit trail & garansi bug 3 bulan', en: 'Multi-account cash/bank tracking, audit trail & 3-month bug warranty' },
        ],
      },
      {
        id: 'web-system-erp',
        code: 'WEB-11',
        scopeBadge: { id: 'Sistem Bisnis · Mini-ERP', en: 'Business System · Mini-ERP' },
        tierType: 'system',
        name: {
          id: 'Integrated Mini-ERP Suite',
          en: 'Integrated Mini-ERP Suite',
        },
        tagline: {
          id: 'Platform bisnis terpadu yang menyatukan Inventory, Sales & Invoice, Keuangan, serta Core HR dalam satu sistem tanpa biaya sewa per user.',
          en: 'All-in-one internal business platform connecting Inventory, Sales & Invoicing, Finance, and Core HR under one roof with zero per-user fees.',
        },
        bestFor: {
          id: 'Perusahaan berkembang & multi-divisi yang ingin menyatukan operasional gudang, penjualan, keuangan, dan tim dalam satu dashboard.',
          en: 'Growing multi-department companies unifying warehouse, sales, finance, and team operations in one custom dashboard.',
        },
        timeline: { id: '6 – 10 Minggu', en: '6 – 10 Weeks' },
        startingTier: { id: 'Satu Sistem Lintas Divisi', en: 'Unified Cross-Division Suite' },
        image: '/assets/service/Custom_Website.png',
        secondaryImage: '/assets/service/Custom_Website.png',
        outcomeSummary: {
          id: 'Setiap divisi bekerja dari sumber data yang sama—penjualan otomatis memotong stok dan mencatat arus kas, dengan kontrol penuh di tangan manajemen.',
          en: 'Every department runs on one source of truth—sales automatically update inventory and cashflow with full management oversight.',
        },
        highlights: [],
        deliverables: [
          { id: 'Executive dashboard lintas divisi (Sales, Stok, Cashflow & Tim)', en: 'Executive dashboard unifying Sales, Inventory, Cashflow & Team KPIs' },
          { id: 'Modul Inventory & Purchasing tersinkronisasi otomatis ke transaksi', en: 'Integrated Inventory & Purchasing module synced with transactions' },
          { id: 'Modul Sales Order, Penawaran, Surat Jalan & Invoice otomatis', en: 'Sales Orders, Quotations, Delivery Notes & automated Invoicing' },
          { id: 'Modul Keuangan & Arus Kas terhubung langsung ke Invoice & PO', en: 'Connected Finance & Cashflow ledger linked directly to invoices & POs' },
          { id: 'Modul Core HR (direktori karyawan, absensi, cuti & payroll dasar)', en: 'Core HR module (employee directory, attendance, leave & basic payroll)' },
          { id: 'Approval berjenjang multi-role (RBAC), audit trail & garansi bug 3 bulan', en: 'Multi-role RBAC approvals, full audit trail & 3-month bug warranty' },
        ],
      },
    ],
  },

  mobile: {
    id: 'mobile',
    index: '02',
    route: '#service-mobile',
    badge: {
      id: 'Layanan 02 · Aplikasi Android & iOS',
      en: 'Service 02 · Android & iOS Apps',
    },
    title: {
      id: 'Mobile Apps',
      en: 'Mobile Apps',
    },
    subtitle: {
      id: 'Aplikasi Pemesanan, Toko Online, Membership, Lapangan & Pantauan Bisnis',
      en: 'Booking, Mobile Store, Loyalty, Field Ops & Business Monitoring Apps',
    },
    heroImage: unsplash('1512941937669-90a1b58e7e9c', 1200),
    contextPhoto: unsplash('1556742049-0cfed4f6a45d', 900),
    description: {
      id: 'Hadirkan brand Anda langsung di layar HP pelanggan dan permudah pekerjaan tim lapangan. Kami membangun 6 kategori aplikasi Android & iPhone yang stabil, mudah dipakai sehari-hari, dan terhubung langsung ke dashboard admin bisnis Anda.',
      en: 'Put your brand right on your customers’ home screens and empower field teams. We build 6 practical Android & iOS app categories that feel effortless to use daily and sync cleanly with your business admin dashboard.',
    },
    plainSummary: {
      id: 'Sekali unduh di Play Store atau App Store—pelanggan bisa memesan ulang dalam 1 ketukan dan menerima notifikasi langsung di layar kunci HP.',
      en: 'One download from Play Store or App Store—customers reorder in a single tap and receive instant lock-screen notifications.',
    },
    mockupUrl: 'grovelabs.id/services/mobile-apps',
    mockupImage: unsplash('1512941937669-90a1b58e7e9c', 1200),
    visualHighlights: [
      {
        title: {
          id: 'Hadir Langsung di Layar Utama HP Pelanggan',
          en: 'Always Present on Your Customer’s Home Screen',
        },
        description: {
          id: 'Pelanggan tidak perlu repot mengetik alamat web. Cukup satu ketukan ikon aplikasi Anda untuk melihat katalog dan memesan lagi.',
          en: 'Customers never have to type a web address. One tap on your app icon brings them right back to buy again.',
        },
        image: unsplash('1512941937669-90a1b58e7e9c', 800),
      },
      {
        title: {
          id: 'Notifikasi Promo & Status Real-Time',
          en: 'Instant Promo & Order Status Push Alerts',
        },
        description: {
          id: 'Kirim info promo, pengingat jadwal reservasi, atau status pengiriman langsung ke layar kunci HP pengguna tanpa biaya SMS.',
          en: 'Send promo alerts, booking reminders, or live order updates directly to user lock screens with zero SMS cost.',
        },
        image: unsplash('1556742049-0cfed4f6a45d', 800),
      },
      {
        title: {
          id: 'Optimalkan Kamera, GPS & Mode Sinyal Lemah',
          en: 'Built for Camera, GPS & Weak-Signal Reliability',
        },
        description: {
          id: 'Mendukung scan QR/barcode, foto bukti pekerjaan, titik lokasi GPS, serta tetap menyimpan catatan saat sinyal di lapangan lemah.',
          en: 'Supports QR/barcode scanning, photo proof, GPS check-ins, and offline draft saving when field signal drops.',
        },
        image: unsplash('1586528116311-ad8dd3c8310d', 800),
      },
    ],
    idealForList: [
      {
        id: 'Bisnis dengan pelanggan rutin yang ingin meningkatkan repeat order lewat aplikasi pemesanan, toko mobile, atau poin member.',
        en: 'Businesses with repeat buyers looking to boost retention via booking, mobile shopping, or loyalty rewards.',
      },
      {
        id: 'Perusahaan dengan kurir, teknisi, sales keliling, atau tim proyek yang perlu absensi GPS dan laporan lapangan real-time.',
        en: 'Companies with couriers, technicians, field sales, or site teams needing GPS attendance and instant field reports.',
      },
      {
        id: 'Pemilik usaha yang ingin memantau omzet, persetujuan transaksi, dan keluhan pelanggan langsung dari genggaman.',
        en: 'Business owners who want to track revenue, approve requests, and oversee customer service right from their phone.',
      },
    ],
    solutions: [
      {
        id: 'mobile-catalog-whatsapp',
        code: 'MOB-01',
        scopeBadge: { id: 'Android & iOS · Katalog', en: 'Android & iOS · Catalog' },
        tierType: 'customer',
        name: {
          id: 'Aplikasi Katalog & Order (Alur WhatsApp)',
          en: 'Catalog & Order App (WhatsApp Flow)',
        },
        tagline: {
          id: 'Aplikasi mobile untuk UMKM, bakery, atau brand retail agar pelanggan bisa melihat katalog, mengisi keranjang, dan mengirim order terstruktur ke WhatsApp.',
          en: 'Mobile app for UMKM, bakeries, or retail brands to browse catalogs, manage carts, and send structured orders to WhatsApp.',
        },
        bestFor: {
          id: 'UMKM, bakery, F&B, dan brand retail yang ingin punya aplikasi sendiri dengan alur order cepat langsung ke WhatsApp.',
          en: 'SMBs, bakeries, F&B, and retail brands launching a branded mobile catalog wired straight to WhatsApp.',
        },
        timeline: { id: '4 – 6 Minggu', en: '4 – 6 Weeks' },
        startingTier: { id: 'Cepat Rilis · Android & iOS', en: 'Fast Launch · Android & iOS' },
        image: unsplash('1555774698-0b77e0d5fac6', 1200),
        secondaryImage: unsplash('1556742049-0cfed4f6a45d', 800),
        outcomeSummary: {
          id: 'Pelanggan menjelajah katalog produk, memilih varian, dan mengirim ringkasan keranjang terstruktur langsung ke WhatsApp admin Anda tanpa ribet.',
          en: 'Shoppers browse categories and variants, build their cart, and send structured order summaries directly to your sales WhatsApp.',
        },
        highlights: [],
        deliverables: [
          { id: 'Build Android & iOS (Flutter / React Native)', en: 'Android & iOS build (Flutter/React Native)' },
          { id: 'Katalog produk, kategori, varian, dan keranjang belanja', en: 'Product catalog, categories, variants, and cart' },
          { id: 'Checkout langsung ke WhatsApp & panel admin dasar', en: 'Direct WhatsApp checkout payload & basic admin panel' },
          { id: 'Setup push notification & garansi bug 3 bulan', en: 'Push notification setup & 3-month bug warranty' },
        ],
      },
      {
        id: 'mobile-loyalty-member',
        code: 'MOB-02',
        scopeBadge: { id: 'Android & iOS · Loyalty', en: 'Android & iOS · Loyalty' },
        tierType: 'customer',
        name: {
          id: 'Aplikasi Loyalty & Member Digital',
          en: 'Loyalty & Digital Member App',
        },
        tagline: {
          id: 'Aplikasi retensi pelanggan untuk jaringan F&B, klinik, atau gerai retail dengan kartu member QR, poin, voucher, dan feed promo.',
          en: 'Customer retention app for F&B chains, clinics, or retail outlets with QR member cards, points, vouchers, and promo feeds.',
        },
        bestFor: {
          id: 'Kafe, restoran, klinik kecantikan, dan jaringan ritel yang ingin meningkatkan repeat order lewat poin member & voucher.',
          en: 'Cafes, restaurants, clinics, and retail chains boosting repeat visits with QR points and vouchers.',
        },
        timeline: { id: '6 – 8 Minggu', en: '6 – 8 Weeks' },
        startingTier: { id: 'Tingkatkan Repeat Order', en: 'Boost Repeat Visits' },
        image: unsplash('1556740758-90de374c12ad', 1200),
        secondaryImage: unsplash('1512941937669-90a1b58e7e9c', 800),
        outcomeSummary: {
          id: 'Pelanggan cukup menunjukkan QR Member di kasir untuk mengumpulkan poin, menukar voucher, dan melihat promo terbaru langsung dari aplikasi brand Anda.',
          en: 'Members scan their QR code at checkout to collect points, redeem vouchers, and browse live brand promos.',
        },
        highlights: [],
        deliverables: [
          { id: 'Login OTP/email, kartu member QR/barcode & buku poin', en: 'Auth (OTP/email), digital member QR/barcode, and points ledger' },
          { id: 'Penukaran voucher & CMS banner promo', en: 'Voucher redemption & promo banner CMS' },
          { id: 'Dashboard admin untuk manajemen member & kampanye', en: 'Admin dashboard for member & campaign management' },
          { id: 'Pendampingan rilis store & garansi bug 3 bulan', en: 'Store submission support & 3-month bug warranty' },
        ],
      },
      {
        id: 'mobile-booking-appointment',
        code: 'MOB-03',
        scopeBadge: { id: 'Android & iOS · Booking', en: 'Android & iOS · Booking' },
        tierType: 'customer',
        name: {
          id: 'Aplikasi Booking & Antrean',
          en: 'Booking & Queue App',
        },
        tagline: {
          id: 'Aplikasi reservasi jadwal dan slot untuk klinik, salon, bengkel, atau lapangan olahraga lengkap dengan pengingat otomatis dan pembayaran DP.',
          en: 'Appointment and slot-booking app for clinics, salons, workshops, or sports courts with automated reminders and DP payments.',
        },
        bestFor: {
          id: 'Klinik kesehatan & kecantikan, salon/barbershop, bengkel, dan venue olahraga yang butuh reservasi slot real-time.',
          en: 'Clinics, salons, workshops, and sports venues managing real-time slots and deposit payments.',
        },
        timeline: { id: '6 – 10 Minggu', en: '6 – 10 Weeks' },
        startingTier: { id: 'Reservasi & Pembayaran Otomatis', en: 'Automated Slots & Payments' },
        image: unsplash('1512941937669-90a1b58e7e9c', 1200),
        secondaryImage: unsplash('1556742049-0cfed4f6a45d', 800),
        outcomeSummary: {
          id: 'Pelanggan melihat ketersediaan jadwal staf atau lapangan secara real-time, bayar DP via QRIS/VA/e-Wallet, dan mendapat pengingat otomatis sebelum jadwal.',
          en: 'Customers inspect live staff or court slots, pay deposits via QRIS/VA/e-Wallet, and get automatic reminders.',
        },
        highlights: [],
        deliverables: [
          { id: 'Katalog layanan, slot ketersediaan staf/lapangan & alur booking', en: 'Service catalog, staff/court availability slots, and booking flow' },
          { id: 'Integrasi payment gateway (QRIS, VA, e-Wallet)', en: 'Payment gateway integration (QRIS, VA, e-Wallet)' },
          { id: 'Pengingat jadwal otomatis & panel jadwal staf/admin', en: 'Automated booking reminders & staff/admin schedule panel' },
          { id: 'Garansi perbaikan bug 3 bulan setelah rilis', en: '3-month bug warranty after launch' },
        ],
      },
      {
        id: 'mobile-commerce-checkout',
        code: 'MOB-04',
        scopeBadge: { id: 'Android & iOS · Commerce', en: 'Android & iOS · Commerce' },
        tierType: 'customer',
        name: {
          id: 'Aplikasi Mobile Commerce Lengkap',
          en: 'Full Mobile Commerce App',
        },
        tagline: {
          id: 'Toko online mobile end-to-end dengan checkout otomatis, hitung ongkir, pelacakan pesanan di aplikasi, dan dashboard admin stok.',
          en: 'End-to-end mobile storefront with automated checkout, shipping calculation, order tracking, and inventory admin.',
        },
        bestFor: {
          id: 'Brand fashion, skincare, F&B, dan distributor yang ingin membangun kanal belanja mobile penuh tanpa komisi marketplace.',
          en: 'Fashion, skincare, F&B, and retail brands growing direct mobile commerce without marketplace fees.',
        },
        timeline: { id: '8 – 12 Minggu', en: '8 – 12 Weeks' },
        startingTier: { id: 'Checkout & Ongkir Otomatis', en: 'Automated Checkout & Shipping' },
        image: unsplash('1556742049-0cfed4f6a45d', 1200),
        secondaryImage: unsplash('1556740758-90de374c12ad', 800),
        outcomeSummary: {
          id: 'Pengalaman belanja native dari pencarian produk, wishlist, pembayaran otomatis, hingga lacak resi pengiriman dalam satu aplikasi milik brand Anda.',
          en: 'Complete native shopping from search and wishlist to automated payments, shipping rates, and live order tracking.',
        },
        highlights: [],
        deliverables: [
          { id: 'Pencarian, filter, wishlist, keranjang & callback pembayaran otomatis', en: 'Search, filters, wishlist, cart, and automated payment callbacks' },
          { id: 'Integrasi ongkir/cek resi & status pesanan di dalam aplikasi', en: 'Shipping rate/resi integration & in-app order status' },
          { id: 'Dashboard manajemen stok, promo, dan pesanan', en: 'Inventory, promo, and order management dashboard' },
          { id: 'Garansi perbaikan bug 3 bulan setelah rilis', en: '3-month bug warranty after launch' },
        ],
      },
      {
        id: 'mobile-field-ops-hris',
        code: 'MOB-05',
        scopeBadge: { id: 'Android & iOS · Operasional', en: 'Android & iOS · Field Ops' },
        tierType: 'internal',
        name: {
          id: 'Aplikasi Operasional Lapangan & Absensi',
          en: 'Field Operations & Attendance App',
        },
        tagline: {
          id: 'Aplikasi internal untuk kunjungan sales, inspeksi, atau teknisi lapangan dengan absensi GPS, foto bukti kerja, dan sinkronisasi offline.',
          en: 'Internal workforce app for sales visits, inspections, or field technicians with GPS check-in, photo proof, and offline sync.',
        },
        bestFor: {
          id: 'Perusahaan logistik, distributor, kontraktor, tim sales lapangan, dan teknisi servis dengan mobilitas tinggi.',
          en: 'Logistics, distributors, contractors, field sales, and service technicians operating on-site.',
        },
        timeline: { id: '8 – 14 Minggu', en: '8 – 14 Weeks' },
        startingTier: { id: 'GPS & Offline-First', en: 'GPS & Offline-First' },
        image: unsplash('1586528116311-ad8dd3c8310d', 1200),
        secondaryImage: unsplash('1531482615713-2afd69097998', 800),
        outcomeSummary: {
          id: 'Staf lapangan melakukan check-in GPS, mengunggah foto bukti pekerjaan, dan tetap bisa mencatat laporan meski sinyal lemah lalu tersinkronisasi otomatis.',
          en: 'Field staff clock in with GPS, upload photo evidence, and queue reports offline for automatic sync when online.',
        },
        highlights: [],
        deliverables: [
          { id: 'Absensi GPS, unggah foto bukti kerja & antrean offline-first', en: 'GPS attendance, photo evidence upload, and offline-first queue' },
          { id: 'Hak akses per role (staf, supervisor, admin) & alur approval', en: 'Role-based access (staff, supervisor, admin) & approval flow' },
          { id: 'Ekspor laporan (CSV/PDF) & catatan audit (audit logs)', en: 'Exportable reports (CSV/PDF) & audit logs' },
          { id: 'Garansi perbaikan bug 3 bulan setelah rilis', en: '3-month bug warranty after launch' },
        ],
      },
      {
        id: 'mobile-marketplace-tracking',
        code: 'MOB-06',
        scopeBadge: { id: 'Android & iOS · Enterprise', en: 'Android & iOS · Enterprise' },
        tierType: 'internal',
        name: {
          id: 'Marketplace Multi-Role & Live Tracking',
          en: 'Multi-Role Marketplace & Tracking Suite',
        },
        tagline: {
          id: 'Ekosistem aplikasi multi-role skalabel (pelanggan, mitra/driver, admin) dengan pelacakan order/lokasi real-time dan sistem payout.',
          en: 'Scalable multi-role app ecosystem (customer, partner/driver, admin) with real-time order/location tracking and payouts.',
        },
        bestFor: {
          id: 'Platform on-demand, marketplace multi-vendor, logistik kurir, dan perusahaan skala menengah–enterprise.',
          en: 'On-demand platforms, multi-vendor marketplaces, delivery fleets, and scaling enterprises.',
        },
        timeline: { id: '16 – 24 Minggu', en: '16 – 24 Weeks' },
        startingTier: { id: 'Ekosistem Multi-Role', en: 'Multi-Role Ecosystem' },
        image: unsplash('1551288049-bebda4e38f71', 1200),
        secondaryImage: unsplash('1460925895917-afdab827c52f', 800),
        outcomeSummary: {
          id: 'Menghubungkan pelanggan, mitra/driver, dan tim admin dalam satu ekosistem real-time lengkap dengan peta live tracking, notifikasi, dan logika escrow/payout.',
          en: 'Unify customers, partners/drivers, and admins with live map tracking, real-time notifications, and escrow/payout workflows.',
        },
        highlights: [],
        deliverables: [
          { id: 'Alur aplikasi pelanggan & mitra/driver + konsol admin web', en: 'Customer & partner/driver app flows plus web admin console' },
          { id: 'Pelacakan peta/status live, chat/notifikasi & logika escrow/payout', en: 'Live map/status tracking, chat/notifications, and escrow/payout logic' },
          { id: 'Dokumentasi API, QA staging & pendampingan rilis store', en: 'API documentation, QA staging, and store release support' },
          { id: 'Garansi perbaikan bug 3 bulan setelah rilis', en: '3-month bug warranty after launch' },
        ],
      },
    ],
  },
};

export const PRODUCTION_STANDARDS = [
  {
    code: '01',
    image: unsplash('1554224155-6726b3ff858f', 600),
    title: {
      id: 'Sistem & Kode 100% Jadi Milik Anda',
      en: '100% Full System & Code Ownership',
    },
    description: {
      id: 'Setelah proyek selesai dan lunas, seluruh website atau aplikasi beserta akses penuhnya resmi menjadi milik perusahaan Anda tanpa biaya sewa bulanan ke kami.',
      en: 'Once completed and paid off, the entire website or app and all master access belong completely to your company with zero monthly rental fees to us.',
    },
  },
  {
    code: '02',
    image: unsplash('1556740758-90de374c12ad', 600),
    title: {
      id: 'Pembayaran Aman 2 Tahap (50% · 50%)',
      en: 'Safe 2-Stage Payment (50% · 50%)',
    },
    description: {
      id: 'Cukup 50% DP saat pengerjaan dimulai dan 50% pelunasan setelah sistem selesai diuji coba serta siap digunakan oleh tim maupun pelanggan Anda.',
      en: 'Pay 50% down payment when work begins and the remaining 50% only after the system is tested and ready for your team and customers.',
    },
  },
  {
    code: '03',
    image: unsplash('1531482615713-2afd69097998', 600),
    title: {
      id: 'Diajari Sampai Bisa + Garansi Bug 3 Bulan',
      en: 'Guided Training + 3-Month Bug Warranty',
    },
    description: {
      id: 'Tim Anda kami pandu cara pakainya langkah demi langkah. Kami juga memberikan garansi perbaikan bug selama 3 bulan penuh setelah rilis agar sistem berjalan lancar.',
      en: 'We train your team step by step and back every launch with a full 3-month bug warranty so everything runs smoothly.',
    },
  },
];

export const PLATFORM_MATRIX = [
  {
    aspect: {
      id: 'Cara Pelanggan & Staf Mengakses',
      en: 'How Customers & Staff Access It',
    },
    web: {
      id: 'Langsung buka alamat website di browser HP atau laptop tanpa perlu download apa pun.',
      en: 'Open the web address directly in any phone or laptop browser with zero downloads.',
    },
    mobile: {
      id: 'Download sekali dari Play Store atau App Store, lalu buka lewat ikon di layar HP.',
      en: 'Download once from Play Store or App Store, then open anytime from the phone home screen.',
    },
  },
  {
    aspect: {
      id: 'Kapan Pilihan Ini Paling Tepat?',
      en: 'When Is This the Best Fit?',
    },
    web: {
      id: 'Saat Anda butuh landing page, company profile, website korporat yang mudah dicari di Google, atau redesign website lama.',
      en: 'When you need a landing page, company profile, corporate website that ranks on Google, or a website redesign.',
    },
    mobile: {
      id: 'Saat Anda ingin pelanggan rutin bertransaksi lewat HP, ikut program member, atau punya tim yang bekerja di lapangan.',
      en: 'When you want repeat customer orders on mobile, loyalty memberships, or staff working out in the field.',
    },
  },
  {
    aspect: {
      id: 'Pengingat & Notifikasi ke Pengguna',
      en: 'Customer Alerts & Reminders',
    },
    web: {
      id: 'Pengingat dikirim melalui pesan WhatsApp dan Email otomatis.',
      en: 'Reminders sent via automated WhatsApp messages and Email.',
    },
    mobile: {
      id: 'Notifikasi muncul langsung di layar kunci HP pengguna (Push Notification) kapan saja.',
      en: 'Instant Push Notifications pop up directly on the user’s phone lock screen.',
    },
  },
  {
    aspect: {
      id: 'Fitur Kamera, GPS & Kondisi Sinyal Lemah',
      en: 'Camera, GPS & Weak Signal Support',
    },
    web: {
      id: 'Ideal untuk halaman profil, katalog, pengisian formulir, dan pengelolaan konten CMS di browser.',
      en: 'Ideal for brand pages, catalogs, lead forms, and CMS content management in any browser.',
    },
    mobile: {
      id: 'Bisa scan QR/barcode cepat, lacak titik GPS, foto bukti kerja, dan tetap menyimpan catatan walau sinyal lemah.',
      en: 'Fast QR/barcode scanning, live GPS tracking, photo proof, and offline saving when signal drops.',
    },
  },
  {
    aspect: {
      id: 'Rata-Rata Waktu Pengerjaan',
      en: 'Average Delivery Time',
    },
    web: {
      id: '5 Hari – 6 Minggu (Langsung tayang di domain perusahaan Anda).',
      en: '5 Days – 6 Weeks (Goes live immediately on your company domain).',
    },
    mobile: {
      id: '5 – 10 Minggu (Termasuk proses pendaftaran ke Google Play & App Store).',
      en: '5 – 10 Weeks (Includes official Google Play & App Store submission).',
    },
  },
];
