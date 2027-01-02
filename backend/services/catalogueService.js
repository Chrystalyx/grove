const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { Op } = require("sequelize");
const { db, CatalogueItem } = require("../models");
const estimateAiService = require("./ai/estimateAiService");

const MAX_BRIEF_LENGTH = 450;
const PROMPT_CACHE_TTL_MS = 10 * 60 * 1000;
const PROMPT_CACHE_MAX_ENTRIES = 200;

let catalogVersion = 1;
let compactCatalogCache = null;
const promptCache = new Map();

function invalidateCatalogueCache() {
  catalogVersion += 1;
  compactCatalogCache = null;
  promptCache.clear();
}

function makePromptCacheKey({ brief, language, currency }) {
  const normalized = `${String(brief).trim().toLowerCase()}|${language}|${currency}|v${catalogVersion}`;
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

function getCachedPromptResult(key) {
  const entry = promptCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    promptCache.delete(key);
    return null;
  }
  return entry.value;
}

function setCachedPromptResult(key, value) {
  if (promptCache.size >= PROMPT_CACHE_MAX_ENTRIES) {
    const oldestKey = promptCache.keys().next().value;
    if (oldestKey) promptCache.delete(oldestKey);
  }
  promptCache.set(key, {
    value,
    expiresAt: Date.now() + PROMPT_CACHE_TTL_MS,
  });
}

async function getActiveCompactCatalogue() {
  if (compactCatalogCache) {
    return compactCatalogCache;
  }
  const activeRows = await CatalogueItem.findAll({
    where: { isActive: true },
    order: [
      ["sort_order", "ASC"],
      ["price", "ASC"],
    ],
  });
  const allActive = activeRows.map(serializeItem);
  compactCatalogCache = {
    activePackages: allActive.filter((i) => i.itemType === "package"),
    activeAddons: allActive.filter((i) => i.itemType === "addon"),
  };
  return compactCatalogCache;
}

const DEFAULT_TERMS_PATH = path.join(__dirname, "../data/cataloguePricelist.json");

function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

function formatUsd(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(num);
}

function formatMoney(amount, currency = "IDR") {
  return String(currency).toUpperCase() === "USD"
    ? formatUsd(amount)
    : formatRupiah(amount);
}

function loadDefaultMeta() {
  try {
    const raw = fs.readFileSync(DEFAULT_TERMS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      currencies: parsed.currencies || {
        default: "IDR",
        supported: ["IDR", "USD"],
        idrToUsdRate: 16000,
      },
      terms: parsed.terms || {
        paymentScheme: "50/50",
        dpPercent: 50,
        finalPercent: 50,
        bugWarrantyMonths: 3,
        freeMinorUpdatesFirstYear: 3,
        maxMinorRevisionsPerStage: 2,
        offerValidityDays: 14,
        domainHostingIncluded: false,
        notes: [],
      },
    };
  } catch {
    return {
      currencies: {
        default: "IDR",
        supported: ["IDR", "USD"],
        idrToUsdRate: 16000,
      },
      terms: {
        paymentScheme: "50/50",
        dpPercent: 50,
        finalPercent: 50,
        bugWarrantyMonths: 3,
        freeMinorUpdatesFirstYear: 3,
        maxMinorRevisionsPerStage: 2,
        offerValidityDays: 14,
        domainHostingIncluded: false,
        notes: [],
      },
    };
  }
}

function resolveItemPrice(item, currency = "IDR", idrToUsdRate = 16000) {
  if (String(currency).toUpperCase() === "USD") {
    if (item.priceUsd !== null && item.priceUsd !== undefined) {
      return Number(item.priceUsd) || 0;
    }
    const rate = Math.max(1, Number(idrToUsdRate) || 16000);
    return Math.ceil((Number(item.price) || 0) / rate / 5) * 5;
  }
  return Number(item.price) || 0;
}

