const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { db, CatalogueItem } = require("../models");

const CATALOGUE_JSON_PATH = path.join(__dirname, "../data/cataloguePricelist.json");

async function seedCatalogue() {
  try {
    await db.authenticate();
    console.log("[SeedCatalogue] Connected to MySQL database.");

    await CatalogueItem.sync({ alter: true });
    console.log("[SeedCatalogue] Synchronized 'catalogue_items' table.");

    const raw = fs.readFileSync(CATALOGUE_JSON_PATH, "utf8");
    const parsed = JSON.parse(raw);

    const packages = Array.isArray(parsed.packages) ? parsed.packages : [];
    const addons = Array.isArray(parsed.addons) ? parsed.addons : [];
    const combined = [
      ...packages.map((item) => ({ ...item, itemType: "package" })),
      ...addons.map((item) => ({ ...item, itemType: "addon" })),
    ];

    let createdCount = 0;
    let updatedCount = 0;

    for (const item of combined) {
      const payload = {
        code: String(item.code).trim(),
        itemType: item.itemType,
        category: item.category || "General",
        name: String(item.name).trim(),
        summary: item.summary || null,
        price: Math.max(0, Number(item.price) || 0),
        priceUsd:
          item.priceUsd !== undefined && item.priceUsd !== null
            ? Math.max(0, Math.round(Number(item.priceUsd)))
            : null,
        billingCycle: item.billingCycle || "one-time",
        durationLabel: item.durationLabel || null,
        durationDaysMin: item.durationDaysMin ?? null,
        durationDaysMax: item.durationDaysMax ?? null,
        renewalPrice: item.renewalPrice ?? null,
        renewalPriceUsd:
          item.renewalPriceUsd !== undefined && item.renewalPriceUsd !== null
            ? Math.max(0, Math.round(Number(item.renewalPriceUsd)))
            : null,
        renewalLabel: item.renewalLabel || null,
        renewalLabelUsd: item.renewalLabelUsd || null,
        deliverables: Array.isArray(item.deliverables) ? item.deliverables : [],
        keywords: Array.isArray(item.keywords) ? item.keywords : [],
        isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
        sortOrder: Number(item.sortOrder) || 0,
      };

      const existing = await CatalogueItem.findOne({
        where: { code: payload.code },
        paranoid: false,
      });

      if (existing) {
        if (existing.deletedAt) {
          await existing.restore();
        }
        await existing.update(payload);
        updatedCount += 1;
      } else {
        await CatalogueItem.create(payload);
        createdCount += 1;
      }
    }

    console.log(
      `[SeedCatalogue] Done. Created: ${createdCount}, Updated: ${updatedCount}, Total: ${combined.length}`
    );
    process.exit(0);
  } catch (err) {
    console.error("[SeedCatalogue] Failed:", err);
    process.exit(1);
  }
}

if (require.main === module) {
  seedCatalogue();
}

module.exports = seedCatalogue;
