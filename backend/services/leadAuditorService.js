function normalizePublicUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) {
    const err = new Error("Website URL is required to run an audit");
    err.statusCode = 400;
    throw err;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed;
  try {
    parsed = new URL(withProtocol);
  } catch {
    const err = new Error("Please provide a valid website URL");
    err.statusCode = 400;
    throw err;
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    const err = new Error("Only http:// and https:// URLs can be audited");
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
      "Cannot audit localhost or private network addresses. Use a public website URL."
    );
    err.statusCode = 400;
    throw err;
  }

  return parsed.toString();
}

function detectTechStack(html, headers) {
  const lower = String(html || "").toLowerCase();
  const poweredBy = String(headers?.get?.("x-powered-by") || "").toLowerCase();
  const server = String(headers?.get?.("server") || "").toLowerCase();
  const found = [];

  const rules = [
    ["WordPress", /wp-content|wp-includes|wordpress/i],
    ["Elementor", /elementor/i],
    ["WooCommerce", /woocommerce/i],
    ["Divi", /et-db|divi/i],
    ["Shopify", /cdn\.shopify\.com|shopify/i],
    ["Wix", /wixstatic\.com|wix\.com/i],
    ["Webflow", /webflow/i],
    ["Next.js", /__next_data__|_next\/static/i],
    ["Nuxt", /__nuxt__|_nuxt\//i],
    ["React", /data-reactroot|react-dom|__react/i],
    ["Vue", /data-v-[a-f0-9]+|vue\.js/i],
    ["jQuery", /jquery/i],
    ["Bootstrap", /bootstrap/i],
    ["Tailwind CSS", /tailwind/i],
  ];

  for (const [label, regex] of rules) {
    if (regex.test(lower)) found.push(label);
  }
  if (poweredBy.includes("php") && !found.includes("PHP")) found.push("PHP");
  if (poweredBy.includes("laravel") && !found.includes("Laravel")) found.push("Laravel");
  if (server.includes("cloudflare") && !found.includes("Cloudflare")) found.push("Cloudflare");

  return found;
}

function analyzeHtml({ url, html, responseMs, statusCode, headers }) {
  const str = String(html || "");
  const lower = str.toLowerCase();
  const httpsEnabled = url.startsWith("https://");

  const titleMatch = str.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim().slice(0, 200) : "";
  const hasTitle = title.length > 0;

  const metaDescMatch =
    str.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    str.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const metaDescription = metaDescMatch ? metaDescMatch[1].trim().slice(0, 300) : "";
  const hasMetaDescription = metaDescription.length > 0;

  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(str);
  const hasWhatsAppLink = /wa\.me\/|api\.whatsapp\.com\/send/i.test(lower);
  const hasFormTag = /<form[\s>]/i.test(str);
  const hasBookingKeyword =
    /calendly|booking|reservasi|appointment|schedule|book-now|checkout|order-form/i.test(lower);
  const hasBookingOrForm = hasFormTag || hasBookingKeyword;

  const techStack = detectTechStack(str, headers);
  const findings = [];
  let score = 20; // Baseline opportunity score for any active business lead

  if (!httpsEnabled) {
    score += 18;
    findings.push({
      group: "WEB",
      severity: "high",
      message: "Site does not use HTTPS encryption, hurting visitor trust and SEO rankings.",
    });
  }

  if (responseMs >= 3000) {
    score += 24;
    findings.push({
      group: "WEB",
      severity: "high",
      message: `Slow initial response (${responseMs} ms), hurting mobile conversions and SEO.`,
    });
  } else if (responseMs >= 1500) {
    score += 12;
    findings.push({
      group: "WEB",
      severity: "medium",
      message: `Moderate initial response (${responseMs} ms). Optimization can lift conversion rates.`,
    });
  }

  if (!hasTitle || !hasMetaDescription) {
    score += 16;
    findings.push({
      group: "WEB",
      severity: "medium",
      message: "Incomplete SEO metadata (missing page title or meta description).",
    });
  }

  if (!hasViewport) {
    score += 14;
    findings.push({
      group: "WEB",
      severity: "high",
      message: "Missing mobile viewport meta tag, causing layout issues on phones.",
    });
  }

  if (hasWhatsAppLink && !hasBookingOrForm) {
    score += 18;
    findings.push({
      group: "AI",
      severity: "high",
      message:
        "Manual WhatsApp link only. Prime candidate for automated lead capture and 24/7 qualification.",
    });
  }

  if (!hasBookingOrForm) {
    score += 14;
    findings.push({
      group: "AI",
      severity: "medium",
      message: "No online booking, scheduling, or lead-capture form detected.",
    });
  }

  if (techStack.includes("WordPress") && techStack.includes("Elementor")) {
    score += 6;
    findings.push({
      group: "WEB",
      severity: "medium",
      message: "Built on WordPress + Elementor page builder, often benefiting from a leaner modern rebuild.",
    });
  }

  const opportunityScore = Math.max(0, Math.min(100, score));

  return {
    url,
    statusCode,
    responseMs,
    httpsEnabled,
    techStack,
    hasTitle,
    title,
    hasMetaDescription,
    metaDescription,
    hasViewport,
    hasWhatsAppLink,
    hasBookingOrForm,
    findings,
    opportunityScore,
    auditedAt: new Date().toISOString(),
  };
}

function buildOutreachMessage({ businessName, category, audit, language = "id" }) {
  const name = businessName || "Tim";
  const topFindings = Array.isArray(audit?.findings) ? audit.findings.slice(0, 2) : [];

  if (language === "en") {
    const bulletLines =
      topFindings.length > 0
        ? topFindings.map((f) => `- [${f.group}] ${f.message}`).join("\n")
        : `- Opportunity score ${audit?.opportunityScore ?? 0}/100 with room to improve speed and conversion flow.`;

    return [
      `Hi ${name} team,`,
      ``,
      `I came across your ${category || "business"} website and ran a quick technical & conversion check.`,
      `A couple of quick things we noticed:`,
      bulletLines,
      ``,
      `At Grove (grovelabs.id), we help teams redesign faster websites and add clean online booking/lead flows.`,
      `Would you be open to a quick 2-minute summary of what we found?`,
    ].join("\n");
  }

  const bulletLinesId =
    topFindings.length > 0
      ? topFindings.map((f) => `- [${f.group}] ${f.message}`).join("\n")
      : `- Ada peluang optimasi kecepatan dan alur konversi website Anda.`;

  return [
    `Halo tim ${name},`,
    ``,
    `Saya baru melihat website ${category || "bisnis"} Anda dan sempat melakukan pengecekan singkat dari sisi performa & alur konversi.`,
    `Beberapa temuan awal:`,
    bulletLinesId,
    ``,
    `Di Grove (grovelabs.id), kami biasa membantu redesign website agar lebih cepat di mobile serta menambahkan alur booking/lead-capture otomatis.`,
    `Kalau berkenan, saya bisa kirim ringkasan singkat rekomendasinya?`,
  ].join("\n");
}

const leadAuditorService = {
  "normalize-PublicUrl": normalizePublicUrl,
  "analyze-Html": analyzeHtml,
  "build-OutreachMessage": buildOutreachMessage,

  "audit-WebsiteUrl": async (rawUrl) => {
    const targetUrl = normalizePublicUrl(rawUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const started = Date.now();

    try {
      const res = await fetch(targetUrl, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": "GroveLeadAuditor/1.0 (+https://grovelabs.id)",
          Accept: "text/html,application/xhtml+xml",
        },
        signal: controller.signal,
      });

      const responseMs = Date.now() - started;
      const html = await res.text();
      return analyzeHtml({
        url: targetUrl,
        html,
        responseMs,
        statusCode: res.status,
        headers: res.headers,
      });
    } catch (err) {
      if (err.name === "AbortError") {
        const timeoutErr = new Error("Website audit timed out after 12 seconds");
        timeoutErr.statusCode = 504;
        throw timeoutErr;
      }
      const netErr = new Error(`Failed to fetch website: ${err.message}`);
      netErr.statusCode = 502;
      throw netErr;
    } finally {
      clearTimeout(timer);
    }
  },
};

module.exports = leadAuditorService;
