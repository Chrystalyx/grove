const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const AI_MEDIA_DIR = path.resolve(__dirname, "../../uploads/ai-media");
const DEFAULT_IMAGE_MODEL = "fal-ai/flux/schnell";
const DEFAULT_VIDEO_MODEL = "fal-ai/kling-video/v1.6/standard/text-to-video";

const ASPECT_TO_IMAGE_SIZE = {
  "1:1": "square_hd",
  "4:5": "portrait_4_3",
  "9:16": "portrait_16_9",
  "16:9": "landscape_16_9",
};

function getFalConfig() {
  const apiKey = String(process.env.FAL_KEY || "").trim();
  const imageModel = String(process.env.FAL_IMAGE_MODEL || DEFAULT_IMAGE_MODEL).trim();
  const videoModel = String(process.env.FAL_VIDEO_MODEL || DEFAULT_VIDEO_MODEL).trim();
  return { apiKey, imageModel, videoModel };
}

function ensureMediaDir() {
  if (!fs.existsSync(AI_MEDIA_DIR)) {
    fs.mkdirSync(AI_MEDIA_DIR, { recursive: true });
  }
}

async function downloadToLocal(remoteUrl, prefix, fallbackExt) {
  ensureMediaDir();
  const res = await fetch(remoteUrl);
  if (!res.ok) {
    throw new Error(`Failed to download generated media (HTTP ${res.status})`);
  }
  const contentType = res.headers.get("content-type") || "";
  let ext = fallbackExt;
  if (contentType.includes("png")) ext = "png";
  else if (contentType.includes("webp")) ext = "webp";
  else if (contentType.includes("jpeg") || contentType.includes("jpg")) ext = "jpg";
  else if (contentType.includes("mp4")) ext = "mp4";

  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}.${ext}`;
  const fullPath = path.join(AI_MEDIA_DIR, filename);
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(fullPath, buffer);

  return {
    filename,
    localUrl: `/uploads/ai-media/${filename}`,
    sizeBytes: buffer.length,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Generate an image via fal.ai synchronous endpoint and save it to backend/uploads/ai-media.
 */
async function generateImage({ prompt, aspectRatio = "1:1", model } = {}) {
  const cleanPrompt = String(prompt || "").trim();
  if (!cleanPrompt) {
    return { ok: false, error: "Prompt gambar tidak boleh kosong." };
  }

  const { apiKey, imageModel } = getFalConfig();
  if (!apiKey) {
    return {
      ok: false,
      error:
        "FAL_KEY belum dikonfigurasi di backend/.env. Tambahkan FAL_KEY=<api_key_fal_ai> lalu restart backend untuk mengaktifkan generate gambar.",
    };
  }

  const targetModel = String(model || imageModel).replace(/^\/+/, "");
  const imageSize = ASPECT_TO_IMAGE_SIZE[aspectRatio] || "square_hd";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);

  try {
    const res = await fetch(`https://fal.run/${targetModel}`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: cleanPrompt,
        image_size: imageSize,
        num_images: 1,
        enable_safety_checker: true,
      }),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: data?.detail || data?.message || `fal.ai image error (HTTP ${res.status})`,
      };
    }

    const firstImage = Array.isArray(data?.images) ? data.images[0] : data?.image;
    const remoteUrl = firstImage?.url;
    if (!remoteUrl) {
      return { ok: false, error: "fal.ai tidak mengembalikan URL gambar." };
    }

    const saved = await downloadToLocal(remoteUrl, "img", "png");
    return {
      ok: true,
      mediaType: "image",
      localUrl: saved.localUrl,
      remoteUrl,
      width: firstImage?.width || null,
      height: firstImage?.height || null,
      aspectRatio,
      model: targetModel,
      prompt: cleanPrompt,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err?.name === "AbortError"
          ? "Generate gambar melebihi batas waktu (90 detik)."
          : err?.message || "Gagal memanggil fal.ai image API.",
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Generate a short video via fal.ai queue API, poll until ready, and save to backend/uploads/ai-media.
 */
async function generateVideo({ prompt, aspectRatio = "9:16", duration = "5", model } = {}) {
  const cleanPrompt = String(prompt || "").trim();
  if (!cleanPrompt) {
    return { ok: false, error: "Prompt video tidak boleh kosong." };
  }

  const { apiKey, videoModel } = getFalConfig();
  if (!apiKey) {
    return {
      ok: false,
      error:
        "FAL_KEY belum dikonfigurasi di backend/.env. Tambahkan FAL_KEY=<api_key_fal_ai> lalu restart backend untuk mengaktifkan generate video.",
    };
  }

  const targetModel = String(model || videoModel).replace(/^\/+/, "");
  const safeRatio = ["9:16", "16:9", "1:1"].includes(aspectRatio) ? aspectRatio : "9:16";
  const safeDuration = ["5", "10"].includes(String(duration)) ? String(duration) : "5";

  try {
    const submitRes = await fetch(`https://queue.fal.run/${targetModel}`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: cleanPrompt,
        aspect_ratio: safeRatio,
        duration: safeDuration,
      }),
    });

    const queued = await submitRes.json().catch(() => ({}));
    if (!submitRes.ok) {
      return {
        ok: false,
        error: queued?.detail || queued?.message || `fal.ai video queue error (HTTP ${submitRes.status})`,
      };
    }

    const statusUrl = queued?.status_url;
    const responseUrl = queued?.response_url;
    if (!statusUrl || !responseUrl) {
      const directUrl = queued?.video?.url;
      if (!directUrl) {
        return { ok: false, error: "fal.ai queue tidak mengembalikan status_url / response_url." };
      }
      const saved = await downloadToLocal(directUrl, "vid", "mp4");
      return {
        ok: true,
        mediaType: "video",
        localUrl: saved.localUrl,
        remoteUrl: directUrl,
        aspectRatio: safeRatio,
        duration: safeDuration,
        model: targetModel,
        prompt: cleanPrompt,
      };
    }

    const deadline = Date.now() + 180000; // 3 minutes max for video rendering
    while (Date.now() < deadline) {
      await sleep(3000);
      const statusRes = await fetch(statusUrl, {
        headers: { Authorization: `Key ${apiKey}` },
      });
      const statusData = await statusRes.json().catch(() => ({}));
      if (statusData?.status === "COMPLETED") {
        break;
      }
      if (statusData?.status === "FAILED" || statusData?.error) {
        return {
          ok: false,
          error: statusData?.error || "Proses render video di fal.ai gagal.",
        };
      }
      if (Date.now() + 3000 >= deadline) {
        return {
          ok: false,
          error: "Render video di fal.ai melebihi batas waktu tunggu (3 menit).",
        };
      }
    }

    const finalRes = await fetch(responseUrl, {
      headers: { Authorization: `Key ${apiKey}` },
    });
    const finalData = await finalRes.json().catch(() => ({}));
    const remoteUrl = finalData?.video?.url || finalData?.output?.video?.url;
    if (!remoteUrl) {
      return { ok: false, error: "fal.ai selesai tetapi tidak mengembalikan URL video." };
    }

    const saved = await downloadToLocal(remoteUrl, "vid", "mp4");
    return {
      ok: true,
      mediaType: "video",
      localUrl: saved.localUrl,
      remoteUrl,
      aspectRatio: safeRatio,
      duration: safeDuration,
      model: targetModel,
      prompt: cleanPrompt,
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || "Gagal memanggil fal.ai video API.",
    };
  }
}

module.exports = {
  AI_MEDIA_DIR,
  getFalConfig,
  generateImage,
  generateVideo,
};
