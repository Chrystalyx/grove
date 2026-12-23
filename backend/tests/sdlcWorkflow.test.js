const assert = require("node:assert");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const {
  db,
  Workspace,
  User,
  CalendarEvent,
  Project,
  Blog,
  SdlcPhase,
  SdlcDocument,
} = require("../models");
const sdlcService = require("../services/sdlcService");

async function runSdlcWorkflowTests() {
  console.log("=== GROVE FULL SDLC WORKSPACE TEST SUITE ===");
  await db.authenticate();

  let workspaceId = null;
  let calendarEventId = null;
  let draftedProjectId = null;
  let draftedBlogId = null;

  try {
    const user = await User.findOne({ where: { username: "dappkon" } });
    const ws = await Workspace.create({
      name: "SDLC E2E Client Workspace",
      description: "Temporary workspace verifying 8-phase SDLC documentation",
      category: "Enterprise",
      color: "#10b981",
      tier: "standard",
      billingAmount: 0,
    });
    workspaceId = ws.id;

    // 1. Uninitialized state returns empty cleanly (Zero Hidden Hooks)
    const beforeInit = await sdlcService["read-WorkspaceSdlc"](workspaceId);
    assert.strictEqual(beforeInit.initialized, false);
    assert.strictEqual(beforeInit.phases.length, 0);
    console.log("✓ Uninitialized workspace has zero hidden SDLC rows.");

    // 2. Explicit initialization creates 8 phases + starter docs across all 3 tracks
    const initialized = await sdlcService["initialize-WorkspaceSdlc"](workspaceId, user?.id || null);
    assert.strictEqual(initialized.initialized, true);
    assert.strictEqual(initialized.phases.length, 8);
    assert.ok(initialized.summary.byTrack.technical > 0);
    assert.ok(initialized.summary.byTrack["non-technical"] > 0);
    assert.ok(initialized.summary.byTrack["non-it"] > 0);
    console.log("✓ Explicit initialization created 8 phases across Technical, Non-Technical & Non-IT tracks.");

    // 3. Duplicate initialization rejected with HTTP 409
    await assert.rejects(
      () => sdlcService["initialize-WorkspaceSdlc"](workspaceId, user?.id || null),
      (err) => err.statusCode === 409
    );
    console.log("✓ Duplicate initialization rejected with HTTP 409.");

    // 4. Phase update stamps completedAt & signOffAt
    const phase1 = initialized.phases[0];
    const updatedPhase = await sdlcService["update-SdlcPhase"](phase1.id, {
      status: "completed",
      signOffBy: "Client Director",
      summaryNotes: "DP 50% settled and SPK signed.",
    });
    assert.strictEqual(updatedPhase.status, "completed");
    assert.ok(updatedPhase.completedAt);
    assert.strictEqual(updatedPhase.signOffBy, "Client Director");
    assert.ok(updatedPhase.signOffAt);
    console.log("✓ Phase completion and sign-off timestamps verified.");

    // 5. Document CRUD (Technical link + approval)
    const phase4 = initialized.phases[3];
    const createdDoc = await sdlcService["create-SdlcDocument"](phase4.id, {
      title: "Production API Architecture Spec",
      track: "technical",
      docType: "link",
      externalUrl: "https://example.com/api-spec",
      content: "REST API specification for client portal.",
      status: "in-review",
    });
    assert.strictEqual(createdDoc.track, "technical");

    const approvedDoc = await sdlcService["update-SdlcDocument"](createdDoc.id, {
      status: "approved",
    });
    assert.strictEqual(approvedDoc.status, "approved");

    // 6. Verify live telemetry, timeline & health scores
    assert.ok(initialized.tasksTelemetry && typeof initialized.tasksTelemetry.total === "number");
    assert.strictEqual(initialized.timeline.length, 8);
    assert.strictEqual(initialized.healthScores.length, 6);
    console.log("✓ Live telemetry, Gantt timeline & 6-axis health scores verified.");

    // 7. Phase metrics JSON persistence (Risk Matrix, MoSCoW, Pipeline, Monitoring)
    const phaseWithMetrics = await sdlcService["update-SdlcPhase"](phase1.id, {
      targetDate: "2026-12-31",
      metrics: {
        risks: [{ id: "r1", title: "Scope creep", probability: 2, impact: 3 }],
        moscow: [{ id: "m1", title: "SSO Login", priority: "must" }],
      },
    });
    assert.strictEqual(phaseWithMetrics.metrics.risks.length, 1);
    assert.strictEqual(phaseWithMetrics.metrics.moscow.length, 1);
    console.log("✓ Phase metrics JSON persistence verified.");

    // 8. Sync Phase Target Date to Admin Calendar
    const calEvent = await sdlcService["sync-PhaseToCalendar"](phase1.id, user?.id || null);
    calendarEventId = calEvent.id;
    assert.strictEqual(calEvent.workspaceId, workspaceId);
    assert.strictEqual(calEvent.sdlcPhaseId, phase1.id);
    assert.strictEqual(calEvent.date, "2026-12-31");
    console.log("✓ Phase milestone sync to Calendar verified.");

    // 9. Global SDLC Overview aggregates across modules
    const globalOverview = await sdlcService["read-GlobalSdlcOverview"]();
    assert.ok(globalOverview.activeSdlcWorkspaces >= 1);
    assert.ok(typeof globalOverview.activeTickets === "number");
    assert.ok(Array.isArray(globalOverview.upcomingMilestones));
    console.log("✓ Global SDLC overview aggregation verified.");

    // 10. Phase 8 Post-Launch Draft Project & Blog bridges
    const draftedProject = await sdlcService["draft-ProjectFromSdlc"](workspaceId);
    draftedProjectId = draftedProject.id;
    assert.strictEqual(draftedProject.status, "draft");
    assert.strictEqual(draftedProject.title, "SDLC E2E Client Workspace");

    const draftedBlog = await sdlcService["draft-BlogFromSdlc"](workspaceId, user || null);
    draftedBlogId = draftedBlog.id;
    assert.strictEqual(draftedBlog.status, "draft");
    assert.ok(draftedBlog.title.includes("SDLC E2E Client Workspace"));
    console.log("✓ Phase 8 draft Project & Blog publishing bridges verified.");

    // 11. Export Markdown dossier contains workspace, phases, sign-off & doc
    const exported = await sdlcService["export-WorkspaceSdlcMarkdown"](workspaceId);
    assert.ok(exported.filename.endsWith(".md"));
    assert.ok(exported.markdown.includes("SDLC E2E Client Workspace"));
    assert.ok(exported.markdown.includes("Phase 1: Deal, Legal & Kickoff"));
    assert.ok(exported.markdown.includes("Client Director"));
    assert.ok(exported.markdown.includes("Production API Architecture Spec"));
    console.log("✓ Markdown dossier export verified.");

    await sdlcService["delete-SdlcDocument"](createdDoc.id, true);
    console.log("✓ Document deletion verified.");

    console.log("\n=========================================================");
    console.log("🎉 ALL FULL SDLC WORKSPACE TESTS PASSED 100%");
    console.log("=========================================================\n");
  } finally {
    if (calendarEventId) {
      await CalendarEvent.destroy({ where: { id: calendarEventId }, force: true });
    }
    if (draftedProjectId) {
      await Project.destroy({ where: { id: draftedProjectId }, force: true });
    }
    if (draftedBlogId) {
      await Blog.destroy({ where: { id: draftedBlogId }, force: true });
    }
    if (workspaceId) {
      await SdlcDocument.destroy({ where: { workspaceId }, force: true });
      await SdlcPhase.destroy({ where: { workspaceId }, force: true });
      await Workspace.destroy({ where: { id: workspaceId }, force: true });
    }
  }
}

runSdlcWorkflowTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ SDLC Workflow Test Failed:", err);
    process.exit(1);
  });
