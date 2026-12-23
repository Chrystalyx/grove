const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const PptxGenJS = require("pptxgenjs");

const PPTX_MIME =
  "application/vnd.openxmlformats-officedocument.presentationml.presentation";

const CANVA_AUTH_URL = "https://www.canva.com/api/oauth/authorize";
const CANVA_API_BASE = "https://api.canva.com/rest/v1";
const CANVA_TOKEN_URL = `${CANVA_API_BASE}/oauth/token`;
const TOKEN_STORE_PATH = path.join(__dirname, "..", "..", "config", ".canva-tokens.json");
const UPLOADS_ROOT = path.resolve(__dirname, "..", "..", "uploads");
const AI_MEDIA_DIR = path.join(UPLOADS_ROOT, "ai-media", "canva");
const GROVE_LOGO_PATH = path.resolve(__dirname, "..", "..", "..", "frontend", "public", "Logo_Grove.png");

const PLATFORM_DIMENSIONS = {
  instagram_feed: { width: 1080, height: 1350 },
  instagram_square: { width: 1080, height: 1080 },
  tiktok_story: { width: 1080, height: 1920 },
  blog_cover: { width: 1200, height: 675 },
};

const DEFAULT_SCOPES = [
  "profile:read",
  "design:content:read",
  "design:content:write",
  "asset:read",
  "asset:write",
];

// Ephemeral PKCE state store: state -> { codeVerifier, createdAt }
const pendingStates = new Map();
const STATE_TTL_MS = 10 * 60 * 1000;

function getConfig() {
  const clientId = String(process.env.CANVA_CLIENT_ID || "").trim();
  const clientSecret = String(process.env.CANVA_CLIENT_SECRET || "").trim();
  const redirectUri = String(
    process.env.CANVA_REDIRECT_URI || "http://127.0.0.1:5000/api/auth/canva/callback"
  ).trim();
  const customScopes = String(process.env.CANVA_SCOPES || "").trim();
  const scopes = customScopes
    ? customScopes.split(/[\s,]+/).filter(Boolean)
    : DEFAULT_SCOPES;

  return {
    clientId,
    clientSecret,
    redirectUri,
    scopes,
    configured: Boolean(clientId && clientSecret),
  };
}

