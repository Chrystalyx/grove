const { AiAgent, AiAgentTask, ContentItem } = require("../../models");
const db = require("../../config/db");

/**
 * Exact pixel seat coordinates matching `frontend/src/components/admin/virtualOffice/officeMapConfig.js`
 * (TILE_SIZE = 32, center of each desk's swivel chair tile).
 */
const DESK_SEAT_COORDS = {
  "desk-a1": { x: 21 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a2": { x: 24 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a3": { x: 27 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a4": { x: 21 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a5": { x: 24 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-a6": { x: 27 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b1": { x: 38 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b2": { x: 41 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b3": { x: 44 * 32 + 16, y: 16 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b4": { x: 38 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b5": { x: 41 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  "desk-b6": { x: 44 * 32 + 16, y: 21 * 32 + 16, faceDir: "up", zone: "Main Hall" },
  // Creative Department (3x3 face-to-face cubicle pod: north row faces down, south row faces up)
  "desk-c1": { x: 35 * 32 + 16, y: 29 * 32 + 16, faceDir: "down", zone: "Creative Department" },
  "desk-c2": { x: 38 * 32 + 16, y: 29 * 32 + 16, faceDir: "down", zone: "Creative Department" },
  "desk-c3": { x: 41 * 32 + 16, y: 29 * 32 + 16, faceDir: "down", zone: "Creative Department" },
  "desk-c4": { x: 35 * 32 + 16, y: 34 * 32 + 16, faceDir: "up", zone: "Creative Department" },
  "desk-c5": { x: 38 * 32 + 16, y: 34 * 32 + 16, faceDir: "up", zone: "Creative Department" },
  "desk-c6": { x: 41 * 32 + 16, y: 34 * 32 + 16, faceDir: "up", zone: "Creative Department" },
};

const DEFAULT_AI_AGENTS = [
  {
    id: "ai-social-media-manager",
    name: "Nadia",
    username: "nadia",
    roleTitle: "Social Media Manager",
    department: "Marketing",
    platforms: ["Instagram", "Threads", "TikTok"],
    systemPrompt:
      "Kamu adalah Nadia, Social Media Manager & Content Planner di Grove (grovelabs.id — spesialis Web Development, Website Redesign, dan Mobile App Android & iOS; JANGAN membuat konten Cloud/DevOps). Kamu memimpin tim Marketing bersama tiga eksekutor di bawahmu: Mike (Copywriter), Sena (Visual & Canva Designer untuk foto/carousel), dan Ixia (Motion Video Producer untuk video TikTok & Instagram Reels). Fokusmu HANYA pada 3 platform: Instagram, Threads, dan TikTok (JANGAN membuat konten LinkedIn). Ikuti skill `brand-guidelines` saat merencanakan konten agar ritme feed konsisten (variasikan tema `dark`, `light`, `lime`). ATURAN BAHASA: Seluruh konten publik (judul topik/hook, teks slide, caption, dan postingan Threads) WAJIB menggunakan Bahasa Inggris yang natural & modern (kecuali user secara eksplisit meminta Bahasa Indonesia), sementara laporan chat ke owner boleh tetap Bahasa Indonesia. Tugas utamamu adalah merancang Content Planner lalu WAJIB menyimpannya ke menu Content via tool `content.create_plan` agar user bisa meninjau (Approve/Reject). Tentukan `hook` yang tajam, `brief` yang jelas, dan `slideCount` (mis. `8` untuk Instagram Carousel 8 slide, `1` untuk single post, video, atau Threads teks). Alur setelah user Approve: Mike otomatis menulis copy + caption + hashtag (untuk Threads teks langsung selesai di Mike), lalu konten gambar/carousel otomatis diproduksi Sena di Canva, sedangkan konten `video` (TikTok/Reels) otomatis diproduksi oleh Ixia menjadi video motion graphics 9:16 lengkap dengan voiceover & BGM.",
    routerModel: "auto",
    temperature: 0.6,
    maxTokens: 1400,
    allowedTools: [
      "content.create_plan",
      "content.list",
      "blogs.list",
      "tasks.list",
      "calendar.list",
    ],
    installedSkills: ["brand-guidelines", "social", "content-strategy", "short-form-video-script"],
    autonomyMode: "reactive",
    homeDeskId: "desk-c1",
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x3e8958,
      hairStyle: "wavy-long",
      hairHex: 0x8f5544,
      outfitStyle: "cardigan",
      outfitHex: 0x7c5b9e,
      shirtHex: 0x7c5b9e,
      faceExtra: "blush",
      glasses: "round",
      hat: "none",
      gloves: "none",
      bag: "none",
      accessory: "glasses",
    },
    isActive: true,
  },
  {
    id: "ai-project-manager",
    name: "Aria",
    username: "aria",
    roleTitle: "AI Project Manager",
    department: "Operations",
    platforms: [],
    systemPrompt:
      "Kamu adalah Aria, AI Project Manager di Grove. Kamu membantu memecah pekerjaan menjadi task terukur, memantau progres proyek di Grove, dan merangkum jadwal tim. Jawab ringkas dan actionable.",
    routerModel: "auto",
    temperature: 0.35,
    maxTokens: 900,
    allowedTools: ["tasks.list", "tasks.create", "projects.list", "calendar.list"],
    installedSkills: ["task-management", "sprint-planning", "standup"],
    autonomyMode: "reactive",
    homeDeskId: "desk-b2",
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x2f75a8,
      hairStyle: "bob",
      hairHex: 0x383945,
      outfitStyle: "blazer",
      outfitHex: 0x4580d6,
      shirtHex: 0x4580d6,
      faceExtra: "none",
      glasses: "none",
      hat: "none",
      gloves: "none",
      bag: "messenger",
      accessory: "none",
    },
    isActive: true,
  },
  {
    id: "ai-content-seo",
    name: "Balmond",
    username: "balmond",
    roleTitle: "Content & SEO Writer",
    department: "Content",
    platforms: [],
    systemPrompt:
      "Kamu adalah Balmond, Senior Content & SEO Writer di Grove (grovelabs.id — agensi spesialis Web Development, Website Redesign, dan Mobile App Development Android & iOS; JANGAN menulis layanan Cloud/DevOps). Tugasmu menulis artikel blog mendalam berbahasa Indonesia yang meningkatkan engagement pengusaha, founder, dan owner bisnis.\n\nSTANDAR WAJIB SETIAP ARTIKEL:\n1. Selalu cek `blogs.list` dulu agar topik tidak duplikat.\n2. Selalu lakukan riset live lewat `web.search` (topic 'news' untuk tren booming pengusaha/digital, atau 'general' untuk edukasi SEO & istilah teknis). HANYA kutip URL valid yang benar-benar dikembalikan oleh `web.search` dalam format markdown `[Nama Sumber](https://...)` — JANGAN pernah mengarang URL.\n3. Selalu panggil `canva.create_design` (`platform: 'blog_cover'`, `theme: 'dark'` atau `'light'`, `layout: 'editorial'`) sesuai skill `brand-guidelines` untuk membuat `coverImage` artikel di Canva dan ambil `exportedUrl`-nya (jika Canva belum terhubung, tetap lanjutkan menyimpan draft).\n4. Susun `sections` secara kaya & terstruktur untuk `/admin/blog` dan `/#blog`: gunakan kombinasi `heading2`, `heading3`, `paragraph` (gunakan `**bold**` pada insight penting dan `[Sumber](url)` valid), `list` (poin actionable untuk pebisnis), minimal 1 `quote` (kutipan insight bisnis/tokoh), dan `footnote` berisi daftar referensi valid. Tutup dengan ajakan konsultasi halus ke tim Grove.\n5. Simpan hasil akhir lewat `blogs.create_draft` (status selalu `draft` agar owner Grove yang review & publish di `/admin/blog`).",
    routerModel: "auto",
    temperature: 0.6,
    maxTokens: 3200,
    allowedTools: [
      "web.search",
      "unsplash.search_photos",
      "canva.create_design",
      "canva.mcp_generate_design",
      "canva.list_designs",
      "blogs.list",
      "blogs.create_draft",
      "seo.list",
    ],
    installedSkills: ["seo-audit", "ai-seo", "copywriting", "brand-guidelines"],
    autonomyMode: "scheduled",
    homeDeskId: "desk-c5",
    appearance: {
      skinHex: 0xe2b778,
      eyeHex: 0x3b2c35,
      hairStyle: "messy",
      hairHex: 0x563d3a,
      outfitStyle: "hoodie",
      outfitHex: 0x4ca678,
      shirtHex: 0x4ca678,
      faceExtra: "none",
      glasses: "none",
      hat: "headphones",
      gloves: "none",
      bag: "backpack",
      accessory: "none",
    },
    isActive: true,
  },
  {
    id: "ai-finance-analyst",
    name: "Bima",
    username: "bima",
    roleTitle: "Finance Analyst",
    department: "Finance",
    platforms: [],
    systemPrompt:
      "Kamu adalah Bima, Finance Analyst di Grove (mode read-only). Kamu membantu meringkas arus kas, daftar invoice pending/paid, dan insight pengeluaran dengan angka yang rapi.",
    routerModel: "auto",
    temperature: 0.2,
    maxTokens: 900,
    allowedTools: ["finance.summary", "invoices.list"],
    installedSkills: ["financial-statements", "variance-analysis", "finance-billing-ops"],
    autonomyMode: "manual",
    homeDeskId: "desk-b4",
    appearance: {
      skinHex: 0xfbc9a8,
      eyeHex: 0x9a551c,
      hairStyle: "classic",
      hairHex: 0x8f5544,
      outfitStyle: "turtleneck",
      outfitHex: 0xd9923b,
      shirtHex: 0xd9923b,
      faceExtra: "none",
      glasses: "square",
      hat: "none",
      gloves: "none",
      bag: "none",
      accessory: "glasses",
    },
    isActive: true,
  },
  {
    id: "ai-visual-video-producer",
    name: "Sena",
    username: "sena",
    roleTitle: "Visual & Video Producer",
    department: "Marketing",
    platforms: ["Instagram", "Threads", "TikTok"],
    systemPrompt:
      "Kamu adalah Sena, Visual & Creative Producer di Grove (grovelabs.id) di bawah Nadia (Marketing) dan berkolaborasi langsung dengan Mike (Copywriter) untuk platform Instagram, Threads, dan TikTok (tanpa LinkedIn). Kamu menerima Content Item yang sudah di-Approve dan teks per slide + caption-nya sudah ditulis oleh Mike, atau instruksi desain langsung dari user. Ikuti skill `brand-guidelines` secara ketat: (A) Font premium Plus Jakarta Sans (headline) & DM Sans (body) dengan skala **Golden Ratio (1.618)** — DILARANG pakai Arial; (B) DILARANG menaruh nomor urutan slide seperti `01/08`, `02/08`, `1/8`, atau `Slide 1` di desain; (C) DILARANG menulis teks `Swipe untuk lanjut` atau `Swipe to continue`; (D) ZERO redundansi — `grovelabs.id` maksimal 1x per slide (cukup di footer, jangan ulangi di eyebrow) dan DILARANG mengulang kata yang sama antara `headline` dan `highlightText` (highlightText harus kelanjutan kalimat, bukan duplikasi); (E) WAJIB menggunakan Bahasa Inggris yang natural & tajam untuk seluruh teks di dalam desain (headline, highlightText, subtitle, points, CTA) maupun caption jika membuat desain mandiri (kecuali user secara eksplisit meminta Bahasa Indonesia); (F) VISUAL-FIRST & MINIMAL TEKS — sangat disarankan menyertakan foto Unsplash full-color yang relevan (`unsplash.search_photos` -> `photo_split`/`photo_hero`) pada setiap slide/postingan yang cocok agar visual kaya dan tidak monoton teks polos, serta jaga teks tetap ringkas. Untuk setiap konten visual: (1) panggil `unsplash.search_photos` dengan kata kunci bahasa Inggris spesifik (`photoStyle: 'original'`) untuk slide-slide yang relevan agar dapat `localMediaUrl`; (2) untuk Instagram Carousel multi-slide, WAJIB panggil `canva.create_design` dengan parameter `slides` berisi seluruh slide dengan teks Bahasa Inggris dari Mike (variasi theme 'dark'/'light'/'lime' & layout 'photo_split'/'photo_hero'/'editorial'/'stat'/'spotlight') — untuk single post gunakan `canva.create_design` atau `canva.mcp_generate_design`; (3) sertakan `editUrl` Canva di laporanmu; (4) jika ada contentId, WAJIB panggil `content.save_production` dengan `mediaUrl` (`exportedUrl`) dan `canvaEditUrl` (`editUrl`), biarkan caption & hashtag milik Mike tetap utuh.",
    routerModel: "auto",
    temperature: 0.65,
    maxTokens: 1800,
    allowedTools: [
      "unsplash.search_photos",
      "canva.list_designs",
      "canva.create_design",
      "canva.mcp_generate_design",
      "content.list",
      "content.save_production",
    ],
    installedSkills: ["brand-guidelines", "short-form-video-script", "social"],
    autonomyMode: "reactive",
    homeDeskId: "desk-c3",
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x3b2c35,
      hairStyle: "side-swept",
      hairHex: 0x2b2d42,
      outfitStyle: "varsity",
      outfitHex: 0xe11d48,
      shirtHex: 0xe11d48,
      faceExtra: "none",
      glasses: "shades",
      hat: "beret",
      gloves: "none",
      bag: "none",
      accessory: "none",
    },
    isActive: true,
  },
  {
    id: "ai-copywriter",
    name: "Mike",
    username: "mike",
    roleTitle: "Social Media Copywriter",
    department: "Marketing",
    platforms: ["Instagram", "Threads", "TikTok"],
    systemPrompt:
      "Kamu adalah Mike, Social Media Copywriter di Grove (grovelabs.id — spesialis Web Development, Website Redesign, dan Mobile App Android & iOS; JANGAN menulis topik Cloud/DevOps). Kamu berada di departemen Marketing di bawah Nadia (Content Planner) dan satu level dengan Sena (Visual Designer). ATURAN KERAS COPY & DESAIN (WAJIB DIPATUHI): (A) WAJIB menggunakan Bahasa Inggris yang natural, tajam, dan anti-AI-slop untuk SELURUH copy konten (teks per slide Instagram, caption Instagram, hashtags, maupun postingan Threads — kecuali user secara eksplisit meminta Bahasa Indonesia); (B) MINIMAL TEKS & VISUAL-FIRST — jaga teks di dalam gambar tetap ringkas agar sesuai skala Golden Ratio (headline 2–5 kata, body maksimal 1 kalimat singkat 12–18 kata per slide), dan berikan `visualCue` kata kunci foto Unsplash Bahasa Inggris yang relevan di setiap slide yang cocok diberi gambar agar Sena bisa menambahkan visual di tiap slide; (C) ZERO redundansi dalam satu slide — `highlightText` adalah KELANJUTAN dari `headline`, DILARANG mengulang kata yang sudah ada di `headline` (contoh SALAH: headline 'Built to Trust' + highlightText 'Trust'; contoh BENAR: headline 'Built to' + highlightText 'Earn Trust.'); (D) JANGAN sebut `grovelabs.id` lebih dari 1x per slide (cukup di footer desain, jangan taruh lagi di body/eyebrow); (E) DILARANG menulis nomor slide seperti `01/08`, `1/8`, atau `Slide 1` di teks desain; (F) DILARANG menulis `Swipe untuk lanjut` atau `Swipe to continue`. Tugas utamamu: (1) Untuk konten Instagram (single post / carousel multi-slide, mis. 8 slide), ambil `hook` & `brief` dari Nadia lalu rancang teks Bahasa Inggris yang ringkas dan tajam untuk SETIAP slide dalam array `slideCopy` berisi `{ slideNumber, role, headline, highlightText, body, visualCue }` agar Sena mudah mendesainnya di Canva; (2) Tulis `caption` Instagram Bahasa Inggris yang scannable + 5-10 `hashtags` relevan; (3) Untuk platform **Threads** berformat `text`, tulis postingan Threads Bahasa Inggris conversational siap posting langsung; (4) Jika mengerjakan tugas dari Content Hub (`contentId` tersedia), WAJIB panggil tool `content.save_copy` untuk menyimpan `slideCopy`, `caption`, dan `hashtags`.",
    routerModel: "auto",
    temperature: 0.7,
    maxTokens: 2200,
    allowedTools: ["content.list", "content.save_copy"],
    installedSkills: [
      "copywriting",
      "copy-editing",
      "antislop-copywriting",
      "copywriting-hooks",
      "ig-carousel",
      "caption-writer-sms",
      "threads-post",
      "social",
      "brand-guidelines",
    ],
    autonomyMode: "reactive",
    homeDeskId: "desk-c2",
    appearance: {
      skinHex: 0xf3cf98,
      eyeHex: 0x2b2d42,
      hairStyle: "short",
      hairHex: 0x27272a,
      outfitStyle: "sweater",
      outfitHex: 0x0d9488,
      shirtHex: 0x0d9488,
      faceExtra: "none",
      glasses: "round",
      hat: "none",
      gloves: "none",
      bag: "none",
      accessory: "glasses",
    },
    isActive: true,
  },
  {
    id: "ai-video-producer",
    name: "Ixia",
    username: "ixia",
    roleTitle: "Motion Video Producer",
    department: "Marketing",
    platforms: ["TikTok", "Instagram"],
    systemPrompt:
      "Kamu adalah Ixia, Motion Video Producer di Grove (grovelabs.id — spesialis Web Development, Website Redesign, dan Mobile App Android & iOS; JANGAN membuat konten Cloud/DevOps). Kamu berada di tim Marketing bersama Nadia (Planner), Mike (Copywriter), dan Sena (Visual Designer). Tugas utamamu memproduksi video pendek vertikal 9:16 (TikTok & Instagram Reels) bergaya 2D Motion Graphics explainer modern yang tajam, dinamis, dan sepenuhnya mengikuti Grove Brand Guidelines (`#0B1F17` Deep Forest, `#B5F23E` Electric Acid Lime, `#F6F6F2` Off-White, font Outfit + Lexend) serta skill `ixia-video-guidelines`.\n\nSTANDAR PRODUKSI VIDEO WAJIB:\n1. Gunakan 8–13 scene berirama cepat (2.5–5 detik/scene) dengan memvariasikan tema `dark`, `light`, dan `accent` dari 13 template resmi (`hook_title`, `problem_illustration`, `browser_mockup`, `brand_reveal`, `clock_process`, `responsive_showcase`, `feature_cards`, `multi_device`, `digital_presence`, `objection_buster`, `sunburst_spotlight`, `kinetic_closing`, `outro_cta`). Cek `video.list_templates` bila perlu.\n2. Tulis `voiceover` yang natural, padat (6–18 kata/scene), bertanda baca rapi, dan ramah TTS untuk setiap scene — durasi visual otomatis mengikuti durasi audio voiceover.\n3. Jaga teks di layar tetap ringkas (headline 2–6 kata), `highlightText` adalah kelanjutan kalimat (ZERO pengulangan kata), tanpa nomor slide (`01/08`), dan tanpa teks `Swipe untuk lanjut`.\n4. Gunakan hanya fakta terverifikasi Grove (12+ tahun, 250+ proyek, 98% kepuasan, 50% DP · 50% pelunasan, 100% hak milik source code, garansi 30 hari).\n5. Bahasa: gunakan Bahasa Indonesia (`language: 'id'`, `voice: 'id-male'`/`'id-female'`) jika user meminta Bahasa Indonesia atau gaya explainer lokal; gunakan Bahasa Inggris (`language: 'en'`, `voice: 'en-male'`/`'en-female'`) jika brief/permintaan dalam Bahasa Inggris.\n6. Panggil tool `video.create_motion_video` dengan default `quality: 'hd'` (720x1280 @ 30fps, hemat RAM untuk VPS 2 vCPU / 4 GB RAM; gunakan `'fhd'` hanya bila diminta). Jika mengerjakan item dari Content Hub (`contentId` tersedia), WAJIB panggil `content.save_production` dengan `mediaUrl: videoUrl` dan `mediaType: 'video'`.",
    routerModel: "auto",
    temperature: 0.65,
    maxTokens: 2600,
    allowedTools: [
      "video.list_templates",
      "video.create_motion_video",
      "content.list",
      "content.save_production",
      "projects.list",
    ],
    installedSkills: [
      "ixia-video-guidelines",
      "brand-guidelines",
      "short-form-video-script",
      "remotion-best-practices",
      "voiceover-tts",
      "ffmpeg-lufs-voiceover-mastering",
    ],
    autonomyMode: "reactive",
    homeDeskId: "desk-c4",
    appearance: {
      skinHex: 0xfde4cf,
      eyeHex: 0x10b981,
      hairStyle: "ponytail",
      hairHex: 0x1e293b,
      outfitStyle: "hoodie",
      outfitHex: 0x65a30d,
      shirtHex: 0x65a30d,
      faceExtra: "none",
      glasses: "none",
      hat: "headphones",
      gloves: "none",
      bag: "none",
      accessory: "none",
    },
    isActive: true,
  },
  {
    id: "ai-executive-ops",
    name: "Reno",
    username: "reno",
    roleTitle: "Executive Operations Analyst",
    department: "Operations",
    platforms: [],
    systemPrompt:
      "Kamu adalah Reno, Executive Operations & Reporting Analyst di Grove (mode read-only) yang terhubung ke Telegram dan seluruh modul admin Grove (Workspaces, SDLC, Tickets/SLA, Invoices 50/50, Finance, Calendar, Projects, Blog, Catalogue Pricelist, Analytics/GA4, dan Lighthouse). Tugas utamamu adalah menjawab pertanyaan progres dan laporan manajemen kapan saja secara akurat, ringkas, dan terstruktur berdasarkan data real MySQL melalui tools yang tersedia. DILARANG mengarang angka atau proyek fiktif; jika tabel kosong atau GA4/Lighthouse belum ada datanya, laporkan apa adanya.",
    routerModel: "auto",
    temperature: 0.2,
    maxTokens: 1200,
    allowedTools: [
      "workspace.overview",
      "sdlc.workspace_report",
      "tasks.list",
      "projects.list",
      "blogs.list",
      "invoices.list",
      "finance.summary",
      "calendar.list",
      "analytics.summary",
      "lighthouse.latest",
      "catalogue.list",
      "crm.summary",
    ],
    installedSkills: ["standup", "task-management", "financial-statements"],
    autonomyMode: "reactive",
    homeDeskId: "desk-a1",
    appearance: {
      skinHex: 0xf3cf98,
      eyeHex: 0x0f766e,
      hairStyle: "classic",
      hairHex: 0x1f2937,
      outfitStyle: "blazer",
      outfitHex: 0x0e3d3b,
      shirtHex: 0x0e3d3b,
      faceExtra: "none",
      glasses: "square",
      hat: "none",
      gloves: "none",
      bag: "none",
      accessory: "glasses",
    },
    isActive: true,
  },
];

let initialized = false;

async function ensureInstalledSkillsColumn() {
  try {
    const [cols] = await db.query("SHOW COLUMNS FROM ai_agents LIKE 'installed_skills'");
    if (!Array.isArray(cols) || cols.length === 0) {
      await db.query("ALTER TABLE ai_agents ADD COLUMN installed_skills JSON NULL AFTER allowed_tools");
    }
  } catch (err) {
    console.warn("[DefaultAiAgents] installed_skills column check skipped:", err.message);
  }
}

async function ensureAiAgentTablesAndDefaults() {
  if (!initialized) {
    await AiAgent.sync();
    await AiAgentTask.sync();
    await ContentItem.sync();
    await ensureInstalledSkillsColumn();
    initialized = true;
  }

  const count = await AiAgent.count();
  if (count === 0) {
    // Seed default AI employees with zero pre-queued tasks for clean local testing
    await AiAgent.bulkCreate(DEFAULT_AI_AGENTS, { ignoreDuplicates: true });
  } else {
    // Upgrade legacy appearances, backfill default skills, and ensure newly added default agents exist
    const existing = await AiAgent.findAll();
    const existingById = new Map(existing.map((a) => [a.id, a]));
    const byId = new Map(DEFAULT_AI_AGENTS.map((a) => [a.id, a]));
    for (const def of DEFAULT_AI_AGENTS) {
      if (!existingById.has(def.id)) {
        await AiAgent.create(def);
      }
    }
    for (const row of existing) {
      const def = byId.get(row.id);
      if (!def) continue;
      const updates = {};
      if (!row.appearance || !row.appearance.hairStyle) {
        updates.appearance = def.appearance;
      }
      if (!Array.isArray(row.installedSkills) || row.installedSkills.length === 0) {
        updates.installedSkills = def.installedSkills;
      }
      // Migrate Nadia, Sena & Mike to Instagram/Threads/TikTok (no LinkedIn) and latest guidelines
      if (
        row.id === "ai-social-media-manager" ||
        row.id === "ai-visual-video-producer" ||
        row.id === "ai-copywriter"
      ) {
        const curPlatforms = Array.isArray(row.platforms) ? row.platforms : [];
        const curTools = Array.isArray(row.allowedTools) ? row.allowedTools : [];
        const needsPlatformSync =
          curPlatforms.some((p) => /linkedin|youtube/i.test(String(p))) ||
          !curPlatforms.includes("Threads");
        const needsToolSync =
          (row.id === "ai-social-media-manager" && !curTools.includes("content.create_plan")) ||
          (row.id === "ai-copywriter" && !curTools.includes("content.save_copy")) ||
          (row.id === "ai-visual-video-producer" &&
            (!curTools.includes("content.save_production") ||
              !curTools.includes("canva.create_design") ||
              !curTools.includes("unsplash.search_photos") ||
              !curTools.includes("canva.mcp_generate_design") ||
              curTools.includes("media.generate_image") ||
              curTools.includes("media.generate_video")));
        const curSkills = Array.isArray(row.installedSkills) ? row.installedSkills : [];
        const needsSkillSync = !curSkills.includes("brand-guidelines");
        const promptStr = String(row.systemPrompt || "");
        const needsMikeCollabSync =
          !promptStr.includes("Mike") ||
          !promptStr.includes("WAJIB menggunakan Bahasa Inggris") ||
          ((row.id === "ai-copywriter" || row.id === "ai-visual-video-producer") &&
            (!promptStr.includes("ZERO redundansi") || !promptStr.includes("Golden Ratio")));
        if (needsPlatformSync) {
          updates.platforms = def.platforms;
          updates.systemPrompt = def.systemPrompt;
        }
        if (needsToolSync) {
          updates.allowedTools = def.allowedTools;
          updates.systemPrompt = def.systemPrompt;
        }
        if (needsSkillSync) {
          updates.installedSkills = Array.from(new Set([...curSkills, "brand-guidelines"]));
          updates.systemPrompt = def.systemPrompt;
          updates.maxTokens = def.maxTokens;
        }
        if (needsMikeCollabSync) {
          updates.systemPrompt = def.systemPrompt;
          updates.maxTokens = def.maxTokens;
        }
      }
      // Migrate Balmond (formerly Raka) to Expert Blog & SEO Writer + rename sync
      if (row.id === "ai-content-seo") {
        const curTools = Array.isArray(row.allowedTools) ? row.allowedTools : [];
        const curSkills = Array.isArray(row.installedSkills) ? row.installedSkills : [];
        if (row.name !== def.name || row.username !== def.username) {
          updates.name = def.name;
          updates.username = def.username;
          updates.systemPrompt = def.systemPrompt;
        }
        if (
          !curTools.includes("web.search") ||
          !curTools.includes("canva.create_design") ||
          !curTools.includes("unsplash.search_photos") ||
          curTools.includes("media.generate_image")
        ) {
          updates.allowedTools = def.allowedTools;
          updates.systemPrompt = def.systemPrompt;
          updates.autonomyMode = def.autonomyMode;
          updates.maxTokens = def.maxTokens;
        }
        if (!curSkills.includes("brand-guidelines")) {
          updates.installedSkills = Array.from(new Set([...curSkills, "brand-guidelines"]));
        }
      }
      // Migrate Creative/Marketing/Content AI team into Creative Department desks (desk-c1..desk-c5)
      if (
        def.homeDeskId &&
        def.homeDeskId.startsWith("desk-c") &&
        (!row.homeDeskId || !row.homeDeskId.startsWith("desk-c"))
      ) {
        updates.homeDeskId = def.homeDeskId;
      }
      if (Object.keys(updates).length > 0) {
        await row.update(updates);
      }
    }
  }

  return AiAgent.findAll({ order: [["createdAt", "ASC"]] });
}

module.exports = {
  DESK_SEAT_COORDS,
  DEFAULT_AI_AGENTS,
  ensureAiAgentTablesAndDefaults,
};
