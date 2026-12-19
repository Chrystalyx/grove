const assert = require("node:assert");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { db, Workspace, User, Task, TaskComment } = require("../models");
const emailService = require("../services/emailService");
const taskService = require("../services/taskService");
const { processExpiredOnHoldTasks } = require("../services/taskHoldScheduler");

async function runTicketWorkflowTests() {
  console.log("=== GROVE TICKET WORKFLOW & EMAIL TEST SUITE ===");
  await db.authenticate();

  const sentEmails = [];
  let createdWorkspaceId = null;
  let createdTaskId = null;

  try {
    // 1. Template rendering & XSS escaping
    console.log("[1/5] Verifying Gmail email template rendering & HTML escaping...");
    const tpl = emailService["build-TicketAssignedTemplate"]({
      ticket: {
        id: "abc-123",
        ticketNumber: "REQ-0042",
        title: "Fix <script>alert(1)</script> checkout bug",
        description: "Repro: click <b>pay</b> twice",
        ticketType: "incident",
        priority: "urgent",
        status: "todo",
        category: "Bug Fix",
        requesterName: "Client A",
        workspace: { name: "Grove Core" },
      },
      assignee: { name: "Engineer One", email: "eng@example.com" },
      assignedBy: { name: "Super Admin" },
    });
    assert.ok(tpl.subject.includes("#REQ-0042"));
    assert.ok(!tpl.html.includes("<script>"), "HTML email must escape <script> tags");
    assert.ok(tpl.html.includes("&lt;script&gt;"));
    assert.ok(tpl.text.includes("Grove Core"));
    assert.ok(tpl.text.includes("workspaceId="), "Email CTA link must include workspaceId");
    assert.ok(tpl.text.includes("ticketId=abc-123"), "Email CTA link must include ticketId");
    console.log("✓ Template rendering, XSS escaping, and deep-link URL verified.");

    // 2. Unconfigured SMTP returns cleanly without throwing
    console.log("[2/5] Verifying graceful behavior when SMTP is not configured...");
    const prevPass = process.env.SMTP_PASS;
    process.env.SMTP_PASS = "";
    emailService["reset-Transporter"]();
    const skippedRes = await emailService["send-TicketAssignedEmail"]({
      ticket: { ticketNumber: "REQ-0001", title: "Test" },
      assignee: { name: "Test", email: "test@example.com" },
    });
    assert.strictEqual(skippedRes.sent, false);
    assert.strictEqual(skippedRes.reason, "smtp_not_configured");
    if (prevPass !== undefined) process.env.SMTP_PASS = prevPass;
    console.log("✓ Unconfigured SMTP handled gracefully.");

    // 3. Mocked transporter for assignment trigger checks
    console.log("[3/5] Verifying email triggers on create/reassign and skips unrelated edits...");
    emailService["set-CustomTransporter"]({
      sendMail: async (mailOptions) => {
        sentEmails.push(mailOptions);
        return { messageId: `mock-${sentEmails.length}` };
      },
    });

    const user = await User.findOne({ where: { username: "dappkon" } });
    assert.ok(user && user.email, "Seeded superadmin dappkon with email must exist");

    const ws = await Workspace.create({
      name: "Workflow E2E Workspace",
      description: "Temporary workspace for workflow tests",
      category: "Testing",
      color: "#10b981",
      tier: "standard",
      billingAmount: 0,
    });
    createdWorkspaceId = ws.id;

    // 4. Strict On-Hold validation (HTTP 400 on missing fields or past date)
    console.log("[4/5] Verifying strict On-Hold validation...");
    await assert.rejects(
      () =>
        taskService["create-Task"]({
          workspaceId: ws.id,
          title: "Invalid hold ticket",
          status: "on-hold",
        }),
      (err) => err.statusCode === 400
    );

    await assert.rejects(
      () =>
        taskService["create-Task"]({
          workspaceId: ws.id,
          title: "Past hold ticket",
          status: "on-hold",
          onHoldReason: "Waiting",
          onHoldUntil: new Date(Date.now() - 60000).toISOString(),
          onHoldNextStatus: "in-progress",
        }),
      (err) => err.statusCode === 400
    );

    const createdTask = await taskService["create-Task"]({
      workspaceId: ws.id,
      title: "Scheduled hold verification ticket",
      ticketType: "service-request",
      priority: "high",
      assigneeId: user.id,
      assignedBy: { name: "QA Runner" },
    });
    createdTaskId = createdTask.id;

    await new Promise((r) => setTimeout(r, 150));
    assert.strictEqual(sentEmails.length, 1, "Email must be sent when ticket is created with assignee");
    assert.strictEqual(sentEmails[0].to, user.email);

    // Unrelated update must NOT trigger another email
    await taskService["update-Task"](createdTask.id, {
      title: "Scheduled hold verification ticket (renamed)",
      assignedBy: { name: "QA Runner" },
    });
    await new Promise((r) => setTimeout(r, 100));
    assert.strictEqual(sentEmails.length, 1, "Email must NOT re-send on unrelated edits");

    // Move to on-hold with valid future expiry
    const futureExpiry = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    await taskService["update-TaskReorder"]({
      taskId: createdTask.id,
      targetStatus: "on-hold",
      targetIndex: 0,
      onHoldReason: "Waiting for client credentials",
      onHoldUntil: futureExpiry,
      onHoldNextStatus: "in-progress",
    });

    const heldTask = await Task.findByPk(createdTask.id);
    assert.strictEqual(heldTask.status, "on-hold");
    assert.strictEqual(heldTask.onHoldReason, "Waiting for client credentials");
    assert.strictEqual(heldTask.onHoldNextStatus, "in-progress");
    console.log("✓ On-Hold strict validation & persistence verified.");

    // 5. Simulate expiry and invoke scheduler
    console.log("[5/5] Verifying automatic transition when onHoldUntil expires...");
    await heldTask.update({
      onHoldUntil: new Date(Date.now() - 1000),
    });

    const result = await processExpiredOnHoldTasks(new Date());
    assert.ok(result.taskIds.includes(createdTask.id), "Scheduler must pick up expired hold ticket");

    const resumedTask = await Task.findByPk(createdTask.id);
    assert.strictEqual(resumedTask.status, "in-progress", "Ticket must auto-transition to in-progress");
    assert.strictEqual(resumedTask.onHoldUntil, null);
    assert.strictEqual(resumedTask.onHoldNextStatus, null);
    assert.strictEqual(resumedTask.onHoldReason, null);

    const auditComments = await TaskComment.findAll({ where: { taskId: createdTask.id } });
    assert.ok(
      auditComments.some((c) => c.content.includes("[Auto-Transition]")),
      "Scheduler must append auto-transition audit comment"
    );
    console.log("✓ Auto-transition scheduler and audit comment verified.");

    // 6. Auto-archive on Resolve & Restore back to Open
    await taskService["update-TaskReorder"]({
      taskId: createdTask.id,
      targetStatus: "completed",
      targetIndex: 0,
    });
    const archivedList = await taskService["read-TaskList"]({
      workspaceId: ws.id,
      archived: "true",
    });
    assert.ok(archivedList.some((t) => t.id === createdTask.id && t.archivedAt), "Resolved ticket must appear in archived list");

    const activeList = await taskService["read-TaskList"]({
      workspaceId: ws.id,
      archived: "false",
    });
    assert.ok(!activeList.some((t) => t.id === createdTask.id), "Resolved ticket must be hidden from active board");

    await taskService["update-TaskReorder"]({
      taskId: createdTask.id,
      targetStatus: "todo",
      targetIndex: 0,
    });
    const restoredTask = await Task.findByPk(createdTask.id);
    assert.strictEqual(restoredTask.archivedAt, null, "Restored ticket must clear archivedAt");
    assert.strictEqual(restoredTask.status, "todo");
    console.log("✓ Auto-archive on resolve and restore to open verified.");

    console.log("\n=========================================================");
    console.log("🎉 ALL TICKET WORKFLOW & EMAIL TESTS PASSED 100%");
    console.log("=========================================================\n");
  } finally {
    emailService["reset-Transporter"]();
    if (createdTaskId) {
      await TaskComment.destroy({ where: { taskId: createdTaskId } });
      await Task.destroy({ where: { id: createdTaskId }, force: true });
    }
    if (createdWorkspaceId) {
      await Workspace.destroy({ where: { id: createdWorkspaceId }, force: true });
    }
  }
}

runTicketWorkflowTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Ticket Workflow Test Failed:", err);
    process.exit(1);
  });