function base64UrlEncode(buffer) {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function pruneExpiredStates() {
  const now = Date.now();
  for (const [key, val] of pendingStates.entries()) {
    if (now - val.createdAt > STATE_TTL_MS) {
      pendingStates.delete(key);
    }
  }
}

function readStoredTokens() {
  try {
    if (!fs.existsSync(TOKEN_STORE_PATH)) return null;
    const raw = fs.readFileSync(TOKEN_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function saveStoredTokens(tokenData) {
  const expiresInSec = Number(tokenData.expires_in || 3600);
  const record = {
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token || readStoredTokens()?.refreshToken || null,
    tokenType: tokenData.token_type || "Bearer",
    scope: tokenData.scope || "",
    expiresAt: Date.now() + expiresInSec * 1000,
    updatedAt: new Date().toISOString(),
  };
  fs.mkdirSync(path.dirname(TOKEN_STORE_PATH), { recursive: true });
  fs.writeFileSync(TOKEN_STORE_PATH, `${JSON.stringify(record, null, 2)}\n`, "utf8");
  return record;
}

function clearStoredTokens() {
  if (fs.existsSync(TOKEN_STORE_PATH)) {
    fs.unlinkSync(TOKEN_STORE_PATH);
  }
}

function buildBasicAuthHeader(clientId, clientSecret) {
  return `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;
}

/**
 * Generates Canva OAuth 2.0 + PKCE authorization URL.
 */
function generateAuthUrl(overrideScopes = null) {
  const cfg = getConfig();
  if (!cfg.configured) {
    const err = new Error("CANVA_CLIENT_ID dan CANVA_CLIENT_SECRET belum diisi di backend/.env");
    err.statusCode = 400;
    throw err;
  }

  pruneExpiredStates();
  const state = base64UrlEncode(crypto.randomBytes(24));
  const codeVerifier = base64UrlEncode(crypto.randomBytes(64));
  const codeChallenge = base64UrlEncode(
    crypto.createHash("sha256").update(codeVerifier).digest()
  );

  pendingStates.set(state, { codeVerifier, createdAt: Date.now() });

  const scopes =
    Array.isArray(overrideScopes) && overrideScopes.length > 0
      ? overrideScopes
      : cfg.scopes;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    scope: scopes.join(" "),
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  return {
    url: `${CANVA_AUTH_URL}?${params.toString()}`,
    state,
    redirectUri: cfg.redirectUri,
    scopes,
  };
}

/**
 * Exchanges authorization code + PKCE code_verifier for Canva access/refresh tokens.
 */
async function exchangeCodeForToken(code, state) {
  const cfg = getConfig();
  if (!cfg.configured) {
    throw new Error("CANVA_CLIENT_ID dan CANVA_CLIENT_SECRET belum diisi di backend/.env");
  }

  pruneExpiredStates();
  const pending = pendingStates.get(state);
  if (!pending) {
    const err = new Error("OAuth state tidak valid atau sudah kadaluarsa. Silakan ulangi dari /api/auth/canva/connect");
    err.statusCode = 400;
    throw err;
  }
  pendingStates.delete(state);

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: String(code),
    code_verifier: pending.codeVerifier,
    redirect_uri: cfg.redirectUri,
  });

  const res = await fetch(CANVA_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: buildBasicAuthHeader(cfg.clientId, cfg.clientSecret),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      `Canva token exchange gagal (${res.status}): ${data.error_description || data.error || JSON.stringify(data)}`
    );
    err.statusCode = res.status;
    throw err;
  }

  return saveStoredTokens(data);
}

/**
 * Refreshes an expired Canva access token using the stored refresh_token.
 */
async function refreshAccessToken() {
  const cfg = getConfig();
  const stored = readStoredTokens();
  if (!stored?.refreshToken) {
    const err = new Error("Canva refresh_token tidak tersedia. Silakan connect ulang lewat /api/auth/canva/connect");
    err.statusCode = 401;
    throw err;
  }

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: stored.refreshToken,
  });

  const res = await fetch(CANVA_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: buildBasicAuthHeader(cfg.clientId, cfg.clientSecret),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      `Canva refresh token gagal (${res.status}): ${data.error_description || data.error || JSON.stringify(data)}`
    );
    err.statusCode = res.status;
    throw err;
  }

  return saveStoredTokens(data);
}

/**
 * Returns a valid Canva access token (auto-refreshing if within 60s of expiry).
 */
async function getValidAccessToken() {
  let stored = readStoredTokens();
  if (!stored?.accessToken) {
    const err = new Error("Canva belum terhubung. Buka /api/auth/canva/connect di browser terlebih dahulu.");
    err.statusCode = 401;
    throw err;
  }

  if (stored.expiresAt && Date.now() >= stored.expiresAt - 60_000) {
    stored = await refreshAccessToken();
  }

  return stored.accessToken;
}

/**
 * Authenticated request helper for Canva Connect REST API v1.
 */
async function canvaRequest(endpoint, { method = "GET", body = null, headers = {} } = {}) {
  const token = await getValidAccessToken();
  const url = endpoint.startsWith("http") ? endpoint : `${CANVA_API_BASE}${endpoint}`;

  const reqHeaders = {
    Authorization: `Bearer ${token}`,
    ...headers,
  };
  if (body && !reqHeaders["Content-Type"]) {
    reqHeaders["Content-Type"] = "application/json";
  }

  const res = await fetch(url, {
    method,
    headers: reqHeaders,
    body: body ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      `Canva API error (${res.status} ${endpoint}): ${data.message || data.code || JSON.stringify(data)}`
    );
    err.statusCode = res.status;
    err.details = data;
    throw err;
  }

  return data;
}

async function getCurrentUser() {
  const me = await canvaRequest("/users/me");
  let profile = null;
  try {
    profile = await canvaRequest("/users/me/profile");
  } catch {
    // profile:read may not be granted or endpoint unavailable
  }
  return {
    teamUser: me?.team_user || me,
    profile: profile?.profile || profile,
  };
}

async function listDesigns({ query = "", limit = 10 } = {}) {
  const params = new URLSearchParams();
  if (query) params.set("query", query);
  const qs = params.toString();
  const data = await canvaRequest(`/designs${qs ? `?${qs}` : ""}`);
  const items = Array.isArray(data?.items) ? data.items.slice(0, limit) : [];
  return { items, continuation: data?.continuation || null };
}

async function listBrandTemplates({ query = "", limit = 10 } = {}) {
  const params = new URLSearchParams();
  if (query) params.set("query", query);
  const qs = params.toString();
  const data = await canvaRequest(`/brand-templates${qs ? `?${qs}` : ""}`);
  const items = Array.isArray(data?.items) ? data.items.slice(0, limit) : [];
  return { items, continuation: data?.continuation || null };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapTextLines(text = "", maxCharsPerLine = 20, maxLines = 4) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function renderStarburstSvg(cx, cy, outerR, color) {
  const rays = 8;
  const lines = [];
  for (let i = 0; i < rays; i++) {
    const angle = (i * Math.PI) / rays;
    const x1 = (cx - Math.cos(angle) * outerR).toFixed(1);
    const y1 = (cy - Math.sin(angle) * outerR).toFixed(1);
    const x2 = (cx + Math.cos(angle) * outerR).toFixed(1);
    const y2 = (cy + Math.sin(angle) * outerR).toFixed(1);
    lines.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${Math.max(8, Math.round(outerR * 0.22))}" stroke-linecap="butt" />`
    );
  }
  return `<g>${lines.join("")}</g>`;
}

/**
 * Generates a Canva-compliant editorial SVG visual matching Grove's brand inspo
 * (Dark Forest #0B1F17, Electric Acid Lime #B5F23E, Clean Off-White #F6F6F2).
 */
function buildGroveBrandedSvg({
  width = 1080,
  height = 1350,
  theme = "dark",
  layout = "editorial",
  eyebrow = "GROVE DIGITAL STUDIO",
  headline = "BUILD BRANDS.",
  highlightText = "DRIVE GROWTH.",
  subtitle = "",
  points = [],
  statValue = "",
  ctaText = "grovelabs.id",
} = {}) {
  const palettes = {
    dark: {
      bg: "#0B1F17",
      surface: "#122E23",
      text: "#F6F6F2",
      accent: "#B5F23E",
      muted: "#9DB5AA",
      ctaBg: "#B5F23E",
      ctaFg: "#0B1F17",
      divider: "#1E4234",
    },
    light: {
      bg: "#F6F6F2",
      surface: "#EAECE4",
      text: "#0B1F17",
      accent: "#7BC618",
      muted: "#4A6156",
      ctaBg: "#B5F23E",
      ctaFg: "#0B1F17",
      divider: "#D5DDD6",
    },
    lime: {
      bg: "#B5F23E",
      surface: "#0B1F17",
      text: "#0B1F17",
      accent: "#0B1F17",
      muted: "#1D3B2C",
      ctaBg: "#0B1F17",
      ctaFg: "#B5F23E",
      divider: "#8AC425",
    },
  };
  const pal = palettes[theme] || palettes.dark;
  const pad = Math.round(width * 0.08);
  const isWide = width > height;
  const fontStack = "Arial, Helvetica, sans-serif";

  // Top header bar (Grove mark + wordmark + right micro label)
  const headerSvg = `
    <g>
      <circle cx="${pad + 18}" cy="${pad + 14}" r="18" fill="${pal.ctaBg}" />
      <circle cx="${pad + 18}" cy="${pad + 14}" r="8" fill="${pal.bg}" />
      <text x="${pad + 50}" y="${pad + 24}" font-family="${fontStack}" font-size="30" font-weight="800" letter-spacing="3" fill="${pal.text}">GROVE</text>
      <text x="${width - pad}" y="${pad + 22}" text-anchor="end" font-family="${fontStack}" font-size="22" font-weight="600" fill="${pal.muted}">${escapeXml(eyebrow.slice(0, 32))}</text>
    </g>
  `;

  // Bottom bar (CTA pill / footer + arrow circle)
  const footerY = height - pad - 24;
  const footerSvg = `
    <g>
      <line x1="${pad}" y1="${footerY - 48}" x2="${width - pad}" y2="${footerY - 48}" stroke="${pal.divider}" stroke-width="2" />
      <text x="${pad}" y="${footerY + 8}" font-family="${fontStack}" font-size="26" font-weight="600" fill="${pal.muted}">${escapeXml(ctaText || "grovelabs.id")}</text>
      <circle cx="${width - pad - 32}" cy="${footerY}" r="32" fill="${pal.ctaBg}" />
      <path d="M ${width - pad - 44} ${footerY} L ${width - pad - 20} ${footerY} M ${width - pad - 30} ${footerY - 10} L ${width - pad - 20} ${footerY} L ${width - pad - 30} ${footerY + 10}" stroke="${pal.ctaFg}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  `;

  let bodySvg = "";

  if (layout === "stat") {
    const bigStat = escapeXml((statValue || "89%").slice(0, 12));
    const statSize = isWide ? 160 : 210;
    const statY = isWide ? Math.round(height * 0.44) : Math.round(height * 0.36);
    const hlLines = wrapTextLines(headline, isWide ? 28 : 20, 2);
    const subLines = wrapTextLines(subtitle || highlightText, isWide ? 44 : 32, 3);

    bodySvg = `
      ${renderStarburstSvg(width - pad - 70, pad + 180, 62, pal.accent)}
      <text x="${pad}" y="${statY}" font-family="${fontStack}" font-size="${statSize}" font-weight="900" fill="${theme === "lime" ? pal.text : pal.accent}">${bigStat}</text>
      ${hlLines
        .map(
          (line, idx) =>
            `<text x="${pad}" y="${statY + 86 + idx * 62}" font-family="${fontStack}" font-size="50" font-weight="800" fill="${pal.text}">${escapeXml(line)}</text>`
        )
        .join("")}
      ${subLines
        .map(
          (line, idx) =>
            `<text x="${pad}" y="${statY + 106 + hlLines.length * 62 + idx * 42}" font-family="${fontStack}" font-size="30" font-weight="400" fill="${pal.muted}">${escapeXml(line)}</text>`
        )
        .join("")}
    `;
  } else if (layout === "spotlight") {
    const cx = Math.round(width / 2);
    const cy = Math.round(height * 0.48);
    const circleR = Math.round(Math.min(width, height) * (isWide ? 0.34 : 0.37));
    const innerBg = theme === "dark" ? "#B5F23E" : "#0B1F17";
    const innerText = theme === "dark" ? "#0B1F17" : "#F6F6F2";
    const innerAccent = theme === "dark" ? "#0B1F17" : "#B5F23E";

    const hlLines = wrapTextLines(`${headline} ${highlightText}`.trim(), 16, 4);
    const startY = cy - ((hlLines.length - 1) * 64) / 2;

    bodySvg = `
      ${renderStarburstSvg(width - pad - 55, height - pad - 150, 52, pal.accent)}
      <circle cx="${cx}" cy="${cy}" r="${circleR}" fill="${innerBg}" />
      ${hlLines
        .map(
          (line, idx) =>
            `<text x="${cx}" y="${Math.round(startY + idx * 68)}" text-anchor="middle" font-family="${fontStack}" font-size="56" font-weight="900" fill="${idx === hlLines.length - 1 ? innerAccent : innerText}">${escapeXml(line)}</text>`
        )
        .join("")}
      ${
        subtitle
          ? `<text x="${cx}" y="${cy + circleR + 68}" text-anchor="middle" font-family="${fontStack}" font-size="28" font-weight="500" fill="${pal.muted}">${escapeXml(subtitle.slice(0, 56))}</text>`
          : ""
      }
    `;
  } else {
    // Default "editorial" (Nexora bold stacked typography + checklist points + starburst)
    const hlFontSize = isWide ? 68 : 88;
    const hlLineHeight = isWide ? 78 : 98;
    const hlMaxChars = isWide ? 24 : 15;
    const hlLines = wrapTextLines(headline.toUpperCase(), hlMaxChars, 3);
    const hiLines = wrapTextLines(highlightText.toUpperCase(), hlMaxChars, 2);

    let curY = isWide ? pad + 150 : pad + 210;
    const hlSvg = hlLines
      .map((line) => {
        const el = `<text x="${pad}" y="${curY}" font-family="${fontStack}" font-size="${hlFontSize}" font-weight="900" fill="${pal.text}">${escapeXml(line)}</text>`;
        curY += hlLineHeight;
        return el;
      })
      .join("");

    const hiColor = theme === "lime" ? pal.text : pal.accent;
    const hiSvg = hiLines
      .map((line) => {
        const el = `<text x="${pad}" y="${curY}" font-family="${fontStack}" font-size="${hlFontSize}" font-weight="900" fill="${hiColor}">${escapeXml(line)}</text>`;
        curY += hlLineHeight;
        return el;
      })
      .join("");

    curY += 16;
    const subLines = wrapTextLines(subtitle, isWide ? 52 : 36, 3);
    const subSvg = subLines
      .map((line) => {
        const el = `<text x="${pad}" y="${curY}" font-family="${fontStack}" font-size="30" font-weight="500" fill="${pal.muted}">${escapeXml(line)}</text>`;
        curY += 42;
        return el;
      })
      .join("");

    const cleanPoints = Array.isArray(points) ? points.filter(Boolean).slice(0, 5) : [];
    let pointsSvg = "";
    if (cleanPoints.length > 0) {
      curY += 24;
      const boxHeight = cleanPoints.length * 56 + 34;
      pointsSvg = `
        <rect x="${pad}" y="${curY - 14}" width="${width - pad * 2}" height="${boxHeight}" rx="24" fill="${pal.surface}" />
        ${cleanPoints
          .map((pt, idx) => {
            const py = curY + 34 + idx * 56;
            const ptColor = theme === "lime" ? "#F6F6F2" : pal.text;
            const numBg = theme === "lime" ? "#B5F23E" : pal.accent;
            const numFg = "#0B1F17";
            return `
              <circle cx="${pad + 42}" cy="${py - 10}" r="16" fill="${numBg}" />
              <text x="${pad + 42}" y="${py - 3}" text-anchor="middle" font-family="${fontStack}" font-size="20" font-weight="800" fill="${numFg}">${idx + 1}</text>
              <text x="${pad + 76}" y="${py}" font-family="${fontStack}" font-size="28" font-weight="600" fill="${ptColor}">${escapeXml(String(pt).slice(0, 44))}</text>
            `;
          })
          .join("")}
      `;
    }

    bodySvg = `
      ${renderStarburstSvg(width - pad - 60, height - pad - 155, 52, pal.accent)}
      ${hlSvg}
      ${hiSvg}
      ${subSvg}
      ${pointsSvg}
    `;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" fill="${pal.bg}" />
  ${headerSvg}
  ${bodySvg}
  ${footerSvg}
</svg>`;
}

/**
 * Mode A — Step 1a: Upload raw image/SVG buffer to Canva Assets and poll until ready.
 */
async function uploadAssetBuffer(fileBuffer, assetName = "Grove Visual") {
  const token = await getValidAccessToken();
  const safeName = String(assetName || "Grove Visual").slice(0, 50);

  const startRes = await fetch(`${CANVA_API_BASE}/asset-uploads`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/octet-stream",
      "Asset-Upload-Metadata": JSON.stringify({
        name_base64: Buffer.from(safeName, "utf8").toString("base64"),
      }),
    },
    body: fileBuffer,
  });

  const startData = await startRes.json().catch(() => ({}));
  if (!startRes.ok || !startData?.job?.id) {
    throw new Error(
      `Canva asset upload gagal (${startRes.status}): ${startData.message || JSON.stringify(startData)}`
    );
  }

  const jobId = startData.job.id;
  for (let attempt = 0; attempt < 20; attempt++) {
    const poll = await canvaRequest(`/asset-uploads/${encodeURIComponent(jobId)}`);
    const status = poll?.job?.status;
    if (status === "success" && poll?.job?.asset?.id) {
      return {
        assetId: poll.job.asset.id,
        name: poll.job.asset.name,
        thumbnailUrl: poll.job.asset.thumbnail?.url || null,
      };
    }
    if (status === "failed") {
      throw new Error(`Canva asset upload job gagal: ${poll?.job?.error?.message || "unknown error"}`);
    }
    await sleep(1200);
  }

  throw new Error("Canva asset upload timeout.");
}

function resolveLocalUploadPath(localMediaUrl) {
  const cleaned = String(localMediaUrl || "").trim().replace(/^\/+/, "");
  if (!cleaned.startsWith("uploads/")) {
    throw new Error("localMediaUrl harus berupa path lokal di bawah /uploads/ (contoh: /uploads/ai-media/...)");
  }
  const rel = cleaned.slice("uploads/".length);
  const fullPath = path.resolve(UPLOADS_ROOT, rel);
  if (!fullPath.startsWith(UPLOADS_ROOT + path.sep)) {
    throw new Error("Path file lokal tidak valid.");
  }
  if (!fs.existsSync(fullPath)) {
    throw new Error(`File gambar lokal tidak ditemukan: ${localMediaUrl}`);
  }
  return fullPath;
}

/**
 * Mode A — Step 1b: Upload a local image (/uploads/...) to Canva Assets and poll until ready.
 */
async function uploadAssetFromLocal(localMediaUrl, assetName = "Grove Visual") {
  const fullPath = resolveLocalUploadPath(localMediaUrl);
  const fileBuffer = fs.readFileSync(fullPath);
  return uploadAssetBuffer(fileBuffer, assetName || path.basename(fullPath));
}

/**
 * Mode A — Step 2: Create a Canva design (custom dimensions or platform preset), optionally with an uploaded assetId.
 */
async function createDesign({
  title = "Grove Design",
  assetId = null,
  platform = null,
  width = null,
  height = null,
} = {}) {
  const dims =
    width && height
      ? { width: Number(width), height: Number(height) }
      : PLATFORM_DIMENSIONS[platform] || PLATFORM_DIMENSIONS.instagram_feed;

  const payload = {
    design_type: {
      type: "custom",
      width: Math.max(40, Math.min(8000, dims.width)),
      height: Math.max(40, Math.min(8000, dims.height)),
    },
    title: String(title || "Grove Design").slice(0, 255),
  };

  if (assetId) {
    payload.asset_id = String(assetId);
  }

  const data = await canvaRequest("/designs", {
    method: "POST",
    body: payload,
  });

  const design = data?.design || data;
  return {
    designId: design?.id,
    title: design?.title || payload.title,
    editUrl: design?.urls?.edit_url || null,
    viewUrl: design?.urls?.view_url || null,
    thumbnailUrl: design?.thumbnail?.url || null,
    width: payload.design_type.width,
    height: payload.design_type.height,
  };
}

/**
 * Mode A — Step 3: Export a Canva design to PNG/JPG and download to backend/uploads/ai-media/.
 */
async function exportDesignToLocal(designId, { format = "png" } = {}) {
  const normalizedFormat = format === "jpg" ? "jpg" : "png";
  const exportPayload = {
    design_id: String(designId),
    format:
      normalizedFormat === "jpg"
        ? { type: "jpg", quality: 90 }
        : { type: "png" },
  };

  const startData = await canvaRequest("/exports", {
    method: "POST",
    body: exportPayload,
  });

  const exportId = startData?.job?.id;
  if (!exportId) {
    throw new Error("Canva export job ID tidak dikembalikan.");
  }

  let downloadUrl = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    const poll = await canvaRequest(`/exports/${encodeURIComponent(exportId)}`);
    const status = poll?.job?.status;
    if (status === "success" && Array.isArray(poll?.job?.urls) && poll.job.urls.length > 0) {
      downloadUrl = poll.job.urls[0];
      break;
    }
    if (status === "failed") {
      throw new Error(`Canva export gagal: ${poll?.job?.error?.message || "unknown error"}`);
    }
    await sleep(1500);
  }

  if (!downloadUrl) {
    throw new Error("Canva export timeout.");
  }

  const dlRes = await fetch(downloadUrl);
  if (!dlRes.ok) {
    throw new Error(`Gagal mengunduh file hasil export Canva (HTTP ${dlRes.status})`);
  }

  fs.mkdirSync(AI_MEDIA_DIR, { recursive: true });
  const filename = `canva-${Date.now()}-${crypto.randomBytes(3).toString("hex")}.${normalizedFormat}`;
  const fullPath = path.join(AI_MEDIA_DIR, filename);
  const buffer = Buffer.from(await dlRes.arrayBuffer());
  fs.writeFileSync(fullPath, buffer);

  return {
    url: `/uploads/ai-media/canva/${filename}`,
    filename,
    bytes: buffer.length,
  };
}

async function renderCustomAsteriskDataUri(colorHex = "#B5F23E", size = 320) {
  const half = size / 2;
  const r = size * 0.44;
  const strokeW = Math.round(size * 0.11);
  const rays = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 8;
    const x1 = (half - Math.cos(a) * r).toFixed(1);
    const y1 = (half - Math.sin(a) * r).toFixed(1);
    const x2 = (half + Math.cos(a) * r).toFixed(1);
    const y2 = (half + Math.sin(a) * r).toFixed(1);
    rays.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${colorHex}" stroke-width="${strokeW}" stroke-linecap="butt" />`
    );
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${rays.join("")}</svg>`;
  const pngBuf = await sharp(Buffer.from(svg)).png().toBuffer();
  return `image/png;base64,${pngBuf.toString("base64")}`;
}

async function preparePhotoDataUri(localMediaUrl, targetW, targetH, photoStyle = "original") {
  const fullPath = resolveLocalUploadPath(localMediaUrl);
  let pipeline = sharp(fullPath).resize(targetW, targetH, {
    fit: "cover",
    position: "attention",
  });

  if (photoStyle === "bw") {
    pipeline = pipeline.grayscale().linear(1.12, -8);
  } else if (photoStyle === "dark_overlay") {
    pipeline = pipeline.modulate({ brightness: 0.58, saturation: 0.92 });
  }
  // Default "original": keeps natural full-color photography untouched!

  const buf = await pipeline.jpeg({ quality: 90 }).toBuffer();
  return `image/jpeg;base64,${buf.toString("base64")}`;
}

/**
 * Builds a natively editable .pptx slide buffer matching Grove's 3-theme / 5-layout inspo
 * (supports real Unsplash full-color photos, real Logo_Grove.png, and custom sharp vector elements).
 * When imported via Canva Design Imports API (POST /v1/imports), every headline, photo,
 * graphic element, card, and CTA becomes a separate editable layer in Canva Free.
 */
function stripSlideMetaNoise(str) {
  return String(str || "")
    .replace(/\b0?\d{1,2}\s*\/\s*0?\d{1,2}\b/g, "")
    .replace(/^\s*slide\s*\d+\s*[:.\-·|]?\s*/i, "")
    .replace(/swipe\s+(?:untuk\s+lanjut|to\s+continue|for\s+more)/gi, "")
    .replace(/geser\s+untuk\s+lanjut/gi, "")
    .replace(/\bswipe\s*(?:→|->|ke\s+kiri|ke\s+kanan)?\b/gi, "")
    .replace(/^[\s·|:\-–—]+|[\s·|:\-–—]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function dedupeHeadlineAndHighlight(rawHeadline, rawHighlight) {
  let headline = stripSlideMetaNoise(rawHeadline);
  let highlightText = stripSlideMetaNoise(rawHighlight);
  if (!headline || !highlightText) return { headline, highlightText };

  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .replace(/\s+/g, " ")
      .trim();

  const hNorm = norm(headline);
  const hlNorm = norm(highlightText);
  if (!hlNorm) return { headline, highlightText: "" };
  if (hNorm === hlNorm) {
    return { headline, highlightText: "" };
  }

  // If headline ends with highlightText (e.g. "Tampil Lebih Dipercaya" + "Dipercaya"),
  // split cleanly so the word appears only once in lime accent.
  const escaped = highlightText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const endRe = new RegExp(`(?:\\s|^)${escaped}[.!?]*\\s*$`, "i");
  if (endRe.test(headline)) {
    const trimmedHeadline = headline.replace(endRe, "").replace(/[\s,:\-–—]+$/, "").trim();
    if (trimmedHeadline) {
      return { headline: trimmedHeadline, highlightText };
    }
    return { headline, highlightText: "" };
  }

  // If highlightText already appears anywhere inside headline, drop highlightText to prevent duplication.
  if (hNorm.includes(hlNorm)) {
    return { headline, highlightText: "" };
  }

  return { headline, highlightText };
}

function sanitizeSlideFields({ eyebrow, headline, highlightText, subtitle, ctaText }) {
  const { headline: cleanHeadline, highlightText: cleanHighlight } = dedupeHeadlineAndHighlight(
    headline,
    highlightText
  );
  const cleanSubtitle = stripSlideMetaNoise(subtitle);
  let cleanCta = stripSlideMetaNoise(ctaText);
  if (!cleanCta) cleanCta = "grovelabs.id";

  let cleanEyebrow = stripSlideMetaNoise(eyebrow);
  // Prevent duplicate grovelabs.id: keep domain in footer only, never in both header & footer
  if (/grovelabs\.id/i.test(cleanCta) && /grovelabs\.id/i.test(cleanEyebrow)) {
    cleanEyebrow = cleanEyebrow
      .replace(/grovelabs\.id/gi, "")
      .replace(/^[\s·|:\-–—]+|[\s·|:\-–—]+$/g, "")
      .trim();
  }

  return {
    eyebrow: cleanEyebrow,
    headline: cleanHeadline,
    highlightText: cleanHighlight,
    subtitle: cleanSubtitle,
    ctaText: cleanCta,
  };
}

async function buildGroveEditablePptxBuffer({
  width = 1080,
  height = 1350,
  theme = "dark",
  layout = "editorial",
  eyebrow = "",
  headline = "BUILD BRANDS.",
  highlightText = "DRIVE GROWTH.",
  subtitle = "",
  points = [],
  statValue = "",
  ctaText = "grovelabs.id",
  photoUrl = null,
  photoStyle = "original",
  slides = null,
} = {}) {
  const palettes = {
    dark: {
      bg: "0B1F17",
      surface: "122E23",
      text: "F6F6F2",
      accent: "B5F23E",
      muted: "A8C0B4",
      ctaBg: "B5F23E",
      ctaFg: "0B1F17",
      divider: "1E4234",
    },
    light: {
      bg: "F6F6F2",
      surface: "EAECE4",
      text: "0B1F17",
      accent: "7BC618",
      muted: "4A6156",
      ctaBg: "B5F23E",
      ctaFg: "0B1F17",
      divider: "D5DDD6",
    },
    lime: {
      bg: "B5F23E",
      surface: "0B1F17",
      text: "0B1F17",
      accent: "0B1F17",
      muted: "1D3B2C",
      ctaBg: "0B1F17",
      ctaFg: "B5F23E",
      divider: "8AC425",
    },
  };

  const pptx = new PptxGenJS();
  const W = Number((width / 96).toFixed(4));
  const H = Number((height / 96).toFixed(4));
  pptx.defineLayout({ name: "GROVE_CUSTOM", width: W, height: H });
  pptx.layout = "GROVE_CUSTOM";

  const pad = W * 0.075;
  const contentW = W - pad * 2;
  const isWide = width > height;
  const fontFace = "Plus Jakarta Sans";
  const bodyFontFace = "DM Sans";
  // Golden Ratio typography scale (phi = 1.618): micro -> body -> subDisplay -> display -> heroStat
  const PHI = 1.618;
  const baseFont = isWide ? 12 : 14;
  const typeScale = {
    micro: baseFont,
    body: Math.round(baseFont * PHI),
    subDisplay: Math.round(baseFont * Math.pow(PHI, 2)),
    display: Math.round(baseFont * Math.pow(PHI, 3)),
    heroStat: Math.round(baseFont * Math.pow(PHI, 4)),
  };

  const logoBuf = fs.existsSync(GROVE_LOGO_PATH)
    ? await sharp(GROVE_LOGO_PATH)
        .resize(96, 96, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer()
    : null;
  const logoDataUri = logoBuf ? `image/png;base64,${logoBuf.toString("base64")}` : null;

  const themeCycle = ["dark", "light", "dark", "lime", "light", "dark", "light", "dark"];
  const rawSlides =
    Array.isArray(slides) && slides.length > 0
      ? slides.slice(0, 12).map((s, idx) => {
          const sanitized = sanitizeSlideFields({
            eyebrow: s?.eyebrow || eyebrow || "",
            headline: s?.headline || "",
            highlightText: s?.highlightText || "",
            subtitle: s?.subtitle || s?.body || "",
            ctaText:
              s?.ctaText ||
              (idx === Math.min(slides.length, 12) - 1
                ? ctaText || "Let's grow together · grovelabs.id"
                : "grovelabs.id"),
          });
          return {
            theme: s?.theme || themeCycle[idx % themeCycle.length] || theme,
            layout:
              s?.layout ||
              (s?.photoUrl ? "photo_split" : s?.statValue ? "stat" : idx === slides.length - 1 ? "spotlight" : "editorial"),
            ...sanitized,
            points: Array.isArray(s?.points) ? s.points : [],
            statValue: s?.statValue || "",
            photoUrl: s?.photoUrl || (idx === 0 ? photoUrl : null),
            photoStyle: s?.photoStyle || photoStyle || "original",
          };
        })
      : [
          {
            theme,
            layout,
            ...sanitizeSlideFields({ eyebrow, headline, highlightText, subtitle, ctaText }),
            points,
            statValue,
            photoUrl,
            photoStyle,
          },
        ];

  for (const sDef of rawSlides) {
    const sTheme = sDef.theme || "dark";
    const pal = palettes[sTheme] || palettes.dark;
    const slide = pptx.addSlide();
    slide.background = { color: pal.bg };

    const asteriskData = await renderCustomAsteriskDataUri(
      `#${sTheme === "lime" ? "0B1F17" : pal.accent}`,
      320
    );

    // If photo_hero layout with photoUrl, lay down full-bleed background photo FIRST so text sits on top
    const resolvedLayout =
      sDef.photoUrl && !["photo_hero", "photo_split"].includes(sDef.layout)
        ? "photo_split"
        : sDef.layout || "editorial";

    if (resolvedLayout === "photo_hero" && sDef.photoUrl) {
      try {
        const heroPhotoData = await preparePhotoDataUri(
          sDef.photoUrl,
          width,
          height,
          sDef.photoStyle === "bw" ? "bw" : "dark_overlay"
        );
        slide.addImage({
          data: heroPhotoData,
          x: 0,
          y: 0,
          w: W,
          h: H,
        });
      } catch {
        // Fallback to solid background if photo read fails
      }
    }

    // Top Header: Real Logo_Grove.png + GROVE wordmark + right eyebrow
    const headerTextColor = resolvedLayout === "photo_hero" ? "F6F6F2" : pal.text;
    const headerMutedColor = resolvedLayout === "photo_hero" ? "D6E3DC" : pal.muted;
    if (logoDataUri) {
      slide.addImage({
        data: logoDataUri,
        x: pad,
        y: pad - 0.04,
        w: 0.44,
        h: 0.44,
      });
    } else {
      slide.addShape(pptx.ShapeType.ellipse, {
        x: pad,
        y: pad,
        w: 0.36,
        h: 0.36,
        fill: { color: pal.ctaBg },
        line: { color: pal.ctaBg, width: 0 },
      });
    }
    slide.addText("GROVE", {
      x: pad + 0.54,
      y: pad - 0.03,
      w: 2.8,
      h: 0.44,
      fontFace,
      fontSize: typeScale.body,
      bold: true,
      charSpacing: 3,
      color: headerTextColor,
      margin: 0,
    });
    if (sDef.eyebrow) {
      slide.addText(String(sDef.eyebrow).slice(0, 36), {
        x: W - pad - 3.6,
        y: pad + 0.02,
        w: 3.6,
        h: 0.38,
        fontFace: bodyFontFace,
        fontSize: typeScale.micro,
        bold: true,
        color: headerMutedColor,
        align: "right",
        margin: 0,
      });
    }

    // Footer Bar: divider + editable CTA text + circular arrow badge
    const footerY = H - pad - 0.56;
    const footerTextColor = resolvedLayout === "photo_hero" ? "E4EFE9" : pal.muted;
    slide.addShape(pptx.ShapeType.rect, {
      x: pad,
      y: footerY - 0.22,
      w: contentW,
      h: 0.015,
      fill: { color: resolvedLayout === "photo_hero" ? "496859" : pal.divider },
      line: { color: resolvedLayout === "photo_hero" ? "496859" : pal.divider, width: 0 },
    });
    slide.addText(String(sDef.ctaText || "grovelabs.id"), {
      x: pad,
      y: footerY + 0.06,
      w: contentW - 1.1,
      h: 0.44,
      fontFace: bodyFontFace,
      fontSize: typeScale.micro,
      bold: true,
      color: footerTextColor,
      margin: 0,
    });
    slide.addShape(pptx.ShapeType.ellipse, {
      x: W - pad - 0.6,
      y: footerY - 0.02,
      w: 0.6,
      h: 0.6,
      fill: { color: resolvedLayout === "photo_hero" ? "B5F23E" : pal.ctaBg },
      line: { color: resolvedLayout === "photo_hero" ? "B5F23E" : pal.ctaBg, width: 0 },
    });
    slide.addText("→", {
      x: W - pad - 0.6,
      y: footerY - 0.04,
      w: 0.6,
      h: 0.6,
      fontFace,
      fontSize: typeScale.body,
      bold: true,
      color: resolvedLayout === "photo_hero" ? "0B1F17" : pal.ctaFg,
      align: "center",
      valign: "middle",
      margin: 0,
    });

    // Body by Layout
    if (resolvedLayout === "photo_hero") {
      const topY = isWide ? H * 0.24 : H * 0.36;
      const hlFont = typeScale.display;
      const runs = [{ text: String(sDef.headline || "").toUpperCase(), options: { color: "F6F6F2", bold: true } }];
      if (sDef.highlightText) {
        runs.push({ text: `\n${String(sDef.highlightText).toUpperCase()}`, options: { color: "B5F23E", bold: true } });
      }
      slide.addText(runs, {
        x: pad,
        y: topY,
        w: contentW,
        h: isWide ? 2.1 : 3.0,
        fontFace,
        fontSize: hlFont,
        bold: true,
        lineSpacingMultiple: 1.04,
        margin: 0,
      });
      if (sDef.subtitle) {
        slide.addText(String(sDef.subtitle), {
          x: pad,
          y: topY + (isWide ? 2.2 : 3.15),
          w: contentW * 0.88,
          h: 1.4,
          fontFace: bodyFontFace,
          fontSize: typeScale.body,
          color: "E2ECE6",
          margin: 0,
        });
      }
      slide.addImage({
        data: asteriskData,
        x: W - pad - 1.05,
        y: footerY - 1.45,
        w: 0.95,
        h: 0.95,
      });
    } else if (resolvedLayout === "photo_split") {
      const photoY = pad + 0.72;
      const photoH = isWide ? H * 0.42 : H * 0.44;
      if (sDef.photoUrl) {
        try {
          const pxW = Math.round(contentW * 96);
          const pxH = Math.round(photoH * 96);
          const photoData = await preparePhotoDataUri(sDef.photoUrl, pxW, pxH, sDef.photoStyle || "original");
          slide.addImage({
            data: photoData,
            x: pad,
            y: photoY,
            w: contentW,
            h: photoH,
          });
        } catch {
          // ignore if photo read fails
        }
      }

      slide.addImage({
        data: asteriskData,
        x: W - pad - 1.1,
        y: photoY + photoH - 0.58,
        w: 1.15,
        h: 1.15,
      });

      const textY = photoY + photoH + 0.48;
      const runs = [{ text: String(sDef.headline || "").toUpperCase(), options: { color: pal.text, bold: true } }];
      if (sDef.highlightText) {
        runs.push({
          text: `\n${String(sDef.highlightText).toUpperCase()}`,
          options: { color: sTheme === "lime" ? pal.text : pal.accent, bold: true },
        });
      }
      slide.addText(runs, {
        x: pad,
        y: textY,
        w: contentW * 0.9,
        h: isWide ? 1.5 : 2.3,
        fontFace,
        fontSize: typeScale.subDisplay,
        bold: true,
        lineSpacingMultiple: 1.08,
        margin: 0,
      });

      if (sDef.subtitle) {
        slide.addText(String(sDef.subtitle), {
          x: pad,
          y: textY + (isWide ? 1.55 : 2.35),
          w: contentW * 0.88,
          h: 1.3,
          fontFace: bodyFontFace,
          fontSize: typeScale.body,
          color: pal.muted,
          margin: 0,
        });
      }
    } else if (resolvedLayout === "stat") {
      const bigStat = String(sDef.statValue || "89%").slice(0, 12);
      const statY = isWide ? H * 0.2 : H * 0.18;
      slide.addText(bigStat, {
        x: pad,
        y: statY,
        w: contentW,
        h: isWide ? 1.9 : 2.5,
        fontFace,
        fontSize: typeScale.heroStat,
        bold: true,
        color: sTheme === "lime" ? pal.text : pal.accent,
        margin: 0,
      });
      if (sDef.headline) {
        slide.addText(String(sDef.headline), {
          x: pad,
          y: statY + (isWide ? 1.95 : 2.55),
          w: contentW,
          h: 1.2,
          fontFace,
          fontSize: typeScale.subDisplay,
          bold: true,
          color: pal.text,
          margin: 0,
        });
      }
      if (sDef.subtitle || sDef.highlightText) {
        slide.addText(String(sDef.subtitle || sDef.highlightText), {
          x: pad,
          y: statY + (isWide ? 3.15 : 3.9),
          w: contentW,
          h: 1.6,
          fontFace: bodyFontFace,
          fontSize: typeScale.body,
          color: pal.muted,
          margin: 0,
        });
      }
      slide.addImage({
        data: asteriskData,
        x: W - pad - 1.15,
        y: footerY - 1.55,
        w: 1.05,
        h: 1.05,
      });
    } else if (resolvedLayout === "spotlight") {
      const circleSize = Math.min(W, H) * (isWide ? 0.62 : 0.68);
      const cx = (W - circleSize) / 2;
      const cy = (H - circleSize) / 2 - 0.15;
      const innerBg = sTheme === "dark" ? "B5F23E" : "0B1F17";
      const innerText = sTheme === "dark" ? "0B1F17" : "F6F6F2";
      const innerAccent = sTheme === "dark" ? "0B1F17" : "B5F23E";

      slide.addShape(pptx.ShapeType.ellipse, {
        x: cx,
        y: cy,
        w: circleSize,
        h: circleSize,
        fill: { color: innerBg },
        line: { color: innerBg, width: 0 },
      });

      const runs = [{ text: `${String(sDef.headline || "").trim()}\n`, options: { color: innerText, bold: true } }];
      if (sDef.highlightText) {
        runs.push({ text: String(sDef.highlightText).trim(), options: { color: innerAccent, bold: true } });
      }
      slide.addText(runs, {
        x: cx + circleSize * 0.12,
        y: cy + circleSize * 0.22,
        w: circleSize * 0.76,
        h: circleSize * 0.56,
        fontFace,
        fontSize: typeScale.subDisplay,
        align: "center",
        valign: "middle",
        margin: 0,
      });

      if (sDef.subtitle) {
        slide.addText(String(sDef.subtitle), {
          x: pad,
          y: cy + circleSize + 0.28,
          w: contentW,
          h: 1.0,
          fontFace: bodyFontFace,
          fontSize: typeScale.body,
          color: pal.muted,
          align: "center",
          margin: 0,
        });
      }

      slide.addImage({
        data: asteriskData,
        x: W - pad - 1.0,
        y: footerY - 1.4,
        w: 0.9,
        h: 0.9,
      });
    } else {
      const topY = isWide ? pad + 0.85 : pad + 1.15;
      const hlFont = typeScale.display;
      const headlineRuns = [
        {
          text: `${String(sDef.headline || "").toUpperCase()}`,
          options: { color: pal.text, bold: true },
        },
      ];
      if (sDef.highlightText) {
        headlineRuns.push({
          text: `\n${String(sDef.highlightText).toUpperCase()}`,
          options: { color: sTheme === "lime" ? pal.text : pal.accent, bold: true },
        });
      }

      const hlHeight = isWide ? 2.1 : 2.8;
      slide.addText(headlineRuns, {
        x: pad,
        y: topY,
        w: contentW,
        h: hlHeight,
        fontFace,
        fontSize: hlFont,
        bold: true,
        lineSpacingMultiple: 1.05,
        margin: 0,
      });

      let curY = topY + hlHeight + 0.25;
      if (sDef.subtitle) {
        slide.addText(String(sDef.subtitle), {
          x: pad,
          y: curY,
          w: contentW * 0.92,
          h: isWide ? 1.1 : 2.1,
          fontFace: bodyFontFace,
          fontSize: typeScale.body,
          color: pal.muted,
          lineSpacingMultiple: 1.3,
          margin: 0,
        });
        curY += isWide ? 1.2 : 2.2;
      }

      const cleanPoints = Array.isArray(sDef.points) ? sDef.points.filter(Boolean).slice(0, 5) : [];
      if (cleanPoints.length > 0) {
        const rowH = isWide ? 0.44 : 0.62;
        const boxH = cleanPoints.length * rowH + 0.42;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: pad,
          y: curY,
          w: contentW,
          h: boxH,
          rectRadius: 0.12,
          fill: { color: pal.surface },
          line: { color: pal.divider, width: 1 },
        });

        cleanPoints.forEach((pt, idx) => {
          const py = curY + 0.22 + idx * rowH;
          const numBg = sTheme === "lime" ? "B5F23E" : pal.accent;
          const ptColor = sTheme === "lime" ? "F6F6F2" : pal.text;

          slide.addShape(pptx.ShapeType.ellipse, {
            x: pad + 0.28,
            y: py + 0.05,
            w: 0.34,
            h: 0.34,
            fill: { color: numBg },
            line: { color: numBg, width: 0 },
          });
          slide.addText(String(idx + 1), {
            x: pad + 0.28,
            y: py + 0.04,
            w: 0.34,
            h: 0.34,
            fontFace,
            fontSize: 13,
            bold: true,
            color: "0B1F17",
            align: "center",
            valign: "middle",
            margin: 0,
          });
          slide.addText(String(pt), {
            x: pad + 0.76,
            y: py,
            w: contentW - 1.05,
            h: rowH - 0.06,
            fontFace,
            fontSize: isWide ? 16 : 20,
            bold: true,
            color: ptColor,
            valign: "middle",
            margin: 0,
          });
        });
      }

      slide.addImage({
        data: asteriskData,
        x: W - pad - 1.05,
        y: footerY - 1.45,
        w: 0.95,
        h: 0.95,
      });
    }
  }

  return await pptx.write({ outputType: "nodebuffer" });
}

