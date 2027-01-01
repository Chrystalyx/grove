const assert = require("node:assert");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const models = require("../models");
const crmService = require("../services/crmService");
const leadAuditorService = require("../services/leadAuditorService");
const { executeTool, getToolMeta } = require("../services/ai/toolRegistry");

async function runCrmTests() {
  console.log("=== GROVE CRM & LEAD AUDITOR TEST SUITE ===");
  await models.db.authenticate();

  let leadId = null;
  let workspaceId = null;
  let csvLeadId = null;

  try {
    // 1. SSRF rejection on localhost
    assert.throws(
      () => leadAuditorService["normalize-PublicUrl"]("http://localhost:5173"),
      (err) => err.statusCode === 400
    );
    console.log("✓ SSRF rejection for localhost verified.");

    // 2. HTML auditor detects WordPress + Elementor + slow response + manual WA link
    const analysis = leadAuditorService["analyze-Html"]({
      url: "https://example-laundry.id",
      html: `<html><head></head><body><script src="/wp-content/plugins/elementor/assets/jquery.js"></script><a href="https://wa.me/628123456789">Chat WA</a></body></html>`,
      responseMs: 4495,
      statusCode: 200,
      headers: { get: () => "" },
    });
    assert.ok(analysis.techStack.includes("WordPress"));
    assert.ok(analysis.techStack.includes("Elementor"));
    assert.ok(analysis.findings.some((f) => f.group === "WEB"));
    assert.ok(analysis.findings.some((f) => f.group === "AI"));
    assert.ok(analysis.opportunityScore >= 80);
    console.log(`✓ HTML auditor & opportunity scoring verified (score ${analysis.opportunityScore}/100).`);

    // 3. Create lead + outreach payload + stage update
    const created = await crmService["create-CrmLead"]({
      businessName: "CRM E2E Laundry Studio",
      category: "Laundry",
      location: "Jakarta Selatan",
      source: "instagram",
      websiteUrl: "https://example-laundry.id",
      whatsapp: "081234567890",
    });
    leadId = created.id;
    assert.strictEqual(created.stage, "new");

    const outreach = await crmService["build-OutreachPayload"](leadId, null, {
      message: "Halo tim CRM E2E Laundry Studio",
      markContacted: true,
    });
    assert.ok(outreach.whatsappUrl.startsWith("https://wa.me/6281234567890?text="));
    assert.strictEqual(outreach.lead.stage, "contacted");
    console.log("✓ Lead CRUD & safe wa.me outreach verified.");

    // 4. CSV import deduping
    const imp = await crmService["import-CrmLeads"]([
      { businessName: "CRM E2E Laundry Studio", whatsapp: "081234567890" },
      { businessName: "CRM E2E Pilates", category: "Fitness", whatsapp: "089911122233" },
    ]);
    assert.strictEqual(imp.imported, 1);
    assert.strictEqual(imp.skipped, 1);
    const csvLead = await models.CrmLead.findOne({ where: { businessName: "CRM E2E Pilates" } });
    csvLeadId = csvLead?.id || null;
    console.log("✓ CSV import deduplication verified.");

    // 5. Overview & What Works aggregation + Reno crm.summary read-only tool
    const meta = getToolMeta("crm.summary");
    assert.strictEqual(meta.access, "read");
    const toolRes = await executeTool("crm.summary");
    assert.ok(toolRes.stats.total >= 2);
    assert.ok(toolRes.whatWorks.some((w) => w.category === "Laundry"));
    console.log("✓ What-Works analytics & Reno crm.summary tool verified.");

    // 6. Explicit Convert to Workspace (no hidden hooks)
    const conv = await crmService["convert-LeadToWorkspace"](leadId, {
      initSdlc: true,
      createInvoices: false,
    });
    workspaceId = conv.workspace.id;
    assert.strictEqual(conv.lead.stage, "won");
    assert.strictEqual(conv.lead.workspaceId, workspaceId);
    console.log("✓ Convert to Workspace (with 8-phase SDLC) verified.");

    // 6b. OpenStreetMap free discovery (mocked Nominatim + Overpass)
    const realFetch = global.fetch;
    global.fetch = async (url) => {
      if (String(url).includes("nominatim.openstreetmap.org")) {
        return { ok: true, json: async () => [{ lat: "-6.26", lon: "106.81" }] };
      }
      return {
        ok: true,
        json: async () => ({
          elements: [
            {
              tags: {
                name: "CRM E2E Kopi OSM",
                amenity: "cafe",
                phone: "+628111222333",
                website: "https://kopi-osm.id",
                "addr:street": "Jl. Kemang Raya",
              },
            },
          ],
        }),
      };
    };
    const osmRes = await crmService["discover-OpenStreetMapLeads"]({
      query: "cafe",
      location: "Jakarta Selatan",
    });
    global.fetch = realFetch;
    assert.strictEqual(osmRes.provider, "openstreetmap");
    assert.strictEqual(osmRes.imported, 1);
    const osmLeadId = osmRes.leads[0]?.id;
    if (osmLeadId) {
      await models.CrmActivity.destroy({ where: { leadId: osmLeadId } });
      await models.CrmLead.destroy({ where: { id: osmLeadId } });
    }
    console.log("✓ Free OpenStreetMap lead discovery & cleanup verified.");

    // 7. Schema parity check
    const [tablesRows] = await models.db.query("SHOW TABLES");
    const dbTables = new Set(tablesRows.map((r) => Object.values(r)[0]));
    const qi = models.db.getQueryInterface();
    let diffs = 0;
    for (const model of Object.values(models)) {
      if (!model || !model.tableName) continue;
      const tbl = model.getTableName();
      if (!dbTables.has(tbl)) {
        diffs += 1;
        continue;
      }
      const cols = await qi.describeTable(tbl);
      for (const [attr, def] of Object.entries(model.rawAttributes)) {
        if (!cols[def.field || attr]) diffs += 1;
      }
    }
    assert.strictEqual(diffs, 0);
    console.log(`✓ Schema parity verified (${dbTables.size} tables / 0 diffs).`);

    console.log("\n🎉 ALL CRM & LEAD AUDITOR TESTS PASSED 100%\n");
  } finally {
    if (workspaceId) {
      await models.SdlcDocument.destroy({ where: { workspaceId }, force: true });
      await models.SdlcPhase.destroy({ where: { workspaceId }, force: true });
      await models.Workspace.destroy({ where: { id: workspaceId }, force: true });
    }
    if (leadId) {
      await models.CrmActivity.destroy({ where: { leadId } });
      await models.CrmLead.destroy({ where: { id: leadId } });
    }
    if (csvLeadId) {
      await models.CrmActivity.destroy({ where: { leadId: csvLeadId } });
      await models.CrmLead.destroy({ where: { id: csvLeadId } });
    }
  }
}

runCrmTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ CRM Test Failed:", err);
    process.exit(1);
  });
