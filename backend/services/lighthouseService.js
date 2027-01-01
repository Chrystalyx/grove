const { LighthouseAudit } = require("../models");

const PSI_ENDPOINT = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

function normalizeAuditUrl(rawUrl) {
  const input = String(rawUrl || process.env.LIGHTHOUSE_DEFAULT_URL || "").trim();
  if (!input) {
    const err = new Error("Audit URL is required (for example: https://grovelabs.id)");
    err.statusCode = 400;
    throw err;
  }

  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    const err = new Error("Please provide a valid URL starting with http:// or https://");
    err.statusCode = 400;
    throw err;
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    const err = new Error("Only http:// and https:// URLs are supported");
    err.statusCode = 400;
    throw err;
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local") ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    const err = new Error(
      "Google PageSpeed Insights cannot audit localhost or private IP addresses. Use a public URL."
    );
    err.statusCode = 400;
    throw err;
  }

  return parsed.toString();
}

function toScore(category) {
  const raw = category?.score;
  return typeof raw === "number" ? Math.round(raw * 100) : null;
}

function toMs(audit) {
  const raw = audit?.numericValue;
  return typeof raw === "number" ? Math.round(raw) : null;
}

const lighthouseService = {
  "run-LighthouseAudit": async ({
    url,
    strategy = "mobile",
    createdById = null,
  } = {}) => {
    const targetUrl = normalizeAuditUrl(url);
    const cleanStrategy = strategy === "desktop" ? "desktop" : "mobile";

    const params = new URLSearchParams({
      url: targetUrl,
      strategy: cleanStrategy,
    });
    for (const cat of ["performance", "accessibility", "best-practices", "seo"]) {
      params.append("category", cat);
    }

    const apiKey = String(process.env.PAGESPEED_API_KEY || "").trim();
    if (apiKey) {
      params.set("key", apiKey);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);

    let data;
    try {
      const res = await fetch(`${PSI_ENDPOINT}?${params.toString()}`, {
        signal: controller.signal,
      });
      data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message =
          data?.error?.message ||
          `PageSpeed Insights returned HTTP ${res.status}`;
        const err = new Error(message);
        err.statusCode = res.status === 429 ? 429 : 502;
        throw err;
      }
    } catch (err) {
      if (err.name === "AbortError") {
        const timeoutErr = new Error("Lighthouse audit timed out after 60 seconds");
        timeoutErr.statusCode = 504;
        throw timeoutErr;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }

    const lh = data?.lighthouseResult || {};
    const categories = lh.categories || {};
    const audits = lh.audits || {};
    const clsVal = audits["cumulative-layout-shift"]?.numericValue;

    return LighthouseAudit.create({
      url: targetUrl,
      strategy: cleanStrategy,
      performanceScore: toScore(categories.performance),
      accessibilityScore: toScore(categories.accessibility),
      bestPracticesScore: toScore(categories["best-practices"]),
      seoScore: toScore(categories.seo),
      fcpMs: toMs(audits["first-contentful-paint"]),
      lcpMs: toMs(audits["largest-contentful-paint"]),
      tbtMs: toMs(audits["total-blocking-time"]),
      ttfbMs: toMs(audits["server-response-time"]),
      cls: typeof clsVal === "number" ? Number(clsVal.toFixed(3)) : null,
      source: "pagespeed-insights",
      createdById: createdById || null,
    });
  },

  "read-LighthouseHistory": async ({ limit = 10 } = {}) => {
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
    const audits = await LighthouseAudit.findAll({
      order: [["createdAt", "DESC"]],
      limit: safeLimit,
    });
    return {
      defaultUrl: String(process.env.LIGHTHOUSE_DEFAULT_URL || "").trim(),
      apiKeyConfigured: Boolean(String(process.env.PAGESPEED_API_KEY || "").trim()),
      latest: audits[0] || null,
      history: audits,
    };
  },
};

lighthouseService.runLighthouseAudit = lighthouseService["run-LighthouseAudit"];
lighthouseService.readLighthouseHistory = lighthouseService["read-LighthouseHistory"];

module.exports = lighthouseService;
