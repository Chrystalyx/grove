export const unsplash = (id, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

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
        timeline: { id: '5 – 7 Hari Kerja', en: '5 – 7 Business Days' },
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
        timeline: { id: '7 – 10 Hari Kerja', en: '7 – 10 Business Days' },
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
          { id: 'Setup domain, SSL HTTPS, SEO on-page & garansi 30 hari', en: 'Domain, HTTPS SSL, on-page SEO & 30-day support' },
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
        timeline: { id: '10 – 14 Hari Kerja', en: '10 – 14 Business Days' },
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
        timeline: { id: '2 – 3 Minggu', en: '2 – 3 Weeks' },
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
          { id: 'Garansi perbaikan 30 hari & hak milik kode 100%', en: '30-day post-launch warranty & 100% ownership' },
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
        timeline: { id: '3 – 4 Minggu', en: '3 – 4 Weeks' },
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
        timeline: { id: '4 – 6 Minggu', en: '4 – 6 Weeks' },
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
          { id: 'Optimasi SEO lengkap, garansi 30 hari & hak milik 100%', en: 'Full SEO optimization, 30-day warranty & 100% ownership' },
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
        id: 'mobile-booking',
        code: 'MOB-01',
        scopeBadge: { id: 'Android & iOS · Reservasi', en: 'Android & iOS · Booking' },
        tierType: 'customer',
        name: {
          id: 'Aplikasi Pemesanan & Reservasi (Android & iOS)',
          en: 'Booking & Reservation App (Android & iOS)',
        },
        tagline: {
          id: 'Mudahkan pelanggan memilih layanan, menentukan jadwal, dan menyelesaikan pembayaran reservasi langsung dari HP tanpa antre chat admin.',
          en: 'Let customers pick services, book time slots, and confirm payments straight from their phones without waiting on manual chats.',
        },
        bestFor: {
          id: 'Klinik kesehatan & kecantikan, barbershop/salon, studio olahraga, rental, bengkel, dan jasa layanan panggilan (home service).',
          en: 'Health & beauty clinics, salons, fitness studios, rentals, workshops, and home-service providers.',
        },
        timeline: { id: '6 – 9 Minggu', en: '6 – 9 Weeks' },
        startingTier: { id: 'Android & iPhone Siap Rilis', en: 'Android & iOS Store Ready' },
        image: unsplash('1512941937669-90a1b58e7e9c', 1200),
        secondaryImage: unsplash('1556742049-0cfed4f6a45d', 800),
        outcomeSummary: {
          id: 'Pelanggan melihat slot jadwal yang tersedia secara real-time, memesan cabang atau terapis favorit, membayar via QRIS/VA, dan menerima pengingat otomatis sebelum jadwal.',
          en: 'Customers see real-time slot availability, pick branches or specialists, pay via QRIS/VA, and receive automatic reminders.',
        },
        highlights: [
          {
            title: { id: 'Kalender Slot Real-Time Anti Bentrok', en: 'Conflict-Free Real-Time Slot Booking' },
            desc: {
              id: 'Jadwal yang sudah dipesan otomatis terkunci sehingga tidak ada lagi double booking antar pelanggan.',
              en: 'Booked time slots lock automatically so your front desk never deals with double bookings again.',
            },
          },
          {
            title: { id: 'Pengingat Otomatis Sebelum Jadwal', en: 'Automated Appointment Reminders' },
            desc: {
              id: 'Push notification otomatis mengingatkan pelanggan 1 hari dan 1 jam sebelum jadwal untuk menekan angka batal hadir.',
              en: 'Automatic push alerts remind customers ahead of appointments to cut down no-shows.',
            },
          },
          {
            title: { id: 'Pembayaran DP / Lunas via QRIS & VA', en: 'Instant Deposit & Full Payments' },
            desc: {
              id: 'Terhubung dengan payment gateway lokal agar pembayaran diverifikasi otomatis tanpa kirim bukti transfer manual.',
              en: 'Connected to local payment gateways for automatic verification without manual receipt checks.',
            },
          },
          {
            title: { id: 'Riwayat Kunjungan & Rating Layanan', en: 'Booking History & Service Ratings' },
            desc: {
              id: 'Pelanggan mudah mengulang pesanan sebelumnya dan memberikan ulasan bintang untuk menjaga kualitas tim Anda.',
              en: 'Users rebook past visits in one tap and leave star reviews to keep service quality high.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi Android & iOS siap tayang di Play Store & App Store', en: 'Android & iOS apps ready for Play Store & App Store' },
          { id: 'Dashboard admin web untuk atur jadwal, cabang & staf', en: 'Web admin dashboard to manage slots, branches & staff' },
          { id: 'Pendampingan rilis toko aplikasi & garansi 30 hari', en: 'Store publishing support & 30-day bug-fix warranty' },
        ],
      },
      {
        id: 'mobile-commerce',
        code: 'MOB-02',
        scopeBadge: { id: 'Android & iOS · E-Commerce', en: 'Android & iOS · Commerce' },
        tierType: 'customer',
        name: {
          id: 'Aplikasi Toko Online & Katalog Produk',
          en: 'Mobile Store & Product Catalog App',
        },
        tagline: {
          id: 'Toko online bermerk bisnis Anda sendiri di HP pelanggan—lengkap dengan keranjang belanja, promo flash sale, cek ongkir, dan pelacakan paket.',
          en: 'Your own branded mobile storefront on customer phones—complete with cart, flash promos, shipping rates, and order tracking.',
        },
        bestFor: {
          id: 'Brand fashion, F&B, skincare, grosir/reseller, dan distributor yang ingin membangun jalur penjualan langsung tanpa potongan komisi marketplace.',
          en: 'Fashion, F&B, skincare, wholesale/reseller brands, and distributors growing direct sales without marketplace fees.',
        },
        timeline: { id: '6 – 10 Minggu', en: '6 – 10 Weeks' },
        startingTier: { id: 'Jualan Langsung Tanpa Potongan', en: 'Zero Marketplace Commission' },
        image: unsplash('1556742049-0cfed4f6a45d', 1200),
        secondaryImage: unsplash('1556740758-90de374c12ad', 800),
        outcomeSummary: {
          id: 'Pelanggan menjelajah katalog produk, klaim voucher diskon, checkout cepat via QRIS/e-wallet, dan melacak resi pengiriman langsung di satu aplikasi.',
          en: 'Shoppers browse your catalog, apply promo vouchers, check out via QRIS/e-wallet, and track deliveries in one app.',
        },
        highlights: [
          {
            title: { id: 'Katalog Cepat dengan Filter & Varian Produk', en: 'Fast Catalog with Filters & Variants' },
            desc: {
              id: 'Tampilkan foto produk tajam, pilihan ukuran/warna, harga grosir/reseller, dan status stok real-time.',
              en: 'Showcase sharp product photography, size/color variants, tier pricing, and live inventory counts.',
            },
          },
          {
            title: { id: 'Checkout Instan & Hitung Ongkir Otomatis', en: 'One-Tap Checkout & Auto Shipping Rates' },
            desc: {
              id: 'Terintegrasi dengan kurir pengiriman dan metode pembayaran QRIS, Virtual Account, serta e-wallet.',
              en: 'Integrated with domestic couriers plus QRIS, bank virtual accounts, and e-wallet checkout.',
            },
          },
          {
            title: { id: 'Push Notification Promo & Keranjang Tertinggal', en: 'Promo Blasts & Cart Reminders' },
            desc: {
              id: 'Kirim notifikasi peluncuran produk baru atau pengingat keranjang belanja langsung ke HP pelanggan.',
              en: 'Notify customers about new drops, flash deals, or abandoned carts right on their phones.',
            },
          },
          {
            title: { id: 'Sinkronisasi Stok & Order ke Admin Web', en: 'Synced Inventory & Order Dashboard' },
            desc: {
              id: 'Kelola produk, cetak label kirim, dan pantau omzet harian secara rapi dari panel admin web.',
              en: 'Manage SKUs, shipping labels, and daily sales reports cleanly from your web admin panel.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi belanja Android & iOS sesuai identitas brand Anda', en: 'Branded Android & iOS shopping app' },
          { id: 'Dashboard admin produk, pesanan, voucher & laporan penjualan', en: 'Admin panel for SKUs, orders, vouchers & sales reports' },
          { id: 'Integrasi pembayaran & kurir + garansi perbaikan 30 hari', en: 'Payment & courier integration + 30-day warranty' },
        ],
      },
      {
        id: 'mobile-loyalty',
        code: 'MOB-03',
        scopeBadge: { id: 'Android & iOS · Retensi', en: 'Android & iOS · Retention' },
        tierType: 'customer',
        name: {
          id: 'Aplikasi Membership & Poin Loyalitas',
          en: 'Membership & Loyalty Rewards App',
        },
        tagline: {
          id: 'Ubah pembeli sekali datang menjadi pelanggan setia lewat kartu member digital QR, kumpul poin otomatis, tier VIP, dan penukaran voucher.',
          en: 'Turn one-time visitors into loyal repeat buyers with digital QR membership cards, automatic points, VIP tiers, and voucher rewards.',
        },
        bestFor: {
          id: 'Kafe & restoran, jaringan ritel, klinik kecantikan, pusat kebugaran, dan brand multi-cabang yang fokus meningkatkan repeat order.',
          en: 'Cafes & restaurants, retail chains, beauty clinics, gyms, and multi-branch brands focused on repeat business.',
        },
        timeline: { id: '5 – 8 Minggu', en: '5 – 8 Weeks' },
        startingTier: { id: 'Tingkatkan Repeat Order', en: 'Boost Repeat Purchases' },
        image: unsplash('1556740758-90de374c12ad', 1200),
        secondaryImage: unsplash('1512941937669-90a1b58e7e9c', 800),
        outcomeSummary: {
          id: 'Pelanggan cukup menunjukkan QR Member di kasir untuk mengumpulkan poin, naik level Silver/Gold/VIP, dan menukar voucher diskon kapan saja.',
          en: 'Members scan their QR code at checkout to earn points, unlock VIP tiers, and redeem rewards anytime.',
        },
        highlights: [
          {
            title: { id: 'Kartu Member Digital & Scan QR di Kasir', en: 'Digital QR Membership Card' },
            desc: {
              id: 'Tidak perlu cetak kartu fisik lagi—kasir cukup scan QR dari HP pelanggan untuk mencatat poin transaksi.',
              en: 'Eliminate plastic cards—cashiers simply scan the customer’s phone QR to award points instantly.',
            },
          },
          {
            title: { id: 'Level Membership & Hadiah Ulang Tahun', en: 'Tiered Perks & Birthday Rewards' },
            desc: {
              id: 'Atur level Bronze/Silver/Gold serta voucher otomatis saat ulang tahun pelanggan untuk menjaga kedekatan brand.',
              en: 'Configure Bronze/Silver/Gold tiers and automated birthday vouchers to delight loyal members.',
            },
          },
          {
            title: { id: 'Katalog Tukar Poin & Kode Referral', en: 'Rewards Catalog & Referral Codes' },
            desc: {
              id: 'Dorong pelanggan mengajak teman lewat kode referral berhadiah poin atau potongan harga otomatis.',
              en: 'Grow organically with built-in referral codes that reward both existing members and their friends.',
            },
          },
          {
            title: { id: 'Database Pelanggan & Analitik Retensi', en: 'Customer Database & Retention Insights' },
            desc: {
              id: 'Kenali pelanggan paling aktif, cabang terlaris, dan efektivitas setiap promo dari dashboard admin.',
              en: 'Identify top spenders, busiest branches, and promo redemption rates in one admin view.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi membership Android & iOS + fitur scan kasir', en: 'Android & iOS loyalty app + cashier QR scanning' },
          { id: 'Dashboard manajemen poin, voucher, tier & data member', en: 'Admin panel for points, vouchers, tiers & member CRM' },
          { id: 'Pelatihan tim kasir/admin & garansi 30 hari', en: 'Staff training & 30-day post-launch support' },
        ],
      },
      {
        id: 'mobile-field',
        code: 'MOB-04',
        scopeBadge: { id: 'Android & iOS · Operasional', en: 'Android & iOS · Field Ops' },
        tierType: 'internal',
        name: {
          id: 'Aplikasi Operasional Tim Lapangan & Absensi',
          en: 'Field Team Operations & Attendance App',
        },
        tagline: {
          id: 'Pantau kehadiran, rute kunjungan, checklist tugas, dan foto bukti kerja teknisi, kurir, atau sales lapangan secara real-time dengan validasi GPS.',
          en: 'Track attendance, visit routes, task checklists, and photo proof from technicians, couriers, or field sales in real time with GPS verification.',
        },
        bestFor: {
          id: 'Perusahaan logistik, distributor, kontraktor proyek, tim sales lapangan, teknisi perawatan, dan perusahaan dengan banyak cabang.',
          en: 'Logistics firms, distributors, project contractors, field sales, maintenance technicians, and multi-site teams.',
        },
        timeline: { id: '6 – 9 Minggu', en: '6 – 9 Weeks' },
        startingTier: { id: 'Kontrol Lapangan Akurat', en: 'Accurate Field Visibility' },
        image: unsplash('1586528116311-ad8dd3c8310d', 1200),
        secondaryImage: unsplash('1531482615713-2afd69097998', 800),
        outcomeSummary: {
          id: 'Staf lapangan melakukan check-in GPS, mengambil foto bukti kerja berstempel waktu, serta mengirim laporan harian langsung ke dashboard kantor pusat—bahkan saat sinyal lemah.',
          en: 'Field staff clock in via GPS, snap timestamped proof photos, and submit daily reports to HQ—even when signal is spotty.',
        },
        highlights: [
          {
            title: { id: 'Absensi Selfie + Validasi Titik GPS', en: 'Selfie Check-In + GPS Geofencing' },
            desc: {
              id: 'Pastikan kehadiran dan kunjungan pelanggan tercatat akurat lengkap dengan koordinat lokasi dan jam masuk.',
              en: 'Verify staff attendance and client visits accurately with location coordinates and server timestamps.',
            },
          },
          {
            title: { id: 'Daftar Tugas Harian & Foto Bukti Kerja', en: 'Daily Task Lists & Photo Proof' },
            desc: {
              id: 'Staf menerima penugasan harian di HP dan mengunggah foto sebelum-sesudah atau tanda tangan digital penerima.',
              en: 'Assign daily jobs directly to phones and collect before/after photos or digital customer signatures.',
            },
          },
          {
            title: { id: 'Tetap Berjalan Saat Sinyal Lemah (Offline-First)', en: 'Works Through Weak Signal (Offline-First)' },
            desc: {
              id: 'Data kunjungan dan foto tersimpan aman di perangkat lalu tersinkronisasi otomatis begitu sinyal kembali stabil.',
              en: 'Logs and photos save locally on the device and sync automatically once connectivity returns.',
            },
          },
          {
            title: { id: 'Rekap Kinerja & Ekspor Laporan Kantor', en: 'Automated Attendance & Job Reports' },
            desc: {
              id: 'Supervisor dapat memantau progres tim secara langsung dan mengekspor rekap absensi atau tugas dalam satu klik.',
              en: 'Supervisors monitor live team progress and export attendance or job sheets in one click.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi tim lapangan Android & iOS (offline-ready)', en: 'Offline-ready Android & iOS field staff app' },
          { id: 'Dashboard monitoring GPS, penugasan & rekap laporan', en: 'Web console for GPS monitoring, dispatch & reports' },
          { id: 'Pelatihan supervisor & garansi teknis 30 hari', en: 'Supervisor training & 30-day technical warranty' },
        ],
      },
      {
        id: 'mobile-executive',
        code: 'MOB-05',
        scopeBadge: { id: 'Android & iOS · Manajemen', en: 'Android & iOS · Executive' },
        tierType: 'internal',
        name: {
          id: 'Aplikasi Pantauan Bisnis & Laporan Pemilik',
          en: 'Business Monitoring & Owner Report App',
        },
        tagline: {
          id: 'Pantau omzet harian, arus kas, stok kritis, performa cabang, dan lakukan persetujuan transaksi penting langsung dari HP Anda kapan saja.',
          en: 'Monitor daily revenue, cash flow, low-stock alerts, branch performance, and approve key transactions from your phone anytime.',
        },
        bestFor: {
          id: 'Pemilik bisnis, direktur, dan manajer operasional yang sering beraktivitas di luar kantor namun butuh angka bisnis real-time.',
          en: 'Business owners, directors, and operations managers who travel frequently yet need real-time business numbers.',
        },
        timeline: { id: '5 – 8 Minggu', en: '5 – 8 Weeks' },
        startingTier: { id: 'Keputusan Cepat dari Genggaman', en: 'Decisions at Your Fingertips' },
        image: unsplash('1551288049-bebda4e38f71', 1200),
        secondaryImage: unsplash('1460925895917-afdab827c52f', 800),
        outcomeSummary: {
          id: 'Tanpa menunggu rekap Excel sore hari, Anda langsung melihat grafik penjualan per cabang, saldo kas, serta menyetujui pengajuan pembelian dalam 1 ketukan.',
          en: 'Skip waiting for end-of-day spreadsheets—view live branch sales charts, cash balances, and approve requests in one tap.',
        },
        highlights: [
          {
            title: { id: 'Ringkasan Omzet, Laba & Performa Cabang', en: 'Live Revenue, Profit & Branch KPIs' },
            desc: {
              id: 'Visualisasi grafik bersih yang membandingkan performa hari ini, minggu ini, dan bulan lalu dalam satu layar.',
              en: 'Clean visual charts comparing today, this week, and last month across branches on a single screen.',
            },
          },
          {
            title: { id: 'Persetujuan Pengajuan 1 Ketukan (Approval)', en: 'One-Tap Request Approvals' },
            desc: {
              id: 'Terima notifikasi saat ada pengajuan biaya, diskon besar, atau PO baru, lalu setujui atau tolak langsung dari HP.',
              en: 'Get instant alerts for expense requests, large discounts, or purchase orders and approve or reject on the go.',
            },
          },
          {
            title: { id: 'Peringatan Dini Stok & Target Harian', en: 'Smart Low-Stock & Target Alerts' },
            desc: {
              id: 'Sistem otomatis memberi peringatan jika stok produk menipis atau ada anomali transaksi di cabang.',
              en: 'Automatic alerts warn you when key inventory runs low or unusual transactions occur at any branch.',
            },
          },
          {
            title: { id: 'Keamanan Akses Khusus Manajemen', en: 'Executive-Grade Biometric Security' },
            desc: {
              id: 'Dilengkapi login biometrik (Face ID / Sidik Jari) dan hak akses berbasis peran untuk menjaga kerahasiaan data finansial.',
              en: 'Protected with Face ID / fingerprint login and role-based permissions to safeguard sensitive financial data.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi eksekutif Android & iOS terhubung ke sistem Anda', en: 'Executive Android & iOS app connected to your data' },
          { id: 'Fitur notifikasi approval & ringkasan laporan otomatis', en: 'Approval alerts & automated executive KPI summaries' },
          { id: 'Pengaturan keamanan akun manajemen & garansi 30 hari', en: 'Management security setup & 30-day support' },
        ],
      },
      {
        id: 'mobile-support',
        code: 'MOB-06',
        scopeBadge: { id: 'Android & iOS · Layanan Klien', en: 'Android & iOS · Support' },
        tierType: 'customer',
        name: {
          id: 'Aplikasi Layanan Pelanggan & Notifikasi Real-Time',
          en: 'Customer Service & Real-Time Notification App',
        },
        tagline: {
          id: 'Tingkatkan kepuasan pelanggan lewat tiket bantuan, live chat terstruktur, riwayat garansi/tagihan, dan notifikasi status pengerjaan secara real-time.',
          en: 'Elevate customer satisfaction with structured support tickets, live chat, billing/warranty history, and real-time service status updates.',
        },
        bestFor: {
          id: 'Penyedia layanan berlangganan (ISP, properti/apartemen, SaaS, bengkel resmi, dan perusahaan jasa B2B) yang menangani banyak tiket klien.',
          en: 'Subscription businesses, property management, service centers, and B2B service firms handling ongoing client support.',
        },
        timeline: { id: '5 – 8 Minggu', en: '5 – 8 Weeks' },
        startingTier: { id: 'Respons Cepat & Terukur', en: 'Fast, Trackable Support' },
        image: unsplash('1522071820081-009f0129c71c', 1200),
        secondaryImage: unsplash('1531482615713-2afd69097998', 800),
        outcomeSummary: {
          id: 'Pelanggan melaporkan kendala lengkap dengan foto, memantau progres penanganan secara transparan, dan menerima pemberitahuan instan begitu tiket selesai.',
          en: 'Clients submit issues with photos, watch resolution progress transparently, and get notified the instant their ticket is resolved.',
        },
        highlights: [
          {
            title: { id: 'Tiket Bantuan & Lampiran Foto Langsung', en: 'Support Tickets with Instant Photo Upload' },
            desc: {
              id: 'Setiap permintaan bantuan tercatat rapi dengan nomor tiket sehingga tidak ada keluhan pelanggan yang terlewat.',
              en: 'Every inquiry gets a tracked ticket number with photo attachments so no client issue slips through.',
            },
          },
          {
            title: { id: 'Live Chat & Pemberitahuan Status Instan', en: 'Live Chat & Real-Time Status Updates' },
            desc: {
              id: 'Pelanggan langsung mendapat push notification setiap kali admin membalas pesan atau memperbarui status pengerjaan.',
              en: 'Push notifications alert clients immediately whenever support replies or updates resolution progress.',
            },
          },
          {
            title: { id: 'Pusat Informasi, Tagihan & Riwayat Layanan', en: 'Self-Service FAQ, Billing & History' },
            desc: {
              id: 'Sediakan panduan mandiri, riwayat invoice/pembayaran, dan status garansi agar beban tim CS lebih ringan.',
              en: 'Give clients self-service guides, invoice history, and warranty records to reduce repetitive CS load.',
            },
          },
          {
            title: { id: 'Dashboard SLA & Penilaian Kepuasan Klien', en: 'SLA Tracking & CSAT Ratings' },
            desc: {
              id: 'Ukur kecepatan respon tim CS dan skor kepuasan pelanggan setelah setiap tiket selesai ditangani.',
              en: 'Measure team response times and collect customer satisfaction ratings as soon as tickets close.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi layanan pelanggan Android & iOS', en: 'Customer service Android & iOS mobile app' },
          { id: 'Dashboard helpdesk web, manajemen tiket & notifikasi', en: 'Web helpdesk console, ticket queue & push center' },
          { id: 'Pelatihan tim CS & garansi teknis 30 hari', en: 'Support team onboarding & 30-day warranty' },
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
      id: 'Diajari Sampai Bisa + Garansi 30 Hari',
      en: 'Guided Training + 30-Day Warranty',
    },
    description: {
      id: 'Tim Anda kami pandu cara pakainya langkah demi langkah. Kami juga mendampingi selama 30 hari penuh setelah rilis untuk memastikan semuanya berjalan lancar.',
      en: 'We train your team step by step and stay by your side for 30 full days after launch to make sure everything runs smoothly.',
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