/**
 * Imports a .pptx buffer into Canva via Design Imports API (POST /v1/imports)
 * so the resulting Canva design has 100% natively editable text layers & shapes.
 */
async function importPptxToCanva(pptxBuffer, title = "Grove Design") {
  const token = await getValidAccessToken();
  const safeTitle = String(title || "Grove Design").slice(0, 255);

  const startRes = await fetch(`${CANVA_API_BASE}/imports`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/octet-stream",
      "Import-Metadata": JSON.stringify({
        title_base64: Buffer.from(safeTitle, "utf8").toString("base64"),
        mime_type: PPTX_MIME,
      }),
    },
    body: pptxBuffer,
  });

  const startData = await startRes.json().catch(() => ({}));
  if (!startRes.ok || !startData?.job?.id) {
    throw new Error(
      `Canva design import gagal (${startRes.status}): ${startData.message || JSON.stringify(startData)}`
    );
  }

  const jobId = startData.job.id;
  for (let attempt = 0; attempt < 25; attempt++) {
    const poll = await canvaRequest(`/imports/${encodeURIComponent(jobId)}`);
    const status = poll?.job?.status;
    if (status === "success") {
      const design = poll?.job?.result?.designs?.[0];
      if (!design?.id) {
        throw new Error("Canva import selesai tetapi tidak mengembalikan data desain.");
      }
      return {
        designId: design.id,
        title: design.title || safeTitle,
        editUrl: design.urls?.edit_url || null,
        viewUrl: design.urls?.view_url || null,
        thumbnailUrl: design.thumbnail?.url || null,
      };
    }
    if (status === "failed") {
      throw new Error(`Canva import job gagal: ${poll?.job?.error?.message || JSON.stringify(poll?.job?.error)}`);
    }
    await sleep(1500);
  }

  throw new Error("Canva design import timeout.");
}

