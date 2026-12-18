const nineRouterClient = require("./nineRouterClient");
const { extractJsonObject } = require("./blogTranslationService");

/**
 * Translate a batch of FAQ items (`[{ id, q, a }]`) between Indonesian ("id") and English ("en")
 * via 9Router while preserving item IDs and brand name 'Grove'.
 */
async function translateFaqBatch(items = [], fromLang = "id", toLang = "en") {
  if (!Array.isArray(items) || items.length === 0) return null;

  const sourceLabel = fromLang === "en" ? "English" : "Indonesian";
  const targetLabel = toLang === "en" ? "English" : "Indonesian";

  const payload = {
    items: items.map((item) => ({
      id: item.id,
      q: item.q,
      a: item.a,
    })),
  };

  try {
    const completion = await nineRouterClient.chatCompletion({
      model: "auto",
      temperature: 0.2,
      maxTokens: 2400,
      messages: [
        {
          role: "system",
          content: [
            `You are a professional bilingual (${sourceLabel} -> ${targetLabel}) tech & business FAQ translator for Grove (a Web & Mobile Development studio).`,
            `Translate every item's "q" (question) and "a" (answer) in the provided JSON from ${sourceLabel} to natural, idiomatic ${targetLabel}.`,
            "STRICT RULES:",
            '- Return ONLY valid JSON matching the exact structure: { "items": [ { "id": "...", "q": "...", "a": "..." } ] } (no markdown commentary).',
            '- Preserve every item\'s "id" value unchanged.',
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
    if (!parsed || !Array.isArray(parsed.items)) return null;

    const resultMap = new Map();
    for (const row of parsed.items) {
      if (!row || !row.id) continue;
      resultMap.set(String(row.id), {
        q: typeof row.q === "string" ? row.q.trim() : "",
        a: typeof row.a === "string" ? row.a.trim() : "",
      });
    }
    return resultMap;
  } catch (err) {
    console.warn(`[FaqTranslation] Auto-translate (${fromLang}->${toLang}) skipped:`, err.message);
    return null;
  }
}

/**
 * Given the previous FAQ list and the incoming FAQ list edited in `editLang` ("id" | "en"),
 * auto-translates any newly added or modified FAQ items (or items missing the opposite language)
 * and returns the updated FAQ array with `translations: { id: { q, a }, en: { q, a } }`.
 */
async function syncFaqBilingualTranslations({
  editLang = "id",
  nextFaqs = [],
  prevFaqs = [],
}) {
  const sourceLang = editLang === "en" ? "en" : "id";
  const targetLang = sourceLang === "id" ? "en" : "id";

  const prevMap = new Map();
  if (Array.isArray(prevFaqs)) {
    for (const item of prevFaqs) {
      if (item?.id) prevMap.set(String(item.id), item);
    }
  }

  const itemsToTranslate = [];
  const prepared = nextFaqs.map((item) => {
    const id = String(item?.id || `faq-${Date.now()}`);
    const prevItem = prevMap.get(id);
    const prevTranslations =
      item?.translations && typeof item.translations === "object"
        ? { ...item.translations }
        : prevItem?.translations && typeof prevItem.translations === "object"
          ? { ...prevItem.translations }
          : {};

    const nextSource = {
      q: String(item?.q || "").trim(),
      a: String(item?.a || "").trim(),
    };

    const prevSource = prevTranslations[sourceLang];
    const prevTarget = prevTranslations[targetLang];

    const sourceChanged =
      !prevSource ||
      prevSource.q !== nextSource.q ||
      prevSource.a !== nextSource.a;
    const targetMissing = !prevTarget?.q || !prevTarget?.a;

    if ((nextSource.q || nextSource.a) && (sourceChanged || targetMissing)) {
      itemsToTranslate.push({ id, q: nextSource.q, a: nextSource.a });
    }

    return {
      id,
      rawItem: item,
      prevTranslations,
      nextSource,
      prevTarget,
    };
  });

  let translatedMap = null;
  if (itemsToTranslate.length > 0) {
    translatedMap = await translateFaqBatch(itemsToTranslate, sourceLang, targetLang);
  }

  const syncedFaqs = prepared.map(({ id, rawItem, prevTranslations, nextSource, prevTarget }) => {
    const translated = translatedMap?.get(id);
    const nextTarget = {
      q: translated?.q || prevTarget?.q || nextSource.q,
      a: translated?.a || prevTarget?.a || nextSource.a,
    };

    const translations = {
      ...prevTranslations,
      [sourceLang]: nextSource,
      [targetLang]: nextTarget,
    };

    return {
      ...rawItem,
      id,
      // Keep top-level q/a synced to Indonesian primary version for backwards compatibility
      q: translations.id?.q || nextSource.q,
      a: translations.id?.a || nextSource.a,
      translations,
    };
  });

  return {
    faqs: syncedFaqs,
    syncedOtherLang: Boolean(translatedMap && translatedMap.size > 0),
  };
}

module.exports = {
  translateFaqBatch,
  syncFaqBilingualTranslations,
};
