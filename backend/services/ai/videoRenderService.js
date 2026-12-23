const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { spawn } = require("child_process");
const ttsService = require("./ttsService");
const audioMasterService = require("./audioMasterService");

const UPLOADS_MEDIA_DIR = path.resolve(__dirname, "../../uploads/ai-media/videos");
const VIDEO_STUDIO_DIR = path.resolve(__dirname, "../../video-studio");
const RENDER_SCRIPT = path.join(VIDEO_STUDIO_DIR, "render.mjs");

const VALID_SCENE_TYPES = new Set([
  "hook_title",
  "problem_illustration",
  "browser_mockup",
  "brand_reveal",
  "clock_process",
  "responsive_showcase",
  "feature_cards",
  "multi_device",
  "digital_presence",
  "objection_buster",
  "sunburst_spotlight",
  "kinetic_closing",
  "outro_cta",
]);

const DEFAULT_THEME_BY_TYPE = {
  hook_title: "dark",
  problem_illustration: "light",
  browser_mockup: "accent",
  brand_reveal: "dark",
  clock_process: "accent",
  responsive_showcase: "light",
  feature_cards: "dark",
  multi_device: "dark",
  digital_presence: "dark",
  objection_buster: "light",
  sunburst_spotlight: "accent",
  kinetic_closing: "dark",
  outro_cta: "light",
};

const SCENE_CATALOG = [
  {
    type: "hook_title",
    defaultTheme: "dark",
    purpose: "Opening scroll-stopper with Grove logo, concentric rings, kinetic headline & pill badge",
    fields: ["headline", "highlightText", "subheadline", "pillText", "voiceover"],
  },
  {
    type: "problem_illustration",
    defaultTheme: "light",
    purpose: "Light contrast scene with storefront SVG, worried business owner, spinning clock & floating pain words",
    fields: ["headline", "highlightText", "storefrontLabel", "floatingWords", "voiceover"],
  },
  {
    type: "browser_mockup",
    defaultTheme: "accent",
    purpose: "Animated browser UI building piece-by-piece with moving mouse cursor clicking CTA button",
    fields: ["headline", "highlightText", "pillText", "voiceover"],
  },
  {
    type: "brand_reveal",
    defaultTheme: "dark",
    purpose: "Centered pulsing Grove logo reveal with service headline and bottom pill",
    fields: ["headline", "highlightText", "pillText", "voiceover"],
  },
  {
    type: "clock_process",
    defaultTheme: "accent",
    purpose: "Animated spinning clock dial with center badge and 3-step progress pills",
    fields: ["headline", "highlightText", "subheadline", "badgeCenter", "steps", "footnote", "voiceover"],
  },
  {
    type: "responsive_showcase",
    defaultTheme: "light",
    purpose: "Light scene with desktop + mobile UI mockups sliding in together",
    fields: ["headline", "highlightText", "voiceover"],
  },
  {
    type: "feature_cards",
    defaultTheme: "dark",
    purpose: "3 stacked rounded feature cards sliding in sequentially with Acid Lime checkmarks",
    fields: ["headline", "highlightText", "cards", "voiceover"],
  },
  {
    type: "multi_device",
    defaultTheme: "dark",
    purpose: "Desktop, Tablet, and Mobile wireframes connected by dashed lines",
    fields: ["headline", "highlightText", "devices", "voiceover"],
  },
  {
    type: "digital_presence",
    defaultTheme: "dark",
    purpose: "Rotating wireframe globe with domain label + rising city skyline with pulsing nodes",
    fields: ["headline", "highlightText", "globeLabel", "voiceover"],
  },
  {
    type: "objection_buster",
    defaultTheme: "light",
    purpose: "3 procrastination/objection pills struck through dynamically -> bold punchline + CTA",
    fields: ["headline", "highlightText", "objections", "pillText", "voiceover"],
  },
  {
    type: "sunburst_spotlight",
    defaultTheme: "accent",
    purpose: "Radial sunburst spotlight with elevated Grove logo card and bold statement",
    fields: ["headline", "highlightText", "subheadline", "pillText", "voiceover"],
  },
  {
    type: "kinetic_closing",
    defaultTheme: "dark",
    purpose: "High-impact line-by-line kinetic text reveal ending with circular iris wipe into outro",
    fields: ["headline", "highlightText", "lines", "voiceover"],
  },
  {
    type: "outro_cta",
    defaultTheme: "light",
    purpose: "Clean Off-White outro with Grove logo, divider, tagline, CTA pill, and optional footnote",
    fields: ["headline", "highlightText", "pillText", "footnote", "voiceover"],
  },
];

// Strict Serial Render Queue (max 1 concurrent Remotion render for 2 vCPU / 4 GB RAM VPS safety)
let renderTail = Promise.resolve();
let activeRenderCount = 0;
let queuedRenderCount = 0;

function getRenderQueueStatus() {
  return {
    activeRenderCount,
    queuedRenderCount,
    maxConcurrentRenders: 1,
  };
}