/**
 * Orchestrates Mode A end-to-end:
 * - Default (no localMediaUrl): Generates a natively EDITABLE .pptx slide matching Grove's guidelines
 *   and imports it via Canva Design Imports API (POST /v1/imports) so every text & shape is editable in Canva Free!
 * - If localMediaUrl is passed: Uploads the local image to Canva Assets and creates a sized design.
 * - Finally exports a PNG preview to backend/uploads/ai-media/.
 */
async function createDesignFromLocalImage({
  title = "Grove Social Visual",
  localMediaUrl = null,
  photoUrl = null,
  photoStyle = "original",
  platform = "instagram_feed",
  width = null,
  height = null,
  exportToLocal = true,
  theme = "dark",
  layout = "editorial",
  eyebrow = "",
  headline = "",
  highlightText = "",
  subtitle = "",
  points = [],
  statValue = "",
  ctaText = "grovelabs.id",
  slides = null,
} = {}) {
  const dims =
    width && height
      ? { width: Number(width), height: Number(height) }
      : PLATFORM_DIMENSIONS[platform] || PLATFORM_DIMENSIONS.instagram_feed;

  let design = null;
  let asset = null;
  let assetWarning = null;
  let editableInCanva = false;
  const hasMultiSlides = Array.isArray(slides) && slides.length > 0;
  const resolvedPhotoUrl = photoUrl || (headline || highlightText || statValue || hasMultiSlides ? localMediaUrl : null);

  if (localMediaUrl && !headline && !highlightText && !statValue && !hasMultiSlides) {
    asset = await uploadAssetFromLocal(localMediaUrl, title);
    design = await createDesign({
      title,
      assetId: asset?.assetId || null,
      platform,
      width: dims.width,
      height: dims.height,
    });
  } else if (hasMultiSlides || headline || highlightText || statValue) {
    // Primary path: Editable PPTX (single or multi-slide carousel + optional real Unsplash photo!) -> Canva Design Imports API
    try {
      const pptxBuffer = await buildGroveEditablePptxBuffer({
        width: dims.width,
        height: dims.height,
        theme,
        layout,
        eyebrow,
        headline: headline || title,
        highlightText,
        subtitle,
        points,
        statValue,
        ctaText,
        photoUrl: resolvedPhotoUrl,
        photoStyle,
        slides: hasMultiSlides ? slides : null,
      });
      design = await importPptxToCanva(pptxBuffer, title);
      design.width = dims.width;
      design.height = dims.height;
      editableInCanva = true;
    } catch (importErr) {
      assetWarning = `PPTX import fallback: ${importErr.message}`;
      // Fallback to sharp PNG asset upload if import fails
      const svgString = buildGroveBrandedSvg({
        width: dims.width,
        height: dims.height,
        theme,
        layout,
        eyebrow,
        headline: headline || title,
        highlightText,
        subtitle,
        points,
        statValue,
        ctaText,
      });
      const pngBuffer = await sharp(Buffer.from(svgString, "utf8"))
        .resize(dims.width, dims.height)
        .png({ compressionLevel: 8 })
        .toBuffer();
      asset = await uploadAssetBuffer(pngBuffer, `${title}.png`);
      design = await createDesign({
        title,
        assetId: asset?.assetId || null,
        platform,
        width: dims.width,
        height: dims.height,
      });
    }
  } else {
    design = await createDesign({
      title,
      assetId: null,
      platform,
      width: dims.width,
      height: dims.height,
    });
  }

  let exported = null;
  if (exportToLocal && design?.designId) {
    try {
      exported = await exportDesignToLocal(design.designId, { format: "png" });
    } catch (exportErr) {
      exported = { error: exportErr.message };
    }
  }

  return {
    designId: design?.designId,
    title: design?.title || title,
    editUrl: design?.editUrl || null,
    viewUrl: design?.viewUrl || null,
    width: design?.width || dims.width,
    height: design?.height || dims.height,
    theme,
    layout,
    slideCount: hasMultiSlides ? Math.min(slides.length, 12) : 1,
    editableInCanva,
    assetId: asset?.assetId || null,
    assetWarning,
    exportedUrl: exported?.url || null,
    exportWarning: exported?.error || null,
  };
}

function getStatus() {
  const cfg = getConfig();
  const stored = readStoredTokens();
  return {
    configured: cfg.configured,
    redirectUri: cfg.redirectUri,
    configuredScopes: cfg.scopes,
    connected: Boolean(stored?.accessToken),
    grantedScope: stored?.scope || null,
    expiresAt: stored?.expiresAt ? new Date(stored.expiresAt).toISOString() : null,
    updatedAt: stored?.updatedAt || null,
  };
}

module.exports = {
  PLATFORM_DIMENSIONS,
  getConfig,
  getStatus,
  generateAuthUrl,
  exchangeCodeForToken,
  refreshAccessToken,
  getValidAccessToken,
  canvaRequest,
  getCurrentUser,
  listDesigns,
  listBrandTemplates,
  uploadAssetFromLocal,
  createDesign,
  exportDesignToLocal,
  createDesignFromLocalImage,
  clearStoredTokens,
};
