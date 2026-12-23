const assert = require("assert");
const fs = require("fs");
const { execFileSync } = require("child_process");
const ffprobePath = require("ffprobe-static").path;

const { DEFAULT_AI_AGENTS } = require("../services/ai/defaultAiAgents");
const skillRegistry = require("../services/ai/skillRegistry");
const toolRegistry = require("../services/ai/toolRegistry");
const videoRenderService = require("../services/ai/videoRenderService");

async function run() {
  console.log("=== 1. Checking Ixia Agent Registration ===");
  const ixia = DEFAULT_AI_AGENTS.find((a) => a.id === "ai-video-producer");
  assert.ok(ixia, "Ixia agent (ai-video-producer) must exist in DEFAULT_AI_AGENTS");
  assert.strictEqual(ixia.name, "Ixia");
  assert.strictEqual(ixia.username, "ixia");
  assert.strictEqual(ixia.homeDeskId, "desk-c4");
  assert.ok(ixia.allowedTools.includes("video.create_motion_video"));
  assert.ok(ixia.allowedTools.includes("video.list_templates"));
  console.log("PASS: Ixia agent registered at desk-c4 (Creative Department) with video tools.");

  console.log("=== 2. Checking Installed Video Skills in SkillRegistry ===");
  skillRegistry.reloadSkillCatalog();
  const requiredSkills = [
    "ixia-video-guidelines",
    "remotion-best-practices",
    "voiceover-tts",
    "ffmpeg-lufs-voiceover-mastering",
    "brand-guidelines",
    "short-form-video-script",
  ];
  for (const sid of requiredSkills) {
    const detail = skillRegistry.getSkillDetail(sid);
    assert.ok(detail, `Skill "${sid}" must be discoverable in SkillRegistry`);
    assert.ok(detail.charCount > 100, `Skill "${sid}" must have non-empty SKILL.md content`);
  }
  console.log("PASS: All 6 Ixia skills loaded cleanly in SkillRegistry.");

  console.log("=== 3. Checking ToolRegistry OpenAI Tool Schemas ===");
  const openAiTools = toolRegistry.getOpenAiToolsForAgent(ixia.allowedTools);
  const fnNames = openAiTools.map((t) => t.function.name);
  assert.ok(fnNames.includes("video__list_templates"));
  assert.ok(fnNames.includes("video__create_motion_video"));
  const tplRes = await toolRegistry.executeTool("video.list_templates", {});
  assert.strictEqual(tplRes.templates.length, 13, "Must expose all 13 Grove motion scene templates");
  console.log("PASS: ToolRegistry exposes all 13 templates & video tools.");

  console.log("=== 4. Running End-to-End Sample Motion Video Render (Grove 9:16 Explainer) ===");
  const result = await videoRenderService.renderMotionVideo({
    title: "Grove — Jasa Pembuatan Website & Aplikasi Profesional",
    topicBadge: "WEB & APP STUDIO",
    language: "id",
    voice: "id-male",
    bgmStyle: "corporate",
    quality: "hd",
    showSubtitles: false,
    scenes: [
      {
        type: "hook_title",
        theme: "dark",
        headline: "WEBSITE BISNIS",
        highlightText: "SIAP NAIK KELAS?",
        pillText: "GROVE DIGITAL STUDIO",
        voiceover: "Ingin punya website profesional untuk bisnis Anda tanpa ribet?",
      },
      {
        type: "problem_illustration",
        theme: "light",
        headline: "Khawatir prosesnya",
        highlightText: "lama dan tidak jelas?",
        storefrontLabel: "BISNIS ANDA",
        floatingWords: ["lama...", "ribet...", "nanti..."],
        voiceover: "Sering khawatir proses pembuatannya memakan waktu lama dan hasilnya tidak sesuai harapan?",
      },
      {
        type: "browser_mockup",
        theme: "accent",
        headline: "Saatnya wujudkan",
        highlightText: "website bisnis Anda",
        pillText: "Tampil profesional di dunia digital",
        voiceover: "Sekarang saatnya mewujudkan website bisnis modern bersama Grove.",
      },
      {
        type: "clock_process",
        theme: "accent",
        subheadline: "Proses terukur & transparan",
        headline: "CUSTOM WEBSITE",
        highlightText: "3–4 MINGGU",
        badgeCenter: "50% DP",
        steps: ["Discovery", "Desain Figma", "Launch"],
        footnote: "*Termasuk prototipe Figma interaktif, live staging, dan garansi 30 hari.",
        voiceover: "Dengan alur kerja terukur, dari discovery, desain Figma, hingga launch dalam tiga sampai empat minggu.",
      },
      {
        type: "feature_cards",
        theme: "dark",
        headline: "Keunggulan kerja",
        highlightText: "bersama Grove",
        cards: [
          { title: "100% Hak Milik", subtitle: "Full source code, database & desain Figma" },
          { title: "250+ Proyek Selesai", subtitle: "Pengalaman 12+ tahun dengan 98% kepuasan klien" },
          { title: "Garansi 30 Hari", subtitle: "QA terstruktur & dukungan pasca peluncuran" },
        ],
        voiceover: "Anda mendapatkan seratus persen hak milik source code, pengalaman lebih dari dua ratus lima puluh proyek, dan garansi tiga puluh hari.",
      },
      {
        type: "digital_presence",
        theme: "dark",
        headline: "Bangun kehadiran",
        highlightText: "di dunia digital",
        globeLabel: "grovelabs.id",
        voiceover: "Bangun kehadiran digital bisnis Anda yang kuat dan dipercaya klien.",
      },
      {
        type: "objection_buster",
        theme: "light",
        objections: ["Nanti dulu...", "Besok saja...", "Bulan depan..."],
        headline: "Jangan Tunda",
        highlightText: "Lagi!",
        pillText: "Konsultasi Gratis di grovelabs.id",
        voiceover: "Jangan tunda lagi untuk memiliki website dan aplikasi profesional sendiri.",
      },
      {
        type: "outro_cta",
        theme: "light",
        headline: "WEB & MOBILE APP STUDIO",
        pillText: "grovelabs.id",
        footnote: "50% DP · 50% Pelunasan · 100% IP Ownership",
        voiceover: "Mulai proyek digital Anda sekarang bersama Grove di grovelabs dot i d.",
      },
    ],
  });

  console.log("Render Result:", JSON.stringify(result, null, 2));
  assert.strictEqual(result.ok, true, "Render must succeed");
  assert.ok(fs.existsSync(result.localPath), "Output MP4 file must exist");
  assert.ok(result.fileSizeMb > 0.2, "Output MP4 must be a real non-trivial video file");

  // Verify MP4 streams with ffprobe
  const probeRaw = execFileSync(ffprobePath, [
    "-v",
    "error",
    "-show_entries",
    "stream=codec_type,codec_name,width,height",
    "-show_entries",
    "format=duration",
    "-of",
    "json",
    result.localPath,
  ]).toString();
  const probe = JSON.parse(probeRaw);
  const videoStream = probe.streams.find((s) => s.codec_type === "video");
  const audioStream = probe.streams.find((s) => s.codec_type === "audio");

  assert.ok(videoStream, "MP4 must contain a video stream");
  assert.strictEqual(videoStream.codec_name, "h264");
  assert.strictEqual(videoStream.width, 720);
  assert.strictEqual(videoStream.height, 1280);
  assert.ok(audioStream, "MP4 must contain an audio stream (VO + BGM + SFX)");
  assert.strictEqual(audioStream.codec_name, "aac");

  console.log(
    `PASS: Verified MP4 (${videoStream.width}x${videoStream.height} ${videoStream.codec_name} + ${audioStream.codec_name}, duration=${Number(probe.format.duration).toFixed(1)}s, size=${result.fileSizeMb} MB, elapsed=${result.renderElapsedSec}s, nodeRSS=${result.peakNodeRssMb} MB)`
  );
  console.log("SAMPLE_VIDEO_PATH=" + result.localPath);
}

run().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
