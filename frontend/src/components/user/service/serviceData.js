export const unsplash = (id, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const HERO_SHOWCASE = {
  overview: {
    mainImage: unsplash('1522071820081-009f0129c71c', 1200),
    secondaryImage: unsplash('1551434678-e076c223a692', 900),
    caption: {
      id: 'Sistem web & aplikasi mobile yang dirancang agar tim Anda bekerja lebih cepat dan pelanggan lebih mudah bertransaksi.',
      en: 'Web systems and mobile apps designed so your team works faster and your customers buy with ease.',
    },
    stats: [
      {
        value: '3–10',
        unit: { id: 'Minggu', en: 'Weeks' },
        label: { id: 'Rata-rata waktu rilis siap pakai', en: 'Average time to launch ready-to-use' },
      },
      {
        value: '100%',
        unit: { id: 'Hak Milik', en: 'Ownership' },
        label: { id: 'Sistem & kode penuh milik Anda', en: 'Full system & code ownership' },
      },
    ],
  },
  web: {
    mainImage: unsplash('1460925895917-afdab827c52f', 1200),
    secondaryImage: unsplash('1551288049-bebda4e38f71', 900),
    caption: {
      id: 'Website profesional dan dashboard operasional yang bisa diakses langsung dari laptop maupun HP tanpa instalasi.',
      en: 'Professional websites and operational dashboards accessible directly from any laptop or phone without installation.',
    },
    stats: [
      {
        value: '3–8',
        unit: { id: 'Minggu', en: 'Weeks' },
        label: { id: 'Target pengerjaan terukur', en: 'Measured delivery timeline' },
      },
      {
        value: '24/7',
        unit: { id: 'Online', en: 'Online' },
        label: { id: 'Bisa diakses dari perangkat apa pun', en: 'Accessible from any device' },
      },
    ],
  },
  mobile: {
    mainImage: unsplash('1512941937669-90a1b58e7e9c', 1200),
    secondaryImage: unsplash('1556742049-0cfed4f6a45d', 900),
    caption: {
      id: 'Aplikasi Android & iPhone yang nyaman di genggaman, lengkap dengan pengingat otomatis dan akses kamera.',
      en: 'Android & iPhone apps built for everyday ease, complete with instant alerts and camera scanning.',
    },
    stats: [
      {
        value: 'iOS &',
        unit: { id: 'Android', en: 'Android' },
        label: { id: 'Siap tayang di App Store & Play Store', en: 'Ready for App Store & Play Store' },
      },
      {
        value: '5–10',
        unit: { id: 'Minggu', en: 'Weeks' },
        label: { id: 'Dari ide sampai siap diunduh', en: 'From concept to downloadable app' },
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
      id: 'Layanan 01 · Website & Sistem Kerja',
      en: 'Service 01 · Websites & Work Systems',
    },
    title: {
      id: 'Web Development',
      en: 'Web Development',
    },
    subtitle: {
      id: 'Website Bisnis, Toko Online & Sistem Operasional Kantor',
      en: 'Business Websites, Online Stores & Office Operational Systems',
    },
    heroImage: unsplash('1460925895917-afdab827c52f', 1200),
    contextPhoto: unsplash('1552664730-d307ca884978', 900),
    description: {
      id: 'Cocok untuk Anda yang ingin meningkatkan kepercayaan calon klien lewat website resmi, menerima pesanan otomatis, atau merapikan pekerjaan kantor yang selama ini masih tercecer di banyak file spreadsheet.',
      en: 'Ideal when you want to win client trust with an official website, accept orders automatically, or tidy up office workflows that are still scattered across spreadsheets.',
    },
    plainSummary: {
      id: 'Cukup buka dari browser di laptop atau HP. Pelanggan maupun staf Anda langsung bisa menggunakannya tanpa perlu mengunduh aplikasi apa pun.',
      en: 'Just open a browser on any laptop or phone. Both your customers and your staff can use it right away with zero app downloads.',
    },
    mockupUrl: 'app.grove-enterprise.id/dashboard',
    mockupImage: unsplash('1460925895917-afdab827c52f', 1200),
    visualHighlights: [
      {
        title: {
          id: 'Tampil Meyakinkan di Depan Klien',
          en: 'Look Credible in Front of Clients',
        },
        description: {
          id: 'Desain bersih dan cepat dibuka dari HP maupun laptop sehingga calon pembeli langsung percaya pada bisnis Anda.',
          en: 'Clean design that loads fast on phones and laptops so prospects immediately trust your business.',
        },
        image: unsplash('1497215728101-856f4ea42174', 800),
      },
      {
        title: {
          id: 'Pekerjaan Tim Lebih Terkontrol',
          en: 'Team Work Under Control',
        },
        description: {
          id: 'Semua data pesanan, stok, dan laporan keuangan terkumpul rapi di satu layar yang bisa Anda pantau kapan saja.',
          en: 'Orders, inventory, and financial reports stay organized on a single screen you can check anytime.',
        },
        image: unsplash('1551288049-bebda4e38f71', 800),
      },
      {
        title: {
          id: 'Mudah Diedit Sendiri Tanpa Koding',
          en: 'Easy to Update Without Coding',
        },
        description: {
          id: 'Ganti foto produk, perbarui harga, atau tambah artikel berita semudah mengisi formulir biasa.',
          en: 'Swap product photos, update prices, or post company news as easily as filling out a simple form.',
        },
        image: unsplash('1542744173-8e7e53415bb0', 800),
      },
    ],
    idealForList: [
      {
        id: 'Perusahaan yang butuh website resmi agar mudah ditemukan di Google dan dipercaya calon mitra.',
        en: 'Companies that need an official website to rank on Google and earn partner trust.',
      },
      {
        id: 'Pemilik usaha yang ingin mengganti pencatatan manual menjadi sistem otomatis yang rapi.',
        en: 'Business owners ready to replace manual bookkeeping with a clean automated system.',
      },
      {
        id: 'Brand atau distributor yang ingin menerima pesanan dan pembayaran online 24 jam.',
        en: 'Brands or distributors looking to accept online orders and payments 24/7.',
      },
    ],
    solutions: [
      {
        id: 'web-profile',
        code: 'WEB-01',
        name: {
          id: 'Website Company Profile & Landing Page Penjualan',
          en: 'Company Profile Website & Sales Landing Page',
        },
        tagline: {
          id: 'Wajah resmi bisnis Anda di internet agar calon pelanggan yakin dan langsung menghubungi tim Anda.',
          en: 'Your official digital storefront built to convince visitors and turn them into direct inquiries.',
        },
        bestFor: {
          id: 'Perusahaan jasa, klinik, kontraktor, konsultan, sekolah, dan brand yang ingin tampil profesional.',
          en: 'Service firms, clinics, contractors, consultants, schools, and brands that need a strong presence.',
        },
        timeline: { id: '3 – 4 Minggu', en: '3 – 4 Weeks' },
        startingTier: { id: 'Siap Cepat & Praktis', en: 'Fast & Practical Launch' },
        image: unsplash('1497366216548-37526070297c', 1200),
        secondaryImage: unsplash('1486406146926-c627a92ad1ab', 800),
        outcomeSummary: {
          id: 'Calon klien bisa melihat profil bisnis, portofolio proyek, dan langsung menekan tombol WhatsApp atau formulir penawaran dalam hitungan detik.',
          en: 'Prospects can browse your profile, review past projects, and tap WhatsApp or request a quote within seconds.',
        },
        highlights: [
          {
            title: { id: 'Desain Eksklusif Sesuai Karakter Bisnis', en: 'Custom Design Matched to Your Brand' },
            desc: {
              id: 'Tampilan dirancang khusus mengikuti warna dan identitas perusahaan Anda, terlihat rapi di layar HP maupun komputer.',
              en: 'Tailored to your company colors and identity, looking sharp on both mobile phones and desktop screens.',
            },
          },
          {
            title: { id: 'Mudah Ditemukan di Pencarian Google', en: 'Easy to Find on Google Search' },
            desc: {
              id: 'Struktur halaman disiapkan agar nama bisnis dan layanan Anda lebih mudah muncul saat dicari calon pelanggan.',
              en: 'Structured so your business name and services show up clearly when customers search online.',
            },
          },
          {
            title: { id: 'Tombol WhatsApp & Formulir Klien Otomatis', en: 'Direct WhatsApp & Inquiry Forms' },
            desc: {
              id: 'Setiap pesan atau permintaan penawaran dari pengunjung langsung masuk ke WhatsApp atau email tim sales Anda.',
              en: 'Every visitor inquiry or quote request goes straight to your sales team on WhatsApp or email.',
            },
          },
          {
            title: { id: 'Halaman Admin Mudah untuk Ganti Konten', en: 'Simple Admin Page for Content Updates' },
            desc: {
              id: 'Staf Anda bisa mengubah teks, mengganti foto galeri, atau menambah berita terbaru kapan saja tanpa bantuan teknisi.',
              en: 'Your staff can edit text, swap gallery photos, or publish news anytime without calling a technician.',
            },
          },
        ],
        deliverables: [
          { id: 'Website resmi siap pakai dengan domain perusahaan Anda', en: 'Live official website on your company domain' },
          { id: 'Halaman admin untuk ubah foto, layanan, dan artikel', en: 'Admin panel to update photos, services, and articles' },
          { id: 'Panduan singkat pemakaian & garansi pendampingan 30 hari', en: 'Quick-start guide & 30-day support warranty' },
        ],
      },
      {
        id: 'web-commerce',
        code: 'WEB-02',
        name: {
          id: 'Toko Online & Katalog Pemesanan Otomatis',
          en: 'Online Store & Automated Order Catalog',
        },
        tagline: {
          id: 'Terima pesanan pelanggan 24 jam lengkap dengan hitung ongkir dan pembayaran otomatis.',
          en: 'Accept customer orders 24/7 with automatic shipping calculation and instant payment confirmation.',
        },
        bestFor: {
          id: 'Brand retail, distributor, grosir B2B, F&B, dan toko yang ingin jualan langsung tanpa potongan komisi marketplace.',
          en: 'Retail brands, B2B wholesalers, F&B businesses, and stores selling direct without marketplace commission cuts.',
        },
        timeline: { id: '4 – 6 Minggu', en: '4 – 6 Weeks' },
        startingTier: { id: 'Fokus Pertumbuhan Omzet', en: 'Revenue Growth Focus' },
        image: unsplash('1556740738-b6a63e27c4df', 1200),
        secondaryImage: unsplash('1441986300917-64674bd600d8', 800),
        outcomeSummary: {
          id: 'Pelanggan bisa memilih produk, memilih kurir pengiriman, dan membayar langsung lewat QRIS, Virtual Account, atau transfer tanpa harus menunggu admin membalas chat satu per satu.',
          en: 'Shoppers pick products, choose shipping couriers, and pay via QRIS or bank transfer without waiting for an admin to reply to every chat.',
        },
        highlights: [
          {
            title: { id: 'Katalog Produk yang Mudah Dicari', en: 'Easy-to-Browse Product Catalog' },
            desc: {
              id: 'Tampilkan foto produk, pilihan ukuran atau warna, harga grosir, serta sisa stok yang otomatis berkurang saat dibeli.',
              en: 'Showcase product photos, size or color variants, wholesale tiers, and live stock that updates automatically.',
            },
          },
          {
            title: { id: 'Pembayaran & Hitung Ongkir Otomatis', en: 'Automatic Payment & Shipping Rates' },
            desc: {
              id: 'Terhubung dengan pembayaran QRIS, transfer bank, dan cek ongkos kirim ke seluruh Indonesia secara langsung.',
              en: 'Connected to QRIS, bank transfers, and instant nationwide courier rate calculations.',
            },
          },
          {
            title: { id: 'Atur Promo, Diskon & Voucher Sendiri', en: 'Run Your Own Promos & Vouchers' },
            desc: {
              id: 'Buat program potongan harga, paket bundling, atau harga khusus pelanggan tetap kapan pun Anda mau.',
              en: 'Create discount campaigns, product bundles, or wholesale member pricing whenever you want.',
            },
          },
          {
            title: { id: 'Rekap Penjualan & Cetak Label Pengiriman', en: 'Sales Recap & Shipping Label Printing' },
            desc: {
              id: 'Admin cukup membuka satu layar untuk melihat pesanan lunas, mencetak label paket, dan mengunduh laporan penjualan.',
              en: 'Admins open one screen to see paid orders, print parcel labels, and download sales reports.',
            },
          },
        ],
        deliverables: [
          { id: 'Website toko online lengkap dengan keranjang belanja', en: 'Full online store website with shopping cart' },
          { id: 'Integrasi pembayaran otomatis & perhitungan kurir', en: 'Automated payment gateway & courier calculation' },
          { id: 'Dashboard pengelola pesanan, stok, dan laporan omzet', en: 'Order, inventory, and revenue management dashboard' },
        ],
      },
      {
        id: 'web-erp',
        code: 'WEB-03',
        name: {
          id: 'Sistem Operasional Kantor & Dashboard Manajemen',
          en: 'Office Operations System & Management Dashboard',
        },
        tagline: {
          id: 'Satukan pencatatan cabang, gudang, keuangan, dan kinerja staf ke dalam satu sistem yang rapi.',
          en: 'Unify branch records, inventory, finance, and staff workflows into one organized system.',
        },
        bestFor: {
          id: 'Perusahaan dengan banyak staf atau cabang yang ingin berhenti memakai ratusan file Excel terpisah.',
          en: 'Multi-staff or multi-branch companies ready to replace dozens of disconnected spreadsheets.',
        },
        timeline: { id: '6 – 8 Minggu', en: '6 – 8 Weeks' },
        startingTier: { id: 'Efisiensi Operasional', en: 'Operational Efficiency' },
        image: unsplash('1551288049-bebda4e38f71', 1200),
        secondaryImage: unsplash('1454165804606-c3d57bc86b40', 800),
        outcomeSummary: {
          id: 'Pemilik bisnis tidak perlu lagi menunggu laporan mingguan. Buka sistem kapan saja untuk melihat stok barang, tagihan berjalan, dan progres kerja tiap divisi secara langsung.',
          en: 'Owners no longer wait for weekly recaps. Open the system anytime to see live inventory, active invoices, and team progress.',
        },
        highlights: [
          {
            title: { id: 'Alur Kerja Mengikuti Cara Bisnis Anda Berjalan', en: 'Workflows Built Around Your Business' },
            desc: {
              id: 'Sistem menyesuaikan SOP perusahaan Anda, mulai dari pengajuan pembelian, persetujuan atasan, hingga surat jalan.',
              en: 'Tailored to your company SOPs, from purchase requests and manager approvals to delivery notes.',
            },
          },
          {
            title: { id: 'Pembagian Akses Tiap Staf & Cabang', en: 'Separate Access for Every Staff & Branch' },
            desc: {
              id: 'Admin gudang, kasir, sales, dan direksi masing-masing hanya melihat menu yang sesuai dengan tugasnya.',
              en: 'Warehouse staff, cashiers, sales reps, and directors each see only the menus relevant to their role.',
            },
          },
          {
            title: { id: 'Laporan Keuangan & Operasional Sekali Klik', en: 'One-Click Financial & Operational Reports' },
            desc: {
              id: 'Unduh laporan harian atau bulanan dalam format Excel dan PDF siap cetak kapan pun dibutuhkan.',
              en: 'Download daily or monthly reports in print-ready Excel and PDF formats whenever needed.',
            },
          },
          {
            title: { id: 'Catatan Riwayat Aktivitas yang Transparan', en: 'Clear Activity History to Prevent Errors' },
            desc: {
              id: 'Setiap perubahan data tercatat rapi siapa yang mengubah dan kapan waktunya sehingga meminimalkan selisih data.',
              en: 'Every update is logged with who made the change and when, reducing costly data discrepancies.',
            },
          },
        ],
        deliverables: [
          { id: 'Sistem kerja internal berbasis web sesuai alur bisnis Anda', en: 'Custom web-based internal system matched to your workflow' },
          { id: 'Pengaturan hak akses untuk tiap jabatan dan cabang', en: 'Role and branch access setup for your entire team' },
          { id: 'Pelatihan penggunaan untuk tim & dokumentasi lengkap', en: 'Team onboarding session & complete usage guide' },
        ],
      },
      {
        id: 'web-saas',
        code: 'WEB-04',
        name: {
          id: 'Portal Pelanggan, Booking & Layanan Berlangganan',
          en: 'Customer Portal, Booking & Membership Platform',
        },
        tagline: {
          id: 'Bangun platform digital tempat pelanggan Anda bisa membuat akun, memesan jadwal, atau berlangganan layanan.',
          en: 'Build a digital platform where your customers create accounts, book schedules, or subscribe to services.',
        },
        bestFor: {
          id: 'Lembaga kursus, klinik reservasi, penyewaan aset, komunitas berbayar, atau startup produk digital.',
          en: 'Training centers, reservation clinics, equipment rentals, paid communities, or digital startups.',
        },
        timeline: { id: '6 – 8 Minggu', en: '6 – 8 Weeks' },
        startingTier: { id: 'Produk Digital Mandiri', en: 'Scalable Digital Product' },
        image: unsplash('1522071820081-009f0129c71c', 1200),
        secondaryImage: unsplash('1531403009284-440f080d1e12', 800),
        outcomeSummary: {
          id: 'Pelanggan memiliki halaman akun sendiri untuk memilih jadwal, melihat riwayat transaksi, mengunduh dokumen, dan memperpanjang masa aktif layanan secara mandiri.',
          en: 'Customers get their own account page to book slots, view transaction history, download documents, and renew memberships on their own.',
        },
        highlights: [
          {
            title: { id: 'Halaman Akun Khusus untuk Tiap Pelanggan', en: 'Personal Account Area for Every Customer' },
            desc: {
              id: 'Pelanggan bisa daftar dan masuk dengan mudah untuk memantau status pesanan atau layanan milik mereka sendiri.',
              en: 'Customers sign up and log in easily to track their own bookings, documents, or active services.',
            },
          },
          {
            title: { id: 'Sistem Booking Jadwal Tanpa Bentrok', en: 'Conflict-Free Schedule & Slot Booking' },
            desc: {
              id: 'Kalender ketersediaan otomatis mengunci jam atau unit yang sudah dipesan agar tidak terjadi jadwal ganda.',
              en: 'Live availability calendars automatically lock booked slots or units so double-bookings never happen.',
            },
          },
          {
            title: { id: 'Tagihan & Pengingat Perpanjangan Otomatis', en: 'Automated Invoices & Renewal Reminders' },
            desc: {
              id: 'Kirim tagihan bulanan atau pengingat jadwal secara otomatis ke email dan WhatsApp pelanggan.',
              en: 'Send monthly invoices or appointment reminders automatically to customer email and WhatsApp.',
            },
          },
          {
            title: { id: 'Dashboard Pantau Pertumbuhan Member', en: 'Member & Revenue Growth Dashboard' },
            desc: {
              id: 'Lihat jumlah pelanggan aktif, jadwal terpadat, dan pemasukan bulanan dalam grafik yang mudah dipahami.',
              en: 'See active members, peak booking hours, and monthly income in clear, easy-to-read charts.',
            },
          },
        ],
        deliverables: [
          { id: 'Portal login pelanggan & halaman depan publik', en: 'Customer login portal & public landing page' },
          { id: 'Sistem manajemen jadwal, kuota, dan pembayaran member', en: 'Schedule, quota, and membership payment management' },
          { id: 'Panel kendali utama untuk pemilik bisnis & admin', en: 'Master control panel for business owners & admins' },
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
      id: 'Aplikasi Smartphone untuk Pelanggan Setia & Tim Lapangan',
      en: 'Smartphone Apps for Loyal Customers & Field Teams',
    },
    heroImage: unsplash('1512941937669-90a1b58e7e9c', 1200),
    contextPhoto: unsplash('1556742049-0cfed4f6a45d', 900),
    description: {
      id: 'Hadirkan bisnis Anda langsung di layar HP pelanggan atau lengkapi tim lapangan dengan aplikasi kerja yang praktis. Sekali sentuh untuk pesan layanan, scan barcode, kirim foto laporan, atau terima notifikasi promo.',
      en: 'Put your business right on your customers’ home screens or equip field staff with a practical work app. One tap to book services, scan barcodes, send photo reports, or receive promo alerts.',
    },
    plainSummary: {
      id: 'Kami buatkan aplikasi yang berjalan mulus di Android maupun iPhone, serta kami bantu proses pendaftarannya hingga resmi tayang di Google Play Store dan Apple App Store.',
      en: 'We build apps that run smoothly on both Android and iPhone, and handle the submission process until your app is live on Google Play Store and Apple App Store.',
    },
    mockupImage: unsplash('1551650975-87deedd944c3', 900),
    visualHighlights: [
      {
        title: {
          id: 'Selalu Ada di Genggaman Pelanggan',
          en: 'Always in Your Customer’s Hand',
        },
        description: {
          id: 'Pelanggan tidak perlu mengetik alamat web. Cukup ketuk ikon aplikasi Anda di layar HP untuk kembali berbelanja.',
          en: 'Customers never have to type a web address. One tap on your app icon brings them right back to buy again.',
        },
        image: unsplash('1512941937669-90a1b58e7e9c', 800),
      },
      {
        title: {
          id: 'Kirim Notifikasi Promo Gratis Kapan Saja',
          en: 'Send Instant Promo Alerts Anytime',
        },
        description: {
          id: 'Kabari info diskon, status pesanan, atau pengingat jadwal langsung ke layar kunci HP pelanggan.',
          en: 'Send discount announcements, order updates, or appointment reminders straight to the phone lock screen.',
        },
        image: unsplash('1556742049-0cfed4f6a45d', 800),
      },
      {
        title: {
          id: 'Manfaatkan Kamera, GPS & Tetap Jalan Saat Sinyal Lemah',
          en: 'Use Camera, GPS & Work Through Weak Signal',
        },
        description: {
          id: 'Cocok untuk scan QR, foto bukti kerja, lacak lokasi kurir, dan tetap menyimpan catatan meski sinyal sedang susah.',
          en: 'Built for QR scanning, photo proof, courier tracking, and saving work records even when signal drops.',
        },
        image: unsplash('1586528116311-ad8dd3c8310d', 800),
      },
    ],
    idealForList: [
      {
        id: 'Bisnis dengan pelanggan rutin yang ingin meningkatkan transaksi berulang lewat aplikasi & poin member.',
        en: 'Businesses with repeat buyers looking to boost retention through an app and member points.',
      },
      {
        id: 'Perusahaan dengan kurir, teknisi, sales keliling, atau pengawas proyek yang bekerja di luar kantor.',
        en: 'Companies with couriers, technicians, field sales, or site supervisors working outside the office.',
      },
      {
        id: 'Usaha layanan antar-jemput, reservasi klinik, kebugaran, atau pemesanan jasa berbasis lokasi.',
        en: 'Delivery services, clinics, fitness studios, or location-based service booking businesses.',
      },
    ],
    solutions: [
      {
        id: 'mobile-consumer',
        code: 'MOB-01',
        name: {
          id: 'Aplikasi Pemesanan Layanan & Belanja Pelanggan',
          en: 'Customer Booking & Shopping Mobile App',
        },
        tagline: {
          id: 'Mudahkan pelanggan memesan produk atau jasa Anda kapan saja langsung dari HP mereka.',
          en: 'Make it effortless for customers to order your products or book services right from their phones.',
        },
        bestFor: {
          id: 'Bisnis layanan on-demand, klinik kecantikan/kesehatan, olahraga, transportasi, dan brand retail.',
          en: 'On-demand services, health & beauty clinics, fitness studios, transport, and retail brands.',
        },
        timeline: { id: '6 – 10 Minggu', en: '6 – 10 Weeks' },
        startingTier: { id: 'Android & iPhone Siap Pakai', en: 'Android & iPhone Ready' },
        image: unsplash('1512941937669-90a1b58e7e9c', 1200),
        secondaryImage: unsplash('1556742049-0cfed4f6a45d', 800),
        outcomeSummary: {
          id: 'Pelanggan bisa memilih layanan, menentukan titik jemput atau cabang terdekat lewat peta, membayar lewat QRIS/E-Wallet, dan memantau status pesanan secara langsung.',
          en: 'Users pick services, select pickup spots or nearest branches on a map, pay via QRIS/e-wallet, and watch live order status.',
        },
        highlights: [
          {
            title: { id: 'Pendaftaran Mudah & Nyaman Dipakai', en: 'Simple Sign-Up & Everyday Ease' },
            desc: {
              id: 'Pelanggan cukup masuk dengan nomor HP atau akun Google, lalu bisa langsung memilih produk atau jadwal layanan.',
              en: 'Users sign in with their phone number or Google account and start ordering or booking right away.',
            },
          },
          {
            title: { id: 'Notifikasi Status Pesanan Otomatis', en: 'Live Order Status Notifications' },
            desc: {
              id: 'Pelanggan otomatis mendapat kabar di layar HP saat pesanan diproses, dikirim, atau jadwal konsultasi dimulai.',
              en: 'Customers automatically receive phone alerts when orders are processed, shipped, or about to start.',
            },
          },
          {
            title: { id: 'Pembayaran Praktis & Pemilihan Lokasi Peta', en: 'Instant Payments & Map Pinning' },
            desc: {
              id: 'Dukung pembayaran QRIS, Virtual Account, serta penentuan alamat pengiriman akurat menggunakan GPS HP.',
              en: 'Supports QRIS, bank virtual accounts, and accurate delivery address pinning using phone GPS.',
            },
          },
          {
            title: { id: 'Chat Bantuan & Ulasan Bintang Pelanggan', en: 'In-App Support Chat & Star Reviews' },
            desc: {
              id: 'Tersedia fitur obrolan langsung dengan admin serta penilaian kepuasan setelah layanan selesai.',
              en: 'Includes direct chat with your admin team and customer star ratings after each completed order.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi Android & iOS siap unduh di Play Store & App Store', en: 'Android & iOS apps published on Play Store & App Store' },
          { id: 'Dashboard admin web untuk kelola pesanan & katalog', en: 'Web admin dashboard to manage orders & catalog' },
          { id: 'Pendampingan rilis & garansi perbaikan 30 hari', en: 'Store release assistance & 30-day bug-fix warranty' },
        ],
      },
      {
        id: 'mobile-field',
        code: 'MOB-02',
        name: {
          id: 'Aplikasi Tim Lapangan, Kurir & Inspeksi Cabang',
          en: 'Field Team, Courier & Branch Inspection App',
        },
        tagline: {
          id: 'Pantau tugas tim di luar kantor lengkap dengan bukti foto, titik lokasi GPS, dan tanda tangan di layar HP.',
          en: 'Track field assignments with photo proof, GPS location stamps, and on-screen digital signatures.',
        },
        bestFor: {
          id: 'Perusahaan logistik, distributor, kontraktor, teknisi servis, dan manajemen gedung atau gudang.',
          en: 'Logistics firms, distributors, contractors, service technicians, and facility or warehouse teams.',
        },
        timeline: { id: '6 – 9 Minggu', en: '6 – 9 Weeks' },
        startingTier: { id: 'Kontrol Lapangan Akurat', en: 'Accurate Field Control' },
        image: unsplash('1586528116311-ad8dd3c8310d', 1200),
        secondaryImage: unsplash('1581092160607-ee22621dd758', 800),
        outcomeSummary: {
          id: 'Staf lapangan menerima daftar tugas harian di HP, memotret hasil pekerjaan atau barang yang dikirim, lalu datanya langsung tampil di layar kantor pusat saat itu juga.',
          en: 'Field staff get daily task lists on their phone, snap photos of completed work or deliveries, and headquarters sees the report right away.',
        },
        highlights: [
          {
            title: { id: 'Tetap Bisa Dipakai Walau Sinyal Sedang Susah', en: 'Works Even in Weak Signal Areas' },
            desc: {
              id: 'Petugas tetap bisa mengisi laporan dan memotret di gudang atau area terpencil; data otomatis terkirim saat sinyal kembali.',
              en: 'Staff can fill reports and take photos in basements or remote areas; data syncs automatically once signal returns.',
            },
          },
          {
            title: { id: 'Scan Barcode Barang & Bukti Foto Berlokasi', en: 'Barcode Scanning & Geo-Tagged Photo Proof' },
            desc: {
              id: 'Gunakan kamera HP untuk scan kode barang, mencatat jam kedatangan, dan mengambil foto bukti lokasi asli.',
              en: 'Use the phone camera to scan item barcodes, record arrival times, and capture location-verified photo proof.',
            },
          },
          {
            title: { id: 'Tanda Tangan Penerima Langsung di Layar HP', en: 'Customer Signature Right on Screen' },
            desc: {
              id: 'Pelanggan atau kepala gudang cukup tanda tangan di layar HP sebagai bukti serah terima resmi tanpa kertas.',
              en: 'Clients or warehouse leads sign directly on the phone screen for paperless proof of delivery or service.',
            },
          },
          {
            title: { id: 'Pantau Progres Harian dari Kantor Pusat', en: 'Monitor Daily Progress from Headquarters' },
            desc: {
              id: 'Supervisor di kantor bisa melihat tugas mana yang sudah selesai, sedang jalan, atau mengalami kendala.',
              en: 'Supervisors at the office see which tasks are completed, in transit, or delayed in real time.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi kerja khusus staf lapangan / kurir / teknisi', en: 'Dedicated mobile work app for field staff, couriers, or technicians' },
          { id: 'Dashboard supervisor kantor untuk bagi tugas & unduh laporan', en: 'Office supervisor dashboard for task assignment & reporting' },
          { id: 'Pelatihan pemakaian tim lapangan & admin', en: 'Hands-on training for field teams & office admins' },
        ],
      },
      {
        id: 'mobile-loyalty',
        code: 'MOB-03',
        name: {
          id: 'Aplikasi Member, Poin Hadiah & Voucher Pelanggan',
          en: 'Member Loyalty, Rewards & Voucher App',
        },
        tagline: {
          id: 'Buat pelanggan terus kembali belanja dengan kartu member digital, kumpul poin, dan promo ulang tahun otomatis.',
          en: 'Keep customers coming back with digital member cards, point rewards, and automated birthday promos.',
        },
        bestFor: {
          id: 'Jaringan restoran/kafe, klinik estetika, salon, gym, supermarket, dan brand dengan banyak cabang.',
          en: 'Restaurant/cafe chains, aesthetic clinics, salons, gyms, supermarkets, and multi-outlet retail brands.',
        },
        timeline: { id: '5 – 8 Minggu', en: '5 – 8 Weeks' },
        startingTier: { id: 'Pelanggan Lebih Setia', en: 'Higher Repeat Purchases' },
        image: unsplash('1556742049-0cfed4f6a45d', 1200),
        secondaryImage: unsplash('1517248135467-4c7edcad34c4', 800),
        outcomeSummary: {
          id: 'Gantikan kartu member fisik yang sering hilang dengan aplikasi di HP pelanggan. Kasir cukup scan QR member untuk menambah poin atau menukar voucher diskon.',
          en: 'Replace easily lost plastic cards with an app on your customer’s phone. Cashiers simply scan the member QR to add points or redeem vouchers.',
        },
        highlights: [
          {
            title: { id: 'Kartu Member Digital & Scan QR di Kasir', en: 'Digital Member Card & Cashier QR Scan' },
            desc: {
              id: 'Pelanggan cukup menunjukkan kode QR dari HP saat di kasir untuk mengumpulkan poin dari setiap transaksi.',
              en: 'Customers simply show their phone QR code at checkout to collect points from every purchase.',
            },
          },
          {
            title: { id: 'Level Member (Silver, Gold, VIP) & Katalog Hadiah', en: 'Member Tiers (Silver, Gold, VIP) & Reward Catalog' },
            desc: {
              id: 'Semakin sering belanja, level member otomatis naik dengan keuntungan khusus yang membuat mereka enggan pindah ke kompetitor.',
              en: 'The more they shop, the higher their tier climbs, unlocking perks that keep them loyal to your brand.',
            },
          },
          {
            title: { id: 'Kirim Promo Khusus & Hadiah Ulang Tahun', en: 'Targeted Promos & Birthday Vouchers' },
            desc: {
              id: 'Sistem otomatis mengirimkan voucher spesial di hari ulang tahun pelanggan atau saat ada menu/produk baru.',
              en: 'Automatically sends special vouchers on customer birthdays or whenever you launch a new product.',
            },
          },
          {
            title: { id: 'Kenali Kebiasaan Belanja Pelanggan Anda', en: 'Understand Customer Shopping Habits' },
            desc: {
              id: 'Lihat siapa pelanggan paling aktif, cabang mana yang paling ramai, dan promo apa yang paling banyak dipakai.',
              en: 'See who your top spenders are, which branches perform best, and which promos drive the most visits.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi member Android & iOS dengan identitas brand Anda', en: 'Branded Android & iOS member app' },
          { id: 'Akses kasir/outlet untuk scan QR poin & penukaran voucher', en: 'Cashier/outlet scanner interface for points & vouchers' },
          { id: 'Dashboard pusat pengatur promo, poin, dan data member', en: 'Central dashboard to manage promos, points, and member data' },
        ],
      },
      {
        id: 'mobile-companion',
        code: 'MOB-04',
        name: {
          id: 'Aplikasi Pantau Bisnis & Persetujuan untuk Pemilik',
          en: 'Owner Monitoring & Instant Approval Mobile App',
        },
        tagline: {
          id: 'Pantau omzet harian dan setujui pengajuan staf langsung dari HP saat Anda sedang bepergian.',
          en: 'Check daily revenue and approve staff requests right from your phone while you are on the move.',
        },
        bestFor: {
          id: 'Pemilik bisnis, direktur, dan manajer yang ingin memantau performa perusahaan tanpa harus membuka laptop.',
          en: 'Business owners, directors, and managers who want live company oversight without opening a laptop.',
        },
        timeline: { id: '5 – 7 Minggu', en: '5 – 7 Weeks' },
        startingTier: { id: 'Kendali di Genggaman', en: 'Executive Control on the Go' },
        image: unsplash('1551650975-87deedd944c3', 1200),
        secondaryImage: unsplash('1460925895917-afdab827c52f', 800),
        outcomeSummary: {
          id: 'Tidak ada lagi pekerjaan kantor yang tertunda karena menunggu tanda tangan Anda. Terima notifikasi pengajuan dana atau diskon khusus, periksa detailnya, dan klik setuju dalam hitungan detik.',
          en: 'No more office bottlenecks waiting for your signature. Receive budget or discount requests on your phone, review the details, and tap approve in seconds.',
        },
        highlights: [
          {
            title: { id: 'Ringkasan Omzet & Kas Harian Sekali Lihat', en: 'At-a-Glance Daily Revenue & Cash Summary' },
            desc: {
              id: 'Buka aplikasi untuk langsung melihat total penjualan hari ini, perbandingan dengan bulan lalu, dan performa tiap cabang.',
              en: 'Open the app to immediately see today’s total sales, month-over-month comparisons, and branch performance.',
            },
          },
          {
            title: { id: 'Setujui atau Tolak Pengajuan Sekali Sentuh', en: 'One-Tap Request Approvals' },
            desc: {
              id: 'Staf mengajukan PO, pengeluaran kas, atau diskon khusus dari kantor; Anda cukup menekan tombol Setuju atau Tolak dari HP.',
              en: 'Staff submit purchase orders, expenses, or special discounts from the office; you tap Approve or Reject on your phone.',
            },
          },
          {
            title: { id: 'Peringatan Otomatis Jika Ada Hal Penting', en: 'Instant Alerts for Important Events' },
            desc: {
              id: 'Dapatkan notifikasi langsung jika stok barang utama menipis, ada transaksi bernilai besar, atau tagihan jatuh tempo.',
              en: 'Get notified immediately when key inventory runs low, a high-value order lands, or an invoice comes due.',
            },
          },
          {
            title: { id: 'Keamanan Ekstra dengan Sidik Jari / Face ID', en: 'Protected by Fingerprint & Face ID' },
            desc: {
              id: 'Data rahasia perusahaan tetap aman karena aplikasi dikunci dengan pemindai wajah atau sidik jari di HP Anda.',
              en: 'Sensitive company numbers stay private with Face ID or fingerprint lock on your device.',
            },
          },
        ],
        deliverables: [
          { id: 'Aplikasi mobile eksekutif yang terhubung ke sistem kantor Anda', en: 'Executive mobile app connected to your office system' },
          { id: 'Fitur notifikasi persetujuan & grafik ringkasan bisnis', en: 'Instant approval notifications & executive summary charts' },
          { id: 'Pengaturan keamanan akun khusus jajaran manajemen', en: 'Secure account setup for directors and management' },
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
      id: 'Saat Anda butuh website resmi yang mudah dicari di Google, toko online, atau sistem kerja admin kantor.',
      en: 'When you need an official website found on Google, an online store, or an office admin system.',
    },
    mobile: {
      id: 'Saat Anda ingin pelanggan rutin bertransaksi lewat HP atau punya tim yang bekerja keliling di lapangan.',
      en: 'When you want repeat customer orders on mobile or have staff working out in the field.',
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
      id: 'Ideal untuk pengisian data, laporan tabel, dan pemantauan saat terhubung ke internet.',
      en: 'Ideal for data entry, spreadsheet-style reports, and monitoring while connected online.',
    },
    mobile: {
      id: 'Bisa scan barcode cepat, lacak titik GPS kurir, dan tetap menyimpan catatan walau sinyal sedang lemah.',
      en: 'Fast barcode scanning, live courier GPS tracking, and offline draft saving when signal drops.',
    },
  },
  {
    aspect: {
      id: 'Rata-Rata Waktu Pengerjaan',
      en: 'Average Delivery Time',
    },
    web: {
      id: '3 – 8 Minggu (Langsung tayang di domain perusahaan Anda).',
      en: '3 – 8 Weeks (Goes live immediately on your company domain).',
    },
    mobile: {
      id: '5 – 10 Minggu (Termasuk proses pendaftaran ke Google Play & App Store).',
      en: '5 – 10 Weeks (Includes official Google Play & App Store submission).',
    },
  },
];
