const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const UNSPLASH_API_BASE = "https://api.unsplash.com";
const AI_MEDIA_DIR = path.resolve(__dirname, "..", "..", "uploads", "ai-media", "unsplash");

function getUnsplashConfig() {
  const accessKey = String(process.env.UNSPLASH_ACCESS_KEY || "").trim();
  return {
    accessKey,
    configured: Boolean(accessKey),
  };
}

/**
 * Search open-source high-res photos on Unsplash matching a topic/theme.
 */
async function searchPhotos({ query, orientation = "portrait", perPage = 4 } = {}) {
  const cfg = getUnsplashConfig();
  if (!cfg.configured) {
    return {
      ok: false,
      configured: false,
      error:
        "UNSPLASH_ACCESS_KEY belum diisi di backend/.env. Ambil Access Key dari unsplash.com/oauth/applications lalu restart backend.",
      photos: [],
    };
  }

  const safeQuery = String(query || "").trim();
  if (!safeQuery) {
    return { ok: false, configured: true, error: "Query pencarian foto wajib diisi.", photos: [] };
  }

  const validOrientation = ["landscape", "portrait", "squarish"].includes(orientation)
    ? orientation
    : "portrait";

  const params = new URLSearchParams({
    query: safeQuery,
    orientation: validOrientation,
    per_page: String(Math.max(1, Math.min(8, Number(perPage) || 4))),
    content_filter: "high",
  });

  const res = await fetch(`${UNSPLASH_API_BASE}/search/photos?${params.toString()}`, {
    headers: {
      Authorization: `Client-ID ${cfg.accessKey}`,
      "Accept-Version": "v1",
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      configured: true,
      error: `Unsplash API error (${res.status}): ${data?.errors?.join(", ") || JSON.stringify(data)}`,
      photos: [],
    };
  }

  const results = Array.isArray(data?.results) ? data.results : [];
  return {
    ok: true,
    configured: true,
    count: results.length,
    photos: results.map((item) => ({
      id: item.id,
      alt: item.alt_description || item.description || safeQuery,
      width: item.width,
      height: item.height,
      color: item.color || null,
      regularUrl: item.urls?.regular || item.urls?.full,
      smallUrl: item.urls?.small || item.urls?.thumb,
      downloadLocation: item.links?.download_location || null,
      photographer: item.user?.name || "Unsplash Photographer",
      photographerUrl: item.user?.links?.html || "https://unsplash.com",
      unsplashUrl: item.links?.html || "https://unsplash.com",
    })),
  };
}

/**
 * Downloads an Unsplash photo (full original color) to backend/uploads/ai-media/
 * and triggers Unsplash's required download tracking endpoint.
 */
async function downloadPhotoToLocal(photo) {
  const cfg = getUnsplashConfig();
  const targetUrl = typeof photo === "string" ? photo : photo?.regularUrl || photo?.url;
  if (!targetUrl) {
    throw new Error("URL foto Unsplash tidak valid.");
  }

  // Trigger Unsplash API download tracking (required by Unsplash API guidelines)
  if (cfg.configured && typeof photo === "object" && photo?.downloadLocation) {
    fetch(photo.downloadLocation, {
      headers: {
        Authorization: `Client-ID ${cfg.accessKey}`,
        "Accept-Version": "v1",
      },
    }).catch(() => {});
  }

  const res = await fetch(targetUrl);
  if (!res.ok) {
    throw new Error(`Gagal mengunduh foto Unsplash (HTTP ${res.status})`);
  }

  fs.mkdirSync(AI_MEDIA_DIR, { recursive: true });
  const filename = `unsplash-${Date.now()}-${crypto.randomBytes(3).toString("hex")}.jpg`;
  const fullPath = path.join(AI_MEDIA_DIR, filename);
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(fullPath, buffer);

  return {
    url: `/uploads/ai-media/unsplash/${filename}`,
    fullPath,
    filename,
    bytes: buffer.length,
    photographer: typeof photo === "object" ? photo.photographer : "Unsplash",
    unsplashUrl: typeof photo === "object" ? photo.unsplashUrl : targetUrl,
  };
}

/**
 * Convenience helper for AI agents: search Unsplash and download the top matching photo locally.
 */
async function searchAndDownloadPhoto({ query, orientation = "portrait", pickIndex = 0 } = {}) {
  const search = await searchPhotos({ query, orientation, perPage: 4 });
  if (!search.ok || search.photos.length === 0) {
    return {
      ok: false,
      configured: search.configured,
      error: search.error || `Tidak ditemukan foto Unsplash untuk query "${query}".`,
    };
  }

  const idx = Math.max(0, Math.min(search.photos.length - 1, Number(pickIndex) || 0));
  const chosen = search.photos[idx];
  const downloaded = await downloadPhotoToLocal(chosen);

  return {
    ok: true,
    configured: true,
    localMediaUrl: downloaded.url,
    alt: chosen.alt,
    photographer: downloaded.photographer,
    unsplashUrl: downloaded.unsplashUrl,
    alternatives: search.photos.map((p, i) => ({
      index: i,
      alt: p.alt,
      photographer: p.photographer,
      previewUrl: p.smallUrl,
    })),
  };
}

module.exports = {
  getUnsplashConfig,
  searchPhotos,
  downloadPhotoToLocal,
  searchAndDownloadPhoto,
};
