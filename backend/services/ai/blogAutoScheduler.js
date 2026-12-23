const { Op } = require("sequelize");
const { AiAgent, Blog } = require("../../models");
const nineRouterClient = require("./nineRouterClient");
const { assignAndRunTask } = require("./agentRuntime");

const BALMOND_AGENT_ID = "ai-content-seo";
const DEFAULT_RUN_HOUR = 9; // 09:00 AM local server time
const DEFAULT_RUN_MINUTE = 0;

const EDITORIAL_PILLARS = [
  {
    id: "trending-business-challenge",
    category: "Technology",
    label: "Tren Booming & Tantangan Digital Pengusaha",
    searchHint: "tren digitalisasi bisnis UMKM aplikasi website Indonesia terbaru",
    angle:
      "Cari isu/tren bisnis & digital yang sedang booming di internet hari ini melalui `web.search` (topic: 'news'). Bahas tantangan nyata yang harus dihadapi pengusaha/owner bisnis, lalu tunjukkan secara objektif bagaimana memiliki website profesional, aplikasi mobile, atau sistem terintegrasi membantu mereka tetap unggul — dengan soft-CTA natural menuju layanan Web & Mobile Development Grove.",
  },
  {
    id: "integrated-system-impact",
    category: "Technology",
    label: "Studi Kasus & Dampak Sistem Bisnis Terintegrasi",
    searchHint: "transformasi digital pengusaha sistem terintegrasi efisiensi operasional website aplikasi",
    angle:
      "Riset kisah/fakta pengusaha atau perusahaan yang merasakan kemudahan setelah beralih dari cara manual/terpisah ke sistem terintegrasi (website + aplikasi mobile + dashboard operasional). Soroti manfaat nyata (kecepatan layanan, pencatatan rapi, kepercayaan klien naik) sehingga pembaca tertarik menerapkan sistem serupa bersama Grove.",
  },
  {
    id: "seo-ai-search-education",
    category: "Marketing",
    label: "Edukasi SEO & AI Search untuk Pemilik Bisnis",
    searchHint: "apa itu SEO website bisnis Google AI Overview strategi organik",
    angle:
      "Tulis artikel edukatif yang mudah dicerna pengusaha tentang SEO / AI SEO (GEO), mengapa website yang cepat & terstruktur menjadi mesin pencari prospek 24 jam, kesalahan umum website bisnis, dan langkah praktis agar bisnis mudah ditemukan calon klien di Google maupun AI Search.",
  },
  {
    id: "digital-terms-for-founders",
    category: "Design",
    label: "Kamus Istilah Website & Aplikasi Wajib Tahu Pengusaha",
    searchHint: "istilah website UI UX conversion rate mobile app untuk pebisnis",
    angle:
      "Bedah istilah penting dunia digital/web/mobile (mis. UI/UX, Conversion Rate, Landing Page, Progressive Web App, API Integration, Mobile-First) dengan bahasa bisnis yang sederhana, contoh konkret dampaknya ke omzet/kepercayaan pelanggan, serta tips memilih partner web & mobile development yang tepat seperti Grove.",
  },
];

let dailyTimer = null;
let isRunningJob = false;

function getScheduleTime() {
  const rawHour = Number(process.env.BALMOND_AUTO_BLOG_HOUR ?? process.env.RAKA_AUTO_BLOG_HOUR);
  const rawMin = Number(process.env.BALMOND_AUTO_BLOG_MINUTE ?? process.env.RAKA_AUTO_BLOG_MINUTE);
  const hour = Number.isInteger(rawHour) && rawHour >= 0 && rawHour <= 23 ? rawHour : DEFAULT_RUN_HOUR;
  const minute = Number.isInteger(rawMin) && rawMin >= 0 && rawMin <= 59 ? rawMin : DEFAULT_RUN_MINUTE;
  return { hour, minute };
}

function getNextRunDate() {
  const { hour, minute } = getScheduleTime();
  const now = new Date();
  const next = new Date(now);
  next.setHours(hour, minute, 0, 0);
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1);
  }
  return next;
}