function normalizeSceneInput(raw, idx) {
  const rawType = String(raw?.type || "hook_title").trim().toLowerCase();
  const type = VALID_SCENE_TYPES.has(rawType) ? rawType : "hook_title";
  const rawTheme = String(raw?.theme || "").trim().toLowerCase();
  const theme = ["dark", "light", "accent"].includes(rawTheme)
    ? rawTheme
    : DEFAULT_THEME_BY_TYPE[type] || "dark";

  return {
    id: String(raw?.id || `scene-${idx + 1}`),
    type,
    theme,
    headline: String(raw?.headline || raw?.title || "Grove Digital Studio").trim().slice(0, 110),
    highlightText: raw?.highlightText ? String(raw.highlightText).trim().slice(0, 80) : undefined,
    subheadline: raw?.subheadline ? String(raw.subheadline).trim().slice(0, 140) : undefined,
    pillText: raw?.pillText ? String(raw.pillText).trim().slice(0, 60) : undefined,
    topBadge: raw?.topBadge ? String(raw.topBadge).trim().slice(0, 40) : undefined,
    footnote: raw?.footnote ? String(raw.footnote).trim().slice(0, 140) : undefined,
    voiceover: raw?.voiceover ? String(raw.voiceover).trim().slice(0, 420) : "",
    badgeCenter: raw?.badgeCenter ? String(raw.badgeCenter).trim().slice(0, 28) : undefined,
    steps: Array.isArray(raw?.steps) ? raw.steps.map((s) => String(s).trim()).filter(Boolean).slice(0, 3) : undefined,
    cards: Array.isArray(raw?.cards)
      ? raw.cards
          .filter((c) => c && (c.title || c.subtitle))
          .slice(0, 3)
          .map((c) => ({
            title: String(c.title || "").trim().slice(0, 48),
            subtitle: String(c.subtitle || "").trim().slice(0, 90),
          }))
      : undefined,
    devices: Array.isArray(raw?.devices)
      ? raw.devices.map((d) => String(d).trim()).filter(Boolean).slice(0, 4)
      : undefined,
    globeLabel: raw?.globeLabel ? String(raw.globeLabel).trim().slice(0, 28) : undefined,
    objections: Array.isArray(raw?.objections)
      ? raw.objections.map((o) => String(o).trim()).filter(Boolean).slice(0, 3)
      : undefined,
    floatingWords: Array.isArray(raw?.floatingWords)
      ? raw.floatingWords.map((w) => String(w).trim()).filter(Boolean).slice(0, 3)
      : undefined,
    storefrontLabel: raw?.storefrontLabel ? String(raw.storefrontLabel).trim().slice(0, 28) : undefined,
    lines: Array.isArray(raw?.lines)
      ? raw.lines.map((l) => String(l).trim()).filter(Boolean).slice(0, 4)
      : undefined,
  };
}

function spawnRemotionWorker(jobJsonPath, outputMp4Path) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ["--max-old-space-size=1024", RENDER_SCRIPT, jobJsonPath, outputMp4Path],
      {
        cwd: VIDEO_STUDIO_DIR,
        env: {
          ...process.env,
          IXIA_RENDER_CONCURRENCY: process.env.IXIA_RENDER_CONCURRENCY || "1",
          IXIA_VIDEO_CRF: process.env.IXIA_VIDEO_CRF || "23",
        },
        stdio: ["ignore", "pipe", "pipe"],
      }
    );

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    const timeout = setTimeout(() => {
      try {
        child.kill("SIGKILL");
      } catch {
        // ignore
      }
      reject(new Error("Remotion render timed out after 8 minutes."));
    }, 8 * 60 * 1000);

    child.on("error", (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timeout);
      if (code !== 0) {
        return reject(
          new Error(
            `Remotion worker exited with code ${code}: ${(stderr || stdout).slice(-500)}`
          )
        );
      }
      const lines = stdout.trim().split(/\r?\n/);
      let meta = null;
      for (let i = lines.length - 1; i >= 0; i--) {
        try {
          const parsed = JSON.parse(lines[i]);
          if (parsed && parsed.ok) {
            meta = parsed;
            break;
          }
        } catch {
          // continue
        }
      }
      resolve(meta || { ok: true, outputPath: outputMp4Path });
    });
  });
}