function slugifyCode(text) {
  return String(text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function loadDefaultTerms() {
  try {
    const raw = fs.readFileSync(DEFAULT_TERMS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return parsed.terms || {
      paymentScheme: "50/50",
      dpPercent: 50,
      finalPercent: 50,
      bugWarrantyMonths: 3,
      freeMinorUpdatesFirstYear: 3,
      maxMinorRevisionsPerStage: 2,
      offerValidityDays: 14,
      domainHostingIncluded: false,
      notes: [],
    };
  } catch {
    return {
      paymentScheme: "50/50",
      dpPercent: 50,
      finalPercent: 50,
      bugWarrantyMonths: 3,
      freeMinorUpdatesFirstYear: 3,
      maxMinorRevisionsPerStage: 2,
      offerValidityDays: 14,
      domainHostingIncluded: false,
      notes: [],
    };
  }
}

function normalizeArray(value) {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(/[\n,]/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

function serializeItem(row) {
  const item = row.toJSON ? row.toJSON() : row;
  const hasUsd = item.priceUsd !== null && item.priceUsd !== undefined;
  return {
    id: item.id,
    code: item.code,
    itemType: item.itemType,
    category: item.category,
    name: item.name,
    summary: item.summary,
    price: Number(item.price) || 0,
    priceFormatted: formatRupiah(item.price),
    priceUsd: hasUsd ? Number(item.priceUsd) : null,
    priceUsdFormatted: hasUsd ? formatUsd(item.priceUsd) : null,
    billingCycle: item.billingCycle,
    durationLabel: item.durationLabel,
    durationDaysMin: item.durationDaysMin,
    durationDaysMax: item.durationDaysMax,
    renewalPrice: item.renewalPrice !== null && item.renewalPrice !== undefined ? Number(item.renewalPrice) : null,
    renewalPriceUsd: item.renewalPriceUsd !== null && item.renewalPriceUsd !== undefined ? Number(item.renewalPriceUsd) : null,
    renewalLabel: item.renewalLabel,
    renewalLabelUsd: item.renewalLabelUsd || null,
    deliverables: Array.isArray(item.deliverables) ? item.deliverables : [],
    keywords: Array.isArray(item.keywords) ? item.keywords : [],
    isActive: Boolean(item.isActive),
    sortOrder: Number(item.sortOrder) || 0,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

const catalogueService = {
  "read-CatalogueList": async ({
    itemType = null,
    category = null,
    isActive = null,
    search = "",
  } = {}) => {
    const where = {};

    if (itemType && ["package", "addon"].includes(itemType)) {
      where.itemType = itemType;
    }

    if (category && category !== "All") {
      where.category = category;
    }

    if (isActive === "true" || isActive === true) {
      where.isActive = true;
    } else if (isActive === "false" || isActive === false) {
      where.isActive = false;
    }

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      where[Op.or] = [
        { name: { [Op.like]: term } },
        { code: { [Op.like]: term } },
        { category: { [Op.like]: term } },
        { summary: { [Op.like]: term } },
      ];
    }

    const rows = await CatalogueItem.findAll({
      where,
      order: [
        ["item_type", "ASC"],
        ["sort_order", "ASC"],
        ["name", "ASC"],
      ],
    });

    const items = rows.map(serializeItem);
    const packages = items.filter((i) => i.itemType === "package");
    const addons = items.filter((i) => i.itemType === "addon");

    return {
      items,
      packages,
      addons,
      total: items.length,
    };
  },

  "read-CatalogueJson": async ({ activeOnly = false } = {}) => {
    const where = activeOnly ? { isActive: true } : {};
    const rows = await CatalogueItem.findAll({
      where,
      order: [
        ["item_type", "ASC"],
        ["sort_order", "ASC"],
        ["name", "ASC"],
      ],
    });

    const items = rows.map(serializeItem);
    const mapPackage = (p) => ({
      code: p.code,
      name: p.name,
      category: p.category,
      summary: p.summary,
      price: p.price,
      priceUsd: p.priceUsd,
      billingCycle: p.billingCycle,
      durationLabel: p.durationLabel,
      durationDaysMin: p.durationDaysMin,
      durationDaysMax: p.durationDaysMax,
      renewalPrice: p.renewalPrice,
      renewalPriceUsd: p.renewalPriceUsd,
      renewalLabel: p.renewalLabel,
      renewalLabelUsd: p.renewalLabelUsd,
      deliverables: p.deliverables,
      keywords: p.keywords,
      isActive: p.isActive,
      sortOrder: p.sortOrder,
    });

    const mapAddon = (a) => ({
      code: a.code,
      name: a.name,
      category: a.category,
      summary: a.summary,
      price: a.price,
      priceUsd: a.priceUsd,
      billingCycle: a.billingCycle,
      keywords: a.keywords,
      isActive: a.isActive,
      sortOrder: a.sortOrder,
    });

    const meta = loadDefaultMeta();
    return {
      version: "1.1.0",
      source: "https://andikadevs.space/id/jasa/",
      currency: "IDR",
      currencies: meta.currencies,
      updatedAt: new Date().toISOString().slice(0, 10),
      terms: meta.terms,
      packages: items.filter((i) => i.itemType === "package").map(mapPackage),
      addons: items.filter((i) => i.itemType === "addon").map(mapAddon),
    };
  },

  "create-CatalogueItem": async (payload = {}) => {
    const name = String(payload.name || "").trim();
    if (!name) {
      const error = new Error("Catalogue item name is required");
      error.statusCode = 400;
      throw error;
    }

    const itemType = ["package", "addon"].includes(payload.itemType)
      ? payload.itemType
      : "package";
    const code = slugifyCode(payload.code || name);
    if (!code) {
      const error = new Error("Valid item code is required");
      error.statusCode = 400;
      throw error;
    }

    const price = Number(payload.price);
    if (Number.isNaN(price) || price < 0) {
      const error = new Error("Price must be a non-negative number");
      error.statusCode = 400;
      throw error;
    }

    const existing = await CatalogueItem.findOne({ where: { code }, paranoid: false });
    if (existing) {
      const error = new Error(`Catalogue item code '${code}' already exists`);
      error.statusCode = 409;
      throw error;
    }

    const validCycles = ["one-time", "yearly", "monthly", "per-unit", "per-request"];
    const billingCycle = validCycles.includes(payload.billingCycle)
      ? payload.billingCycle
      : "one-time";

    const created = await CatalogueItem.create({
      code,
      itemType,
      category: String(payload.category || "General").trim(),
      name,
      summary: payload.summary ? String(payload.summary).trim() : null,
      price: Math.round(price),
      priceUsd:
        payload.priceUsd !== undefined && payload.priceUsd !== "" && payload.priceUsd !== null
          ? Math.max(0, Math.round(Number(payload.priceUsd)))
          : null,
      billingCycle,
      durationLabel: payload.durationLabel ? String(payload.durationLabel).trim() : null,
      durationDaysMin:
        payload.durationDaysMin !== undefined && payload.durationDaysMin !== "" && payload.durationDaysMin !== null
          ? Number(payload.durationDaysMin)
          : null,
      durationDaysMax:
        payload.durationDaysMax !== undefined && payload.durationDaysMax !== "" && payload.durationDaysMax !== null
          ? Number(payload.durationDaysMax)
          : null,
      renewalPrice:
        payload.renewalPrice !== undefined && payload.renewalPrice !== "" && payload.renewalPrice !== null
          ? Math.max(0, Math.round(Number(payload.renewalPrice)))
          : null,
      renewalPriceUsd:
        payload.renewalPriceUsd !== undefined && payload.renewalPriceUsd !== "" && payload.renewalPriceUsd !== null
          ? Math.max(0, Math.round(Number(payload.renewalPriceUsd)))
          : null,
      renewalLabel: payload.renewalLabel ? String(payload.renewalLabel).trim() : null,
      renewalLabelUsd: payload.renewalLabelUsd ? String(payload.renewalLabelUsd).trim() : null,
      deliverables: normalizeArray(payload.deliverables),
      keywords: normalizeArray(payload.keywords),
      isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
      sortOrder: Number(payload.sortOrder) || 0,
    });

    invalidateCatalogueCache();
    return serializeItem(created);
  },

  "update-CatalogueItem": async (id, payload = {}) => {
    const item = await CatalogueItem.findByPk(id);
    if (!item) {
      const error = new Error(`Catalogue item '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const updates = {};

    if (payload.name !== undefined) {
      const trimmed = String(payload.name).trim();
      if (!trimmed) {
        const error = new Error("Catalogue item name cannot be empty");
        error.statusCode = 400;
        throw error;
      }
      updates.name = trimmed;
    }

    if (payload.code !== undefined) {
      const nextCode = slugifyCode(payload.code);
      if (!nextCode) {
        const error = new Error("Valid item code is required");
        error.statusCode = 400;
        throw error;
      }
      if (nextCode !== item.code) {
        const clash = await CatalogueItem.findOne({
          where: { code: nextCode, id: { [Op.ne]: id } },
          paranoid: false,
        });
        if (clash) {
          const error = new Error(`Catalogue item code '${nextCode}' already exists`);
          error.statusCode = 409;
          throw error;
        }
      }
      updates.code = nextCode;
    }

    if (payload.itemType !== undefined && ["package", "addon"].includes(payload.itemType)) {
      updates.itemType = payload.itemType;
    }
    if (payload.category !== undefined) {
      updates.category = String(payload.category || "General").trim();
    }
    if (payload.summary !== undefined) {
      updates.summary = payload.summary ? String(payload.summary).trim() : null;
    }
    if (payload.price !== undefined) {
      const price = Number(payload.price);
      if (Number.isNaN(price) || price < 0) {
        const error = new Error("Price must be a non-negative number");
        error.statusCode = 400;
        throw error;
      }
      updates.price = Math.round(price);
    }
    if (payload.priceUsd !== undefined) {
      if (payload.priceUsd === "" || payload.priceUsd === null) {
        updates.priceUsd = null;
      } else {
        const usd = Number(payload.priceUsd);
        if (Number.isNaN(usd) || usd < 0) {
          const error = new Error("priceUsd must be a non-negative number");
          error.statusCode = 400;
          throw error;
        }
        updates.priceUsd = Math.round(usd);
      }
    }
    if (payload.renewalPriceUsd !== undefined) {
      updates.renewalPriceUsd =
        payload.renewalPriceUsd === "" || payload.renewalPriceUsd === null
          ? null
          : Math.max(0, Math.round(Number(payload.renewalPriceUsd)));
    }
    if (payload.renewalLabelUsd !== undefined) {
      updates.renewalLabelUsd = payload.renewalLabelUsd ? String(payload.renewalLabelUsd).trim() : null;
    }
    if (payload.billingCycle !== undefined) {
      const validCycles = ["one-time", "yearly", "monthly", "per-unit", "per-request"];
      if (validCycles.includes(payload.billingCycle)) {
        updates.billingCycle = payload.billingCycle;
      }
    }
    if (payload.durationLabel !== undefined) {
      updates.durationLabel = payload.durationLabel ? String(payload.durationLabel).trim() : null;
    }
    if (payload.durationDaysMin !== undefined) {
      updates.durationDaysMin =
        payload.durationDaysMin === "" || payload.durationDaysMin === null
          ? null
          : Number(payload.durationDaysMin);
    }
    if (payload.durationDaysMax !== undefined) {
      updates.durationDaysMax =
        payload.durationDaysMax === "" || payload.durationDaysMax === null
          ? null
          : Number(payload.durationDaysMax);
    }
    if (payload.renewalPrice !== undefined) {
      updates.renewalPrice =
        payload.renewalPrice === "" || payload.renewalPrice === null
          ? null
          : Math.max(0, Math.round(Number(payload.renewalPrice)));
    }
    if (payload.renewalLabel !== undefined) {
      updates.renewalLabel = payload.renewalLabel ? String(payload.renewalLabel).trim() : null;
    }
    if (payload.deliverables !== undefined) {
      updates.deliverables = normalizeArray(payload.deliverables);
    }
    if (payload.keywords !== undefined) {
      updates.keywords = normalizeArray(payload.keywords);
    }
    if (payload.isActive !== undefined) {
      updates.isActive = Boolean(payload.isActive);
    }
    if (payload.sortOrder !== undefined) {
      updates.sortOrder = Number(payload.sortOrder) || 0;
    }

    await item.update(updates);
    invalidateCatalogueCache();
    return serializeItem(item);
  },

  "delete-CatalogueItem": async (id, force = false) => {
    const item = await CatalogueItem.findByPk(id, { paranoid: !force });
    if (!item) {
      const error = new Error(`Catalogue item '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await item.destroy({ force: Boolean(force) });
    invalidateCatalogueCache();
    return { deleted: true, id: item.id, code: item.code };
  },

  "import-CatalogueJson": async (payload = {}) => {
    const packages = Array.isArray(payload.packages) ? payload.packages : [];
    const addons = Array.isArray(payload.addons) ? payload.addons : [];

    if (packages.length === 0 && addons.length === 0) {
      const error = new Error("JSON payload must contain at least one item in 'packages' or 'addons'");
      error.statusCode = 400;
      throw error;
    }

    const combined = [
      ...packages.map((item) => ({ ...item, itemType: "package" })),
      ...addons.map((item) => ({ ...item, itemType: "addon" })),
    ];

    const t = await db.transaction();
    try {
      let createdCount = 0;
      let updatedCount = 0;

      for (const entry of combined) {
        const name = String(entry.name || "").trim();
        const code = slugifyCode(entry.code || name);
        if (!name || !code) continue;

        const price = Math.max(0, Math.round(Number(entry.price) || 0));
        const validCycles = ["one-time", "yearly", "monthly", "per-unit", "per-request"];
        const billingCycle = validCycles.includes(entry.billingCycle)
          ? entry.billingCycle
          : "one-time";

        const data = {
          code,
          itemType: entry.itemType,
          category: String(entry.category || "General").trim(),
          name,
          summary: entry.summary ? String(entry.summary).trim() : null,
          price,
          priceUsd:
            entry.priceUsd !== undefined && entry.priceUsd !== null
              ? Math.max(0, Math.round(Number(entry.priceUsd)))
              : null,
          billingCycle,
          durationLabel: entry.durationLabel ? String(entry.durationLabel).trim() : null,
          durationDaysMin: entry.durationDaysMin ?? null,
          durationDaysMax: entry.durationDaysMax ?? null,
          renewalPrice: entry.renewalPrice ?? null,
          renewalPriceUsd:
            entry.renewalPriceUsd !== undefined && entry.renewalPriceUsd !== null
              ? Math.max(0, Math.round(Number(entry.renewalPriceUsd)))
              : null,
          renewalLabel: entry.renewalLabel ? String(entry.renewalLabel).trim() : null,
          renewalLabelUsd: entry.renewalLabelUsd ? String(entry.renewalLabelUsd).trim() : null,
          deliverables: normalizeArray(entry.deliverables),
          keywords: normalizeArray(entry.keywords),
          isActive: entry.isActive !== undefined ? Boolean(entry.isActive) : true,
          sortOrder: Number(entry.sortOrder) || 0,
        };

        const existing = await CatalogueItem.findOne({
          where: { code },
          paranoid: false,
          transaction: t,
        });

        if (existing) {
          if (existing.deletedAt) await existing.restore({ transaction: t });
          await existing.update(data, { transaction: t });
          updatedCount += 1;
        } else {
          await CatalogueItem.create(data, { transaction: t });
          createdCount += 1;
        }
      }

      await t.commit();
      invalidateCatalogueCache();
      return {
        createdCount,
        updatedCount,
        totalProcessed: createdCount + updatedCount,
      };
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  "calculate-Estimate": async ({ brief = "", language = "id", currency = null } = {}) => {
    const cleanBrief = String(brief || "").trim();
    if (!cleanBrief) {
      const error = new Error("Project brief is required to calculate an estimate");
      error.statusCode = 400;
      throw error;
    }
    if (cleanBrief.length > MAX_BRIEF_LENGTH) {
      const error = new Error(`Project brief must not exceed ${MAX_BRIEF_LENGTH} characters`);
      error.statusCode = 400;
      throw error;
    }

    const meta = loadDefaultMeta();
    const isId = String(language).toLowerCase().startsWith("id");
    const activeCurrency =
      currency && ["IDR", "USD"].includes(String(currency).toUpperCase())
        ? String(currency).toUpperCase()
        : isId
          ? "IDR"
          : "USD";

    const cacheKey = makePromptCacheKey({
      brief: cleanBrief,
      language: isId ? "id" : "en",
      currency: activeCurrency,
    });
    const cachedResult = getCachedPromptResult(cacheKey);
    if (cachedResult) {
      return {
        ...cachedResult,
        cached: true,
      };
    }

    const { activePackages, activeAddons } = await getActiveCompactCatalogue();

    if (activePackages.length === 0) {
      const error = new Error("No active catalogue packages found in database");
      error.statusCode = 404;
      throw error;
    }

    // Try Hybrid AI code selection first; transparently fall back to deterministic keyword matching
    let aiRecommendation = null;
    try {
      aiRecommendation = await estimateAiService["recommend-FromBrief"]({
        brief: cleanBrief,
        language: isId ? "id" : "en",
        compactPackages: activePackages,
        compactAddons: activeAddons,
      });
    } catch {
      aiRecommendation = null;
    }

    let matchedPackage = null;
    let matchedAddons = [];
    let estimationSource = "deterministic";
    let aiNotes = null;

    if (aiRecommendation && aiRecommendation.packageCode) {
      const aiPkg = activePackages.find((p) => p.code === aiRecommendation.packageCode);
      if (aiPkg) {
        matchedPackage = aiPkg;
        matchedAddons = (aiRecommendation.addonCodes || [])
          .map((code) => activeAddons.find((a) => a.code === code))
          .filter(Boolean);
        estimationSource = "ai";
        if (aiRecommendation.rationale || (aiRecommendation.followUpQuestions || []).length > 0) {
          aiNotes = {
            rationale: aiRecommendation.rationale || null,
            followUpQuestions: aiRecommendation.followUpQuestions || [],
          };
        }
      }
    }

    if (!matchedPackage) {
      const normalized = cleanBrief.toLowerCase();
      const wantsWebOnly = /\b(website|landing page|landingpage|compro|company profile|web app|situs)\b/i.test(normalized);
      const wantsMobile =
        /\b(mobile app|mobile|android|ios|iphone|ipad|flutter|react native|play store|app store|aplikasi mobile|aplikasi hp)\b/i.test(
          normalized
        ) || (/\baplikasi\b/i.test(normalized) && !wantsWebOnly);
      const wantsBooking = /\b(booking|reservasi|appointment|jadwal|antrean|queue|slot)\b/i.test(normalized);
      const wantsLoyalty = /\b(loyalty|member|membership|poin|point|voucher|qr member)\b/i.test(normalized);
      const wantsFieldOps = /\b(absensi|gps|field|teknisi|sales visit|offline)\b/i.test(normalized);
      const wantsMarketplace = /\b(marketplace|multi-vendor|multi vendor|driver|kurir|tracking)\b/i.test(normalized);
      const wantsInventory = /\b(inventory|gudang|warehouse|stok|stock|sku|opname|purchase order)\b/i.test(normalized);
      const wantsHris = /\b(hris|hr|payroll|gaji|slip gaji|cuti|shift|karyawan)\b/i.test(normalized);
      const wantsFinance = /\b(finance|keuangan|invoice|cashflow|arus kas|laba rugi|reimbursement|akuntansi)\b/i.test(normalized);
      const wantsErp = /\b(erp|mini erp|sales order|surat jalan|multi divisi)\b/i.test(normalized);
      const wantsCms = /\b(cms|admin|panel admin|dinamis|dynamic|kelola sendiri|edit sendiri|dashboard|blog|artikel|berita)\b/i.test(normalized);
      const wantsEcommerce = /\b(toko online|online store|ecommerce|e-commerce|katalog|catalog|keranjang|cart|checkout|jualan|shop|store)\b/i.test(normalized);
      const wantsCorporate = /\b(korporat|corporate|enterprise|divisi|division|karier|career|lowongan|multi page|6-10)\b/i.test(normalized);
      const wantsCompanyProfile = /\b(company profile|compro|profil perusahaan|perusahaan|umkm|klinik|kontraktor|agency|studio|portfolio|portofolio)\b/i.test(normalized);

      let bestPackage = null;
      let bestScore = -999;

      for (const pkg of activePackages) {
        let score = 0;
        const keywords = Array.isArray(pkg.keywords) ? pkg.keywords : [];
        const isMobilePkg = String(pkg.category || "").toLowerCase() === "mobile app" || pkg.code.startsWith("mobile-");
        const isWebSystemPkg = String(pkg.category || "").toLowerCase() === "web system" || pkg.code.startsWith("web-system-");

        for (const kw of keywords) {
          const lowerKw = String(kw).toLowerCase().trim();
          if (lowerKw && normalized.includes(lowerKw)) {
            score += lowerKw.includes(" ") ? 4 : 2;
          }
        }

        if (normalized.includes(pkg.name.toLowerCase())) {
          score += 6;
        }

        if (wantsMobile) {
          score += isMobilePkg ? 12 : -6;
          if (isMobilePkg && wantsBooking && pkg.code.includes("booking")) score += 12;
          if (isMobilePkg && wantsLoyalty && pkg.code.includes("loyalty")) score += 12;
          if (isMobilePkg && wantsFieldOps && pkg.code.includes("field-ops")) score += 12;
          if (isMobilePkg && wantsEcommerce && pkg.code.includes("commerce")) score += 10;
          if (isMobilePkg && wantsMarketplace && pkg.code.includes("marketplace")) score += 12;
        } else {
          if (isMobilePkg) score -= 4;
          if (wantsErp && pkg.code.includes("erp")) score += 14;
          if (wantsInventory && pkg.code.includes("inventory")) score += 12;
          if (wantsHris && pkg.code.includes("hris")) score += 12;
          if (wantsFinance && pkg.code.includes("finance")) score += 12;
          if (!isWebSystemPkg) {
            const pkgIsCms = pkg.code.includes("cms") || pkg.name.toLowerCase().includes("cms");
            if (wantsCms && pkgIsCms) score += 4;
            if (!wantsCms && !pkgIsCms && !wantsEcommerce) score += 1;
            if (wantsEcommerce && pkg.code.includes("ecommerce")) score += 6;
            if (wantsCorporate && pkg.code.includes("corporate")) score += 4;
            if (wantsCompanyProfile && pkg.code.includes("company-profile")) score += 3;
          }
        }

        if (score > bestScore) {
          bestScore = score;
          bestPackage = pkg;
        }
      }

      matchedPackage = bestPackage || activePackages[0];

      for (const addon of activeAddons) {
        const keywords = Array.isArray(addon.keywords) ? addon.keywords : [];
        const matched = keywords.some((kw) => {
          const lowerKw = String(kw).toLowerCase().trim();
          return lowerKw && normalized.includes(lowerKw);
        });

        if (!matched) continue;

        if (addon.code === "addon-domain-com" && matchedAddons.some((a) => a.code === "addon-domain-hosting")) {
          continue;
        }
        if (addon.code === "addon-maintenance-static" && (matchedPackage.code.includes("cms") || matchedAddons.some((a) => a.code === "addon-maintenance-cms"))) {
          continue;
        }
        matchedAddons.push(addon);
      }
    }

    const terms = meta.terms;
    const idrToUsdRate = Number(meta.currencies?.idrToUsdRate) || 16000;

    const dpPercent = Number(terms.dpPercent) || 50;
    const finalPercent = Number(terms.finalPercent) || 50;

    // One-time total = matched package + one-time/yearly/per-unit add-ons mentioned
    const includedInTotalAddons = matchedAddons.filter(
      (a) => a.billingCycle === "one-time" || a.billingCycle === "yearly" || a.billingCycle === "per-unit"
    );
    const monthlyAddons = matchedAddons.filter((a) => a.billingCycle === "monthly");

    const pkgPrice = resolveItemPrice(matchedPackage, activeCurrency, idrToUsdRate);
    const addonsTotal = includedInTotalAddons.reduce(
      (sum, a) => sum + resolveItemPrice(a, activeCurrency, idrToUsdRate),
      0
    );
    const totalAmount = pkgPrice + addonsTotal;
    const dpAmount = Math.round((totalAmount * dpPercent) / 100);
    const finalAmount = totalAmount - dpAmount;

    const items = [
      {
        id: "01",
        code: matchedPackage.code,
        module: matchedPackage.name,
        type: "package",
        duration: matchedPackage.durationLabel || "-",
        price: pkgPrice,
        priceFormatted: formatMoney(pkgPrice, activeCurrency),
        billingCycle: matchedPackage.billingCycle,
        features: matchedPackage.deliverables.length > 0
          ? matchedPackage.deliverables
          : matchedPackage.summary
            ? [matchedPackage.summary]
            : [],
      },
      ...matchedAddons.map((addon, idx) => {
        const addonPrice = resolveItemPrice(addon, activeCurrency, idrToUsdRate);
        return {
          id: String(idx + 2).padStart(2, "0"),
          code: addon.code,
          module: `${addon.name}${addon.billingCycle !== "one-time" ? ` (${addon.billingCycle})` : ""}`,
          type: "addon",
          duration: addon.billingCycle === "monthly" ? "Monthly (optional)" : "Included in scope",
          price: addonPrice,
          priceFormatted: formatMoney(addonPrice, activeCurrency),
          billingCycle: addon.billingCycle,
          features: addon.summary ? [addon.summary] : [],
        };
      }),
    ];

    const renewalNote =
      activeCurrency === "USD"
        ? matchedPackage.renewalLabelUsd ||
          (matchedPackage.renewalPriceUsd ? `~${formatUsd(matchedPackage.renewalPriceUsd)}/year` : matchedPackage.renewalLabel || null)
        : matchedPackage.renewalLabel || null;

    const responsePayload = {
      brief: cleanBrief,
      currency: activeCurrency,
      language: isId ? "id" : "en",
      estimationSource,
      cached: false,
      aiNotes,
      matchedPackage: {
        id: matchedPackage.id,
        code: matchedPackage.code,
        name: matchedPackage.name,
        category: matchedPackage.category,
        price: pkgPrice,
        priceFormatted: formatMoney(pkgPrice, activeCurrency),
        renewalLabel: renewalNote,
        renewalPrice: activeCurrency === "USD" ? matchedPackage.renewalPriceUsd : matchedPackage.renewalPrice,
      },
      selectedAddons: matchedAddons.map((a) => {
        const ap = resolveItemPrice(a, activeCurrency, idrToUsdRate);
        return {
          id: a.id,
          code: a.code,
          name: a.name,
          price: ap,
          priceFormatted: formatMoney(ap, activeCurrency),
          billingCycle: a.billingCycle,
        };
      }),
      availableAddons: activeAddons.map((a) => {
        const ap = resolveItemPrice(a, activeCurrency, idrToUsdRate);
        return {
          id: a.id,
          code: a.code,
          name: a.name,
          category: a.category,
          summary: a.summary,
          price: ap,
          priceFormatted: formatMoney(ap, activeCurrency),
          billingCycle: a.billingCycle,
          selectedByDefault: matchedAddons.some((m) => m.code === a.code),
        };
      }),
      monthlyOptionalTotal: monthlyAddons.reduce(
        (s, a) => s + resolveItemPrice(a, activeCurrency, idrToUsdRate),
        0
      ),
      estimatedTimeline: matchedPackage.durationLabel || (isId ? "1-2 Minggu" : "1-2 Weeks"),
      totalAmount,
      dpAmount,
      finalAmount,
      dpPercent,
      finalPercent,
      totalCost: formatMoney(totalAmount, activeCurrency),
      dpCost: formatMoney(dpAmount, activeCurrency),
      finalCost: formatMoney(finalAmount, activeCurrency),
      renewalNote,
      terms,
      items,
    };

    setCachedPromptResult(cacheKey, responsePayload);
    return responsePayload;
  },
};

module.exports = catalogueService;