function formatHHMM({ hour, minute }) {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function isSchedulerEnabled() {
  const raw = String(
    process.env.BALMOND_AUTO_BLOG_ENABLED ?? process.env.RAKA_AUTO_BLOG_ENABLED ?? "true"
  )
    .trim()
    .toLowerCase();
  return !["false", "0", "off", "no"].includes(raw);
}

async function pickNextPillar() {
  const totalBalmondPosts = await Blog.count({
    where: {
      [Op.or]: [
        { authorName: { [Op.like]: "%Balmond%" } },
        { authorName: { [Op.like]: "%Raka%" } },
      ],
    },
  });
  return EDITORIAL_PILLARS[totalBalmondPosts % EDITORIAL_PILLARS.length];
}

function buildDailyResearchPrompt(pillar) {
  const todayStr = new Date().toISOString().slice(0, 10);
  return [
    `[Inisiatif Riset Harian Otomatis Balmond — ${todayStr}]`,
    `Pilar Konten Hari Ini: ${pillar.label} (Kategori target: ${pillar.category})`,
    "",
    `Arahan Utama: ${pillar.angle}`,
    "",
    "Langkah WAJIB secara berurutan:",
    "1. Panggil `blogs.list` untuk memastikan topik yang kamu pilih belum pernah ditulis sebelumnya.",
    `2. Panggil \`web.search\` (mis. query "${pillar.searchHint}" atau kata kunci relevan lain) untuk mendapatkan fakta/tren terbaru dan URL sumber yang BENAR-BENAR VALID. Jangan pernah mengarang URL!`,
    "3. Panggil `canva.create_design` (platform: 'blog_cover', theme: 'dark' atau 'light', layout: 'editorial') sesuai skill `brand-guidelines` untuk membuat `coverImage` editorial modern di Canva dan gunakan `exportedUrl`-nya.",
    "4. Susun artikel lengkap berkualitas tinggi berbahasa Indonesia (minimal 600-900 kata) dalam format `sections` terstruktur: `heading2`, `heading3`, `paragraph` (sertakan `**bold**` untuk poin kunci dan `[Nama Sumber](url_valid_dari_web_search)`), `list` (poin praktis bagi pengusaha), minimal 1 `quote` bermakna, serta `footnote` berisi daftar link referensi valid. Akhiri dengan soft-CTA halus mengajak pembaca berkonsultasi kebutuhan Web & Mobile Development di Grove.",
    `5. WAJIB simpan sebagai draft ke /admin/blog menggunakan \`blogs.create_draft\` dengan category "${pillar.category}", coverImage dari hasil generate gambar, readTime, dan seluruh sections. Jangan publish otomatis (status tetap 'draft' agar owner Grove yang review & publish).`,
  ].join("\n");
}

async function triggerBalmondDailyDraft({ force = false, assignedByUser = null } = {}) {
  const balmond = await AiAgent.findByPk(BALMOND_AGENT_ID);
  if (!balmond || !balmond.isActive) {
    return { triggered: false, reason: "Balmond tidak aktif atau belum terdaftar." };
  }

  if (!force && balmond.autonomyMode !== "scheduled") {
    return { triggered: false, reason: `Autonomy mode Balmond saat ini '${balmond.autonomyMode}' (bukan 'scheduled').` };
  }

  if (!force) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayBalmondBlog = await Blog.findOne({
      where: {
        [Op.or]: [
          { authorName: { [Op.like]: "%Balmond%" } },
          { authorName: { [Op.like]: "%Raka%" } },
        ],
        createdAt: { [Op.gte]: startOfToday },
      },
      order: [["createdAt", "DESC"]],
      attributes: ["id", "title", "createdAt"],
    });
    if (todayBalmondBlog) {
      return {
        triggered: false,
        reason: `Balmond sudah membuat draft artikel hari ini ("${todayBalmondBlog.title}").`,
      };
    }
  }

  const health = await nineRouterClient.checkHealth(3000);
  if (!health.online) {
    return { triggered: false, reason: "9Router sedang offline." };
  }

  const pillar = await pickNextPillar();
  const prompt = buildDailyResearchPrompt(pillar);
  const task = await assignAndRunTask({
    agentId: BALMOND_AGENT_ID,
    title: `Riset & Draft Artikel Harian: ${pillar.label}`,
    prompt,
    assignedByUser: assignedByUser || { id: null, name: `Auto Scheduler (${formatHHMM(getScheduleTime())})` },
    sourceMeta: { channel: "auto-blog-scheduler", pillarId: pillar.id },
  });

  console.log(`[BlogAutoScheduler] Triggered Balmond daily blog research (pillar: ${pillar.id}, task: ${task.id})`);
  return { triggered: true, pillar: pillar.id, taskId: task.id };
}

function scheduleNextDailyRun() {
  stopBlogAutoScheduler();
  if (!isSchedulerEnabled()) return;

  const nextRun = getNextRunDate();
  const delayMs = Math.max(nextRun.getTime() - Date.now(), 1000);
  const timeLabel = formatHHMM(getScheduleTime());

  console.log(
    `[BlogAutoScheduler] Active — Balmond dijadwalkan setiap hari pukul ${timeLabel} (berikutnya: ${nextRun.toLocaleString("id-ID")}).`
  );

  dailyTimer = setTimeout(async () => {
    if (!isRunningJob) {
      isRunningJob = true;
      try {
        const res = await triggerBalmondDailyDraft({ force: false });
        if (res.triggered) {
          console.log(`[BlogAutoScheduler] Balmond started autonomous ${timeLabel} article draft.`);
        } else {
          console.log(`[BlogAutoScheduler] Skipped ${timeLabel} run: ${res.reason}`);
        }
      } catch (err) {
        if (err?.status !== 409) {
          console.warn("[BlogAutoScheduler] Daily run error:", err.message);
        }
      } finally {
        isRunningJob = false;
      }
    }
    // Schedule tomorrow's 09:00 AM run
    scheduleNextDailyRun();
  }, delayMs);
}

function startBlogAutoScheduler() {
  if (!isSchedulerEnabled()) {
    console.log("[BlogAutoScheduler] Disabled via BALMOND_AUTO_BLOG_ENABLED=false.");
    return;
  }
  scheduleNextDailyRun();
}

function stopBlogAutoScheduler() {
  if (dailyTimer) {
    clearTimeout(dailyTimer);
    dailyTimer = null;
  }
}

module.exports = {
  EDITORIAL_PILLARS,
  getScheduleTime,
  getNextRunDate,
  triggerBalmondDailyDraft,
  triggerRakaDailyDraft: triggerBalmondDailyDraft,
  startBlogAutoScheduler,
  stopBlogAutoScheduler,
};