async function executeRenderJob({
  title = "Grove Motion Explainer",
  topicBadge = "WEB & APP STUDIO",
  language = "id",
  voice = "id-male",
  bgmStyle = "corporate",
  quality = "hd", // "hd" (720x1280 VPS-safe default) | "fhd" (1080x1920)
  showSubtitles = false,
  scenes = [],
}) {
  if (!Array.isArray(scenes) || scenes.length === 0) {
    throw new Error("Parameter `scenes` wajib berisi minimal 1 scene.");
  }

  const fps = 30;
  const isFhd = String(quality || "hd").toLowerCase() === "fhd";
  const width = isFhd ? 1080 : 720;
  const height = isFhd ? 1920 : 1280;

  const jobId = `ixia-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const tempDir = path.join(os.tmpdir(), jobId);
  fs.mkdirSync(tempDir, { recursive: true });
  fs.mkdirSync(UPLOADS_MEDIA_DIR, { recursive: true });

  const normalizedScenes = scenes.slice(0, 15).map(normalizeSceneInput);

  try {
    // 1. Audio-First Sync: Synthesize Voiceover for each scene & measure exact duration
    const sceneAudioClips = [];
    const scheduledScenes = [];
    let cursorSec = 0;
    let cursorFrame = 0;

    for (let i = 0; i < normalizedScenes.length; i++) {
      const s = normalizedScenes[i];
      const voOutPath = path.join(tempDir, `vo-${i + 1}.mp3`);
      const voResult = await ttsService.synthesizeSceneVoiceover({
        text: s.voiceover,
        voiceKey: voice,
        language,
        outPath: voOutPath,
      });

      const paddingSec = i === normalizedScenes.length - 1 ? 1.35 : 0.55;
      const sceneDurSec = Math.max(2.0, (voResult.durationSec || 2.5) + paddingSec);
      const durationInFrames = Math.max(45, Math.ceil(sceneDurSec * fps));
      const exactDurSec = durationInFrames / fps;

      sceneAudioClips.push({
        filePath: voResult.filePath,
        startSec: cursorSec,
        durationSec: exactDurSec,
        provider: voResult.provider,
      });

      scheduledScenes.push({
        ...s,
        startFrame: cursorFrame,
        durationInFrames,
      });

      cursorSec += exactDurSec;
      cursorFrame += durationInFrames;
    }

    const totalDurationInFrames = Math.max(60, cursorFrame);
    const totalDurationSec = Number((totalDurationInFrames / fps).toFixed(2));

    // 2. Master Audio Track (VO -14 LUFS + Ducked BGM + Transition SFX)
    const masterAudioPath = path.join(tempDir, "master.mp3");
    const audioMaster = await audioMasterService.buildMasterAudioTrack({
      sceneAudioClips,
      totalDurationSec,
      bgmStyle,
      outPath: masterAudioPath,
    });

    // 3. Write Remotion job spec & render in isolated child process (frees 100% RAM on exit)
    const outFileName = `video-${jobId}.mp4`;
    const outputMp4Path = path.join(UPLOADS_MEDIA_DIR, outFileName);
    const jobJsonPath = path.join(tempDir, "job.json");

    const jobPayload = {
      localAudioPath: audioMaster.filePath,
      props: {
        title: String(title || "Grove Motion Explainer").slice(0, 120),
        brandName: "Grove",
        brandDomain: "grovelabs.id",
        topicBadge: String(topicBadge || "WEB & APP STUDIO").toUpperCase().slice(0, 36),
        fps,
        width,
        height,
        totalDurationInFrames,
        showSubtitles: Boolean(showSubtitles),
        scenes: scheduledScenes,
      },
    };
    fs.writeFileSync(jobJsonPath, JSON.stringify(jobPayload, null, 2), "utf8");

    const renderMeta = await spawnRemotionWorker(jobJsonPath, outputMp4Path);

    if (!fs.existsSync(outputMp4Path)) {
      throw new Error("Render selesai tetapi file MP4 output tidak ditemukan.");
    }

    const fileSizeBytes = fs.statSync(outputMp4Path).size;
    const fileSizeMb = Number((fileSizeBytes / (1024 * 1024)).toFixed(2));
    const videoUrl = `/uploads/ai-media/videos/${outFileName}`;

    return {
      ok: true,
      videoUrl,
      localPath: outputMp4Path,
      durationSec: totalDurationSec,
      durationInFrames: totalDurationInFrames,
      resolution: `${width}x${height}`,
      fps,
      sceneCount: scheduledScenes.length,
      voice: ttsService.resolveVoicePreset(voice, language).key,
      bgmStyle,
      fileSizeMb,
      renderElapsedSec: renderMeta.elapsedSec || null,
      peakNodeRssMb: renderMeta.peakNodeRssMb || null,
    };
  } finally {
    // Clean up temp VO clips & master audio immediately to keep VPS disk clean
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
  }
}

/**
 * Enqueue a video render on the strict serial queue (max 1 concurrent render).
 */
function renderMotionVideo(options) {
  queuedRenderCount++;
  const run = async () => {
    queuedRenderCount = Math.max(0, queuedRenderCount - 1);
    activeRenderCount++;
    try {
      return await executeRenderJob(options);
    } finally {
      activeRenderCount = Math.max(0, activeRenderCount - 1);
    }
  };

  const promise = renderTail.then(run, run);
  renderTail = promise.catch(() => {});
  return promise;
}

module.exports = {
  SCENE_CATALOG,
  VALID_SCENE_TYPES,
  normalizeSceneInput,
  getRenderQueueStatus,
  renderMotionVideo,
};
