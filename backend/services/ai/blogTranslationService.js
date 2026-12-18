const db = require("../../config/db");
const nineRouterClient = require("./nineRouterClient");

let columnChecked = false;

async function ensureBlogTranslationsColumn() {
  if (columnChecked) return;
  columnChecked = true;
  try {
    const [cols] = await db.query("SHOW COLUMNS FROM blogs LIKE 'translations'");
    if (!Array.isArray(cols) || cols.length === 0) {
      await db.query("ALTER TABLE blogs ADD COLUMN translations JSON NULL AFTER sections");
      console.log("[BlogTranslation] Added `translations` JSON column to `blogs` table.");
    }
  } catch (err) {
    console.warn("[BlogTranslation] Column check skipped:", err.message);
  }
}

function extractJsonObject(raw = "") {
  const cleaned = String(raw || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;
  try {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
  } catch {
    return null;
  }
}

/**
 * Translate blog fields (`title`, `summary`, `sections`) between Indonesian ("id") and English ("en")
 * via 9Router while preserving exact section types, markdown **bold**, and [label](https://...) URLs.
 */
async function translateBlogFields({ title, summary, sections }, fromLang = "id", toLang = "en") {
  const sourceLabel = fromLang === "en" ? "English" : "Indonesian";
  const targetLabel = toLang === "en" ? "English" : "Indonesian";

  const payload = {};
  if (typeof title === "string" && title.trim()) payload.title = title;
  if (typeof summary === "string" && summary.trim()) payload.summary = summary;
  if (Array.isArray(sections) && sections.length > 0) payload.sections = sections;

  if (Object.keys(payload).length === 0) return null;

  try {
    const completion = await nineRouterClient.chatCompletion({
      model: "auto",
      temperature: 0.2,
      maxTokens: 3200,
      messages: [
        {
          role: "system",
          content: [
            `You are a professional bilingual (${sourceLabel} -> ${targetLabel}) tech & business blog translator for Grove (a Web & Mobile Development studio).`,
            `Translate the provided JSON object's human-readable text fields from ${sourceLabel} to natural, idiomatic ${targetLabel}.`,
            "STRICT RULES:",
            "- Return ONLY valid JSON matching the exact input keys and array structure (no markdown commentary).",
            "- Preserve all `type`, `src`, and URLs inside `[label](https://...)` EXACTLY as given (translate only the visible label text, never alter the URL).",
            "- Preserve `**bold**` markdown markers around key phrases.",
            "- Keep brand name 'Grove' unchanged.",
          ].join("\n"),
        },
        {
          role: "user",
          content: JSON.stringify(payload),
        },
      ],
    });

    const parsed = extractJsonObject(completion?.content || "");
    if (!parsed || typeof parsed !== "object") return null;

    return {
      ...(typeof parsed.title === "string" ? { title: parsed.title.trim() } : {}),
      ...(typeof parsed.summary === "string" ? { summary: parsed.summary.trim() } : {}),
      ...(Array.isArray(parsed.sections) ? { sections: parsed.sections } : {}),
    };
  } catch (err) {
    console.warn(`[BlogTranslation] Auto-translate (${fromLang}->${toLang}) skipped:`, err.message);
    return null;
  }
}

/**
 * Given a blog's existing translations and an edit in `editLang` ("id" | "en"),
 * returns updated `{ translations, syncedOtherLang }` with the opposite language auto-translated.
 */
async function syncBilingualTranslations({
  editLang = "id",
  baseBlog,
  changedFields = {},
}) {
  const sourceLang = editLang === "en" ? "en" : "id";
  const targetLang = sourceLang === "id" ? "en" : "id";

  const prev =
    baseBlog?.translations && typeof baseBlog.translations === "object"
      ? { ...baseBlog.translations }
      : {};

  const prevSource = {
    title: prev[sourceLang]?.title || baseBlog?.title || "",
    summary: prev[sourceLang]?.summary || baseBlog?.summary || "",
    sections: Array.isArray(prev[sourceLang]?.sections)
      ? prev[sourceLang].sections
      : Array.isArray(baseBlog?.sections)
        ? baseBlog.sections
        : [],
  };

  const nextSource = {
    title: changedFields.title !== undefined ? changedFields.title : prevSource.title,
    summary: changedFields.summary !== undefined ? changedFields.summary : prevSource.summary,
    sections: changedFields.sections !== undefined ? changedFields.sections : prevSource.sections,
  };

  const prevTarget =
    prev[targetLang] && typeof prev[targetLang] === "object"
      ? { ...prev[targetLang] }
      : {};

  // Only translate the fields that actually changed (or missing in target)
  const fieldsToTranslate = {};
  if (changedFields.title !== undefined || !prevTarget.title) {
    fieldsToTranslate.title = nextSource.title;
  }
  if (changedFields.summary !== undefined || !prevTarget.summary) {
    fieldsToTranslate.summary = nextSource.summary;
  }
  if (changedFields.sections !== undefined || !Array.isArray(prevTarget.sections) || prevTarget.sections.length === 0) {
    fieldsToTranslate.sections = nextSource.sections;
  }

  let translated = null;
  if (Object.keys(fieldsToTranslate).length > 0) {
    translated = await translateBlogFields(fieldsToTranslate, sourceLang, targetLang);
  }

  const nextTarget = {
    title: translated?.title || prevTarget.title || nextSource.title,
    summary: translated?.summary || prevTarget.summary || nextSource.summary,
    sections: Array.isArray(translated?.sections)
      ? translated.sections
      : Array.isArray(prevTarget.sections) && prevTarget.sections.length > 0
        ? prevTarget.sections
        : nextSource.sections,
  };

  return {
    translations: {
      ...prev,
      [sourceLang]: nextSource,
      [targetLang]: nextTarget,
    },
    syncedOtherLang: Boolean(translated),
  };
}

module.exports = {
  ensureBlogTranslationsColumn,
  extractJsonObject,
  translateBlogFields,
  syncBilingualTranslations,
};
