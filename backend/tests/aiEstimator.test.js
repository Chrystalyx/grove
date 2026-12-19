const assert = require("node:assert");
const http = require("node:http");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const app = require("../server");
const { db } = require("../models");
const catalogueService = require("../services/catalogueService");
const estimateAiService = require("../services/ai/estimateAiService");

async function runAiEstimatorTests() {
  console.log("=== GROVE HYBRID AI ESTIMATOR TEST SUITE ===");
  await db.authenticate();

  try {
    // 1. Brief length > 450 chars rejected with HTTP 400
    console.log("[1/5] Verifying 450-character brief cap...");
    await assert.rejects(
      () => catalogueService["calculate-Estimate"]({ brief: "a".repeat(451), language: "en" }),
      (err) => err.statusCode === 400
    );
    console.log("✓ Briefs over 450 chars rejected with HTTP 400.");

    // 2. Hybrid AI valid selection + deterministic MySQL pricing + SHA-256 prompt cache
    console.log("[2/5] Verifying Hybrid AI code selection, MySQL math, and SHA-256 cache...");
    let aiCalls = 0;
    estimateAiService["set-CustomCompleter"](async () => {
      aiCalls += 1;
      return {
        message: {
          content: JSON.stringify({
            packageCode: "corporate-website-cms",
            addonCodes: ["addon-payment-gateway", "hallucinated-fake-code"],
            rationale: "A CMS corporate portal fits your multi-division news workflow.",
            followUpQuestions: ["Do you need multi-language support?"],
          }),
        },
      };
    });

    const first = await catalogueService["calculate-Estimate"]({
      brief: "Portal perusahaan multi divisi dengan berita dan pembayaran online",
      language: "id",
    });
    assert.strictEqual(first.estimationSource, "ai");
    assert.strictEqual(first.cached, false);
    assert.strictEqual(first.matchedPackage.code, "corporate-website-cms");
    assert.strictEqual(first.selectedAddons.length, 1, "Hallucinated addon code must be stripped");
    assert.strictEqual(first.selectedAddons[0].code, "addon-payment-gateway");
    assert.strictEqual(first.totalAmount, 11500000, "MySQL math must be Rp 10,000,000 + Rp 1,500,000");
    assert.ok(first.aiNotes && first.aiNotes.rationale);
    assert.strictEqual(aiCalls, 1);

    // Second identical call must hit SHA-256 cache (0 additional AI calls)
    const second = await catalogueService["calculate-Estimate"]({
      brief: "Portal perusahaan multi divisi dengan berita dan pembayaran online",
      language: "id",
    });
    assert.strictEqual(second.cached, true);
    assert.strictEqual(second.totalAmount, 11500000);
    assert.strictEqual(aiCalls, 1, "Cached estimate must spend 0 LLM tokens");
    console.log("✓ Hybrid AI validation, MySQL math, and SHA-256 cache verified.");

    // 3. Offline / invalid AI response gracefully falls back to deterministic matcher
    console.log("[3/5] Verifying seamless fallback when AI is offline...");
    estimateAiService["set-CustomCompleter"](async () => {
      throw new Error("9Router offline");
    });

    const fallback = await catalogueService["calculate-Estimate"]({
      brief: "online store product catalog with payment gateway fallback test",
      language: "en",
    });
    assert.strictEqual(fallback.estimationSource, "deterministic");
    assert.strictEqual(fallback.currency, "USD");
    assert.strictEqual(fallback.matchedPackage.code, "ecommerce-catalog");
    assert.strictEqual(fallback.totalAmount, 535);
    assert.strictEqual(fallback.aiNotes, null);
    console.log("✓ Offline fallback to deterministic USD matcher verified.");

    // 4. Hallucinated package code falls back cleanly
    console.log("[4/5] Verifying hallucinated packageCode triggers safe fallback...");
    estimateAiService["set-CustomCompleter"](async () => ({
      message: { content: JSON.stringify({ packageCode: "not-in-mysql", addonCodes: [] }) },
    }));

    const hallucinated = await catalogueService["calculate-Estimate"]({
      brief: "simple static landing page for promo ad campaign",
      language: "en",
    });
    assert.strictEqual(hallucinated.estimationSource, "deterministic");
    assert.strictEqual(hallucinated.matchedPackage.code, "landing-page-static");
    assert.strictEqual(
      hallucinated.totalAmount,
      hallucinated.matchedPackage.price +
        hallucinated.selectedAddons
          .filter((a) => ["one-time", "yearly", "per-unit"].includes(a.billingCycle))
          .reduce((s, a) => s + a.price, 0)
    );
    console.log("✓ Hallucinated package code safely rejected.");

    // 5. Rate limiter: 5 requests/min/IP enforced on POST /api/catalogue/estimate
    console.log("[5/5] Verifying strict 5 req/min/IP rate limiter on HTTP route...");
    estimateAiService["set-CustomCompleter"](async () => {
      throw new Error("skip AI");
    });
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    try {
      const statuses = [];
      for (let i = 0; i < 6; i++) {
        const res = await fetch(`http://127.0.0.1:${port}/api/catalogue/estimate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ brief: `landing page rate limit test ${i}`, language: "en" }),
        });
        statuses.push(res.status);
      }
      assert.deepStrictEqual(statuses.slice(0, 5), [200, 200, 200, 200, 200]);
      assert.strictEqual(statuses[5], 429, "6th request within 1 minute must return HTTP 429");
      console.log("✓ Strict 5 req/min/IP rate limiter verified (HTTP 429 on 6th request).");
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }

    console.log("\n=========================================================");
    console.log("🎉 ALL HYBRID AI ESTIMATOR TESTS PASSED 100%");
    console.log("=========================================================\n");
  } finally {
    estimateAiService["reset-CustomCompleter"]();
  }
}

runAiEstimatorTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Hybrid AI Estimator Test Failed:", err);
    process.exit(1);
  });
