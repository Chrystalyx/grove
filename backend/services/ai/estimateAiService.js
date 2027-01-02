const nineRouterClient = require("./nineRouterClient");

function extractJsonObject(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  let cleaned = rawText.trim();

  // Strip optional markdown code fences
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }

  try {
    const parsed = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

let customCompleter = null;

const estimateAiService = {
  "set-CustomCompleter": (fn) => {
    customCompleter = typeof fn === "function" ? fn : null;
  },

  "reset-CustomCompleter": () => {
    customCompleter = null;
  },

  "recommend-FromBrief": async ({
    brief,
    language = "id",
    compactPackages = [],
    compactAddons = [],
    timeoutMs = 12000,
  }) => {
    if (process.env.DISABLE_AI_ESTIMATE === "true" && !customCompleter) {
      return null;
    }

    const isId = String(language).toLowerCase().startsWith("id");
    const responseLang = isId ? "Indonesian" : "English";

    const pkgList = compactPackages.map((p) => ({
      code: p.code,
      name: p.name,
      category: p.category,
      summary: p.summary ? String(p.summary).slice(0, 140) : '',
      keywords: Array.isArray(p.keywords) ? p.keywords.slice(0, 8) : [],
    }));
    const addonList = compactAddons.map((a) => ({
      code: a.code,
      name: a.name,
      cycle: a.billingCycle,
    }));

    const systemPrompt = [
      "You are Reno, Grove's Executive Operations & Project Scope Analyst.",
      `Reply STRICTLY as a JSON object in ${responseLang} with keys: packageCode, addonCodes, rationale, followUpQuestions.`,
      "STRICT MATCHING RULES:",
      "- packageCode MUST be exactly one code from the provided packages list.",
      "- If the brief mentions iOS, Android, Flutter, React Native, Play Store, App Store, or mobile app (or 'aplikasi' for phone/booking/queue/GPS), you MUST pick a package with category 'Mobile App'.",
      "- If the brief mentions HRIS, payroll, attendance, inventory, warehouse, finance, invoicing, or ERP web dashboards, pick a package with category 'Web System'.",
      "- Only choose Landing Page / Company Profile / Corporate Website for websites.",
      "- addonCodes MUST be an array of 0-4 codes strictly from the provided addons list (only add-ons clearly relevant to the brief).",
      "- NEVER invent prices, totals, currencies, or timelines.",
      "- rationale: 1-2 concise sentences explaining why this package fits the brief.",
      "- followUpQuestions: 1-3 short practical clarifying questions for the client.",
      "- Output raw JSON only, no extra prose.",
    ].join("\n");

    const userPrompt = JSON.stringify({
      brief: String(brief || "").trim(),
      packages: pkgList,
      addons: addonList,
    });

    try {
      const completer = customCompleter || nineRouterClient.chatCompletion;
      const result = await completer({
        model: process.env.ESTIMATE_AI_MODEL || "auto",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [],
        temperature: 0.2,
        maxTokens: 350,
        timeoutMs,
      });

      const content =
        typeof result === "string"
          ? result
          : result?.message?.content || result?.content || "";
      const parsed = extractJsonObject(content);
      if (!parsed || typeof parsed.packageCode !== "string") {
        return null;
      }

      const validPkgCodes = new Set(compactPackages.map((p) => p.code));
      const validAddonCodes = new Set(compactAddons.map((a) => a.code));

      const packageCode = parsed.packageCode.trim();
      if (!validPkgCodes.has(packageCode)) {
        return null;
      }

      const addonCodes = Array.isArray(parsed.addonCodes)
        ? Array.from(
            new Set(
              parsed.addonCodes
                .map((c) => String(c || "").trim())
                .filter((c) => validAddonCodes.has(c))
            )
          ).slice(0, 4)
        : [];

      const rationale =
        typeof parsed.rationale === "string" && parsed.rationale.trim()
          ? parsed.rationale.trim().slice(0, 400)
          : null;

      const followUpQuestions = Array.isArray(parsed.followUpQuestions)
        ? parsed.followUpQuestions
            .map((q) => String(q || "").trim())
            .filter(Boolean)
            .slice(0, 3)
        : [];

      return {
        responder: "Reno",
        packageCode,
        addonCodes,
        rationale,
        followUpQuestions,
      };
    } catch {
      return null;
    }
  },
};

module.exports = estimateAiService;
