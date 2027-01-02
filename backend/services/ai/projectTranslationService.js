const db = require("../../config/db");
const nineRouterClient = require("./nineRouterClient");

let columnChecked = false;

async function ensureProjectTranslationsColumn() {
  if (columnChecked) return;
  columnChecked = true;
  try {
    const [cols] = await db.query("SHOW COLUMNS FROM projects LIKE 'translations'");
    if (!Array.isArray(cols) || cols.length === 0) {
      await db.query("ALTER TABLE projects ADD COLUMN translations JSON NULL AFTER tags");
    }
  } catch (err) {
    console.warn("[ProjectTranslation] Column check skipped:", err.message);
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

const TRANSLATABLE_KEYS = [
  "description",
  "industry",
  "duration",
  "services",
  "challenge",
  "solution",
  "process",
  "features",
  "tags",
];

function pickProjectTranslatable(source = {}) {
  const out = {};
  for (const key of TRANSLATABLE_KEYS) {
    if (source[key] !== undefined) out[key] = source[key];
  }
  return out;
}

/**
 * Translates project fields between Indonesian ("id") and English ("en") via 9Router.
 * Explicitly EXCLUDES `title` so the project title stays identical across both languages.
 */
async function translateProjectFields(fields = {}, fromLang = "id", toLang = "en") {
  const sourceLabel = fromLang === "en" ? "English" : "Indonesian";
  const targetLabel = toLang === "en" ? "English" : "Indonesian";

  const payload = pickProjectTranslatable(fields);
  delete payload.title;
  if (Object.keys(payload).length === 0) return null;

  try {
    const completion = await nineRouterClient.chatCompletion({
      model: "auto",
      temperature: 0.2,
      maxTokens: 2000,
      messages: [
        {
          role: "system",
          content: [
            `You are a professional bilingual (${sourceLabel} -> ${targetLabel}) software studio translator for Grove.`,
            `Translate the JSON values from ${sourceLabel} to natural ${targetLabel}.`,
            "Return ONLY valid JSON matching the exact input keys and array structures. Never add a `title` key.",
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
    return pickProjectTranslatable(parsed);
  } catch (err) {
    console.warn(`[ProjectTranslation] Auto-translate (${fromLang}->${toLang}) skipped:`, err.message);
    return null;
  }
}

async function syncProjectTranslations({ editLang = "id", baseProject, changedFields = {} }) {
  const otherLang = editLang === "en" ? "id" : "en";
  const existing =
    baseProject?.translations && typeof baseProject.translations === "object"
      ? baseProject.translations
      : {};

  const currentEdit = pickProjectTranslatable({
    ...baseProject?.toJSON?.(),
    ...(existing[editLang] || {}),
    ...changedFields,
  });

  const existingOther = pickProjectTranslatable(existing[otherLang] || {});
  const autoOther = await translateProjectFields(currentEdit, editLang, otherLang);

  return {
    translations: {
      ...existing,
      [editLang]: currentEdit,
      [otherLang]: autoOther ? { ...existingOther, ...autoOther } : existingOther,
    },
  };
}

module.exports = {
  TRANSLATABLE_KEYS,
  ensureProjectTranslationsColumn,
  pickProjectTranslatable,
  translateProjectFields,
  syncProjectTranslations,
};
