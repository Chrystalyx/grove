const crypto = require("node:crypto");

const GA4_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GA4_SCOPE = "https://www.googleapis.com/auth/analytics.readonly";

let cachedToken = null;
let cachedTokenExpiresAt = 0;
const reportCache = new Map();

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function getGa4Config() {
  const propertyId = String(process.env.GA4_PROPERTY_ID || "").trim();
  const clientEmail = String(process.env.GA4_CLIENT_EMAIL || "").trim();
  const privateKey = String(process.env.GA4_PRIVATE_KEY || "")
    .replace(/\\n/g, "\n")
    .trim();

  const configured = Boolean(propertyId && clientEmail && privateKey);
  return { propertyId, clientEmail, privateKey, configured };
}

async function getAccessToken({ clientEmail, privateKey }) {
  if (cachedToken && Date.now() < cachedTokenExpiresAt - 60000) {
    return cachedToken;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: clientEmail,
      scope: GA4_SCOPE,
      aud: GA4_TOKEN_URL,
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );

  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = signer
    .sign(privateKey, "base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const assertion = `${signingInput}.${signature}`;
  const res = await fetch(GA4_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }).toString(),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(data?.error_description || data?.error || "Failed to authenticate with Google OAuth2");
  }

  cachedToken = data.access_token;
  cachedTokenExpiresAt = Date.now() + (Number(data.expires_in) || 3600) * 1000;
  return cachedToken;
}

async function runGa4Report(propertyId, accessToken, body) {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(
      propertyId
    )}:runReport`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `GA4 Data API returned HTTP ${res.status}`);
  }
  return data;
}

function formatDurationSeconds(sec) {
  const total = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

const ga4Service = {
  "get-Ga4ConfigStatus": () => {
    const cfg = getGa4Config();
    return {
      configured: cfg.configured,
      propertyId: cfg.configured ? cfg.propertyId : null,
    };
  },

  "read-Ga4Overview": async ({ range = "7d" } = {}) => {
    const cfg = getGa4Config();
    if (!cfg.configured) {
      return {
        configured: false,
        reason:
          "GA4 credentials are not configured in backend/.env (GA4_PROPERTY_ID, GA4_CLIENT_EMAIL, GA4_PRIVATE_KEY).",
        range: range === "30d" ? "30d" : "7d",
        kpis: null,
        trendData: [],
        topPages: [],
        channels: [],
      };
    }

    const cleanRange = range === "30d" ? "30d" : "7d";
    const cacheKey = `${cfg.propertyId}:${cleanRange}`;
    const cached = reportCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.value;
    }

    const startDate = cleanRange === "30d" ? "29daysAgo" : "6daysAgo";
    const accessToken = await getAccessToken(cfg);

    const [summaryRes, trendRes, pagesRes, channelsRes] = await Promise.all([
      runGa4Report(cfg.propertyId, accessToken, {
        dateRanges: [{ startDate, endDate: "today" }],
        metrics: [
          { name: "activeUsers" },
          { name: "sessions" },
          { name: "screenPageViews" },
          { name: "engagementRate" },
          { name: "averageSessionDuration" },
        ],
      }),
      runGa4Report(cfg.propertyId, accessToken, {
        dateRanges: [{ startDate, endDate: "today" }],
        dimensions: [{ name: "date" }],
        metrics: [
          { name: "activeUsers" },
          { name: "screenPageViews" },
          { name: "sessions" },
        ],
        orderBys: [{ dimension: { dimensionName: "date" } }],
      }),
      runGa4Report(cfg.propertyId, accessToken, {
        dateRanges: [{ startDate, endDate: "today" }],
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }],
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 5,
      }),
      runGa4Report(cfg.propertyId, accessToken, {
        dateRanges: [{ startDate, endDate: "today" }],
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: [{ name: "sessions" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 5,
      }),
    ]);

    const sVals = summaryRes?.rows?.[0]?.metricValues || [];
    const kpis = {
      activeUsers: Number(sVals[0]?.value) || 0,
      sessions: Number(sVals[1]?.value) || 0,
      pageViews: Number(sVals[2]?.value) || 0,
      engagementRate: `${((Number(sVals[3]?.value) || 0) * 100).toFixed(1)}%`,
      avgDuration: formatDurationSeconds(sVals[4]?.value),
    };

    const trendData = (trendRes?.rows || []).map((row) => {
      const rawDate = row.dimensionValues?.[0]?.value || "";
      const label =
        rawDate.length === 8
          ? `${rawDate.slice(4, 6)}/${rawDate.slice(6, 8)}`
          : rawDate;
      return {
        date: label,
        users: Number(row.metricValues?.[0]?.value) || 0,
        pageViews: Number(row.metricValues?.[1]?.value) || 0,
        sessions: Number(row.metricValues?.[2]?.value) || 0,
      };
    });

    const topPages = (pagesRes?.rows || []).map((row) => ({
      path: row.dimensionValues?.[0]?.value || "/",
      views: Number(row.metricValues?.[0]?.value) || 0,
    }));

    const channels = (channelsRes?.rows || []).map((row) => ({
      channel: row.dimensionValues?.[0]?.value || "Direct",
      sessions: Number(row.metricValues?.[0]?.value) || 0,
    }));

    const result = {
      configured: true,
      propertyId: cfg.propertyId,
      range: cleanRange,
      kpis,
      trendData,
      topPages,
      channels,
    };

    reportCache.set(cacheKey, { value: result, expiresAt: Date.now() + 5 * 60 * 1000 });
    return result;
  },
};

ga4Service.getGa4ConfigStatus = ga4Service["get-Ga4ConfigStatus"];
ga4Service.readGa4Overview = ga4Service["read-Ga4Overview"];

module.exports = ga4Service;
