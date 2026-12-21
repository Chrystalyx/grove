const { Op } = require("sequelize");
const {
  db,
  Workspace,
  User,
  Invoice,
  Task,
  CalendarEvent,
  Project,
  Blog,
  SdlcPhase,
  SdlcDocument,
} = require("../models");
const { SDLC_PHASE_TEMPLATE } = require("../data/sdlcTemplate");

const VALID_PHASE_STATUSES = ["not-started", "in-progress", "blocked", "completed"];
const VALID_TRACKS = ["technical", "non-technical", "non-it"];
const VALID_DOC_TYPES = ["document", "checklist", "link", "signoff"];
const VALID_DOC_STATUSES = ["draft", "in-review", "approved"];

function slugify(text) {
  return String(text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function buildHealthScores({
  phases,
  allDocs,
  invoicesSummary,
  tasksTelemetry,
}) {
  const totalPhases = phases.length || 1;
  const completedPhases = phases.filter((p) => p.status === "completed").length;
  const signedOffPhases = phases.filter((p) => Boolean(p.signOffBy)).length;

  const docsApprovedScore =
    allDocs.length > 0
      ? Math.round((allDocs.filter((d) => d.status === "approved").length / allDocs.length) * 100)
      : 0;

  const paymentsScore =
    invoicesSummary.totalBilled > 0
      ? Math.round((invoicesSummary.totalPaid / invoicesSummary.totalBilled) * 100)
      : 0;

  const ticketVelocityScore =
    tasksTelemetry.total > 0
      ? Math.round((tasksTelemetry.resolved / tasksTelemetry.total) * 100)
      : 0;

  const slaScore =
    tasksTelemetry.activeCount > 0
      ? Math.max(
          0,
          Math.round(
            ((tasksTelemetry.activeCount - tasksTelemetry.overdueSlaCount) /
              tasksTelemetry.activeCount) *
              100
          )
        )
      : 100;

  return [
    { metric: "Phases", score: Math.round((completedPhases / totalPhases) * 100), fullMark: 100 },
    { metric: "Docs Approved", score: docsApprovedScore, fullMark: 100 },
    { metric: "Payments", score: paymentsScore, fullMark: 100 },
    { metric: "Tickets", score: ticketVelocityScore, fullMark: 100 },
    { metric: "SLA Health", score: slaScore, fullMark: 100 },
    { metric: "Sign-Offs", score: Math.round((signedOffPhases / totalPhases) * 100), fullMark: 100 },
  ];
}

const sdlcService = {
  "read-WorkspaceSdlc": async (workspaceId) => {
    const workspace = await Workspace.findByPk(workspaceId, {
      attributes: ["id", "name", "description", "category", "plan", "billingAmount"],
    });
    if (!workspace) {
      const error = new Error(`Workspace '${workspaceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const phases = await SdlcPhase.findAll({
      where: { workspaceId },
      order: [
        ["phase_number", "ASC"],
        [{ model: SdlcDocument, as: "documents" }, "sort_order", "ASC"],
        [{ model: SdlcDocument, as: "documents" }, "created_at", "ASC"],
      ],
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "name", "email", "avatar"],
        },
        {
          model: SdlcDocument,
          as: "documents",
          include: [
            {
              model: User,
              as: "owner",
              attributes: ["id", "username", "name", "email", "avatar"],
            },
          ],
        },
      ],
    });

    const invoices = await Invoice.findAll({
      where: { workspaceId },
      attributes: ["id", "client", "service", "amount", "status", "issueDate", "dueDate"],
      order: [["issue_date", "ASC"]],
    });

    const tasks = await Task.findAll({
      where: { workspaceId },
      order: [["updated_at", "DESC"]],
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "username", "name", "email", "avatar"],
        },
      ],
    });

    const nowMs = Date.now();
    const activeTasks = tasks.filter((t) => !t.archivedAt && t.status !== "completed");
    const overdueSlaCount = activeTasks.filter(
      (t) => t.slaDueAt && new Date(t.slaDueAt).getTime() < nowMs
    ).length;

    const tasksTelemetry = {
      total: tasks.length,
      activeCount: activeTasks.length,
      open: tasks.filter((t) => t.status === "todo" && !t.archivedAt).length,
      inProgress: tasks.filter((t) => t.status === "in-progress" && !t.archivedAt).length,
      onHold: tasks.filter((t) => t.status === "on-hold" && !t.archivedAt).length,
      resolved: tasks.filter((t) => t.status === "completed" || Boolean(t.archivedAt)).length,
      overdueSlaCount,
      byPriority: {
        urgent: tasks.filter((t) => t.priority === "urgent").length,
        high: tasks.filter((t) => t.priority === "high").length,
        medium: tasks.filter((t) => t.priority === "medium").length,
        low: tasks.filter((t) => t.priority === "low").length,
      },
      byType: {
        incident: tasks.filter((t) => t.ticketType === "incident").length,
        "service-request": tasks.filter((t) => t.ticketType === "service-request").length,
        change: tasks.filter((t) => t.ticketType === "change").length,
        task: tasks.filter((t) => t.ticketType === "task").length,
      },
      recentTasks: tasks.slice(0, 12).map((t) => ({
        id: t.id,
        ticketNumber: t.ticketNumber || `REQ-${String(t.id).slice(0, 4).toUpperCase()}`,
        title: t.title,
        status: t.status,
        priority: t.priority,
        ticketType: t.ticketType,
        category: t.category,
        archivedAt: t.archivedAt,
        slaDueAt: t.slaDueAt,
        assignee: t.assignee ? { id: t.assignee.id, name: t.assignee.name || t.assignee.username } : null,
      })),
    };

    const totalBilled = invoices.reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);
    const totalPaid = invoices
      .filter((inv) => inv.status === "paid")
      .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);
    const totalPending = invoices
      .filter((inv) => inv.status === "pending" || inv.status === "overdue")
      .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);

    const invoicesSummary = {
      count: invoices.length,
      totalBilled,
      totalPaid,
      totalPending,
      invoices,
    };

    const allDocs = phases.flatMap((p) => p.documents || []);
    const completedPhases = phases.filter((p) => p.status === "completed").length;
    const progressPercent = phases.length > 0 ? Math.round((completedPhases / phases.length) * 100) : 0;

    const timeline = phases.map((p) => ({
      phaseNumber: p.phaseNumber,
      label: `P${p.phaseNumber}`,
      title: p.title,
      status: p.status,
      startDate: p.startDate,
      targetDate: p.targetDate,
      completedAt: p.completedAt,
      progress:
        p.status === "completed"
          ? 100
          : p.status === "in-progress"
            ? 55
            : p.status === "blocked"
              ? 35
              : 0,
      targetScore: 100,
    }));

    const healthScores = buildHealthScores({
      phases,
      allDocs,
      invoicesSummary,
      tasksTelemetry,
    });

    const calendarEvents = await CalendarEvent.findAll({
      where: { workspaceId },
      attributes: ["id", "title", "date", "time", "category", "sdlcPhaseId"],
      order: [["date", "ASC"]],
    });

    return {
      workspace,
      initialized: phases.length > 0,
      summary: {
        totalPhases: phases.length,
        completedPhases,
        progressPercent,
        totalDocuments: allDocs.length,
        approvedDocuments: allDocs.filter((d) => d.status === "approved").length,
        byTrack: {
          technical: allDocs.filter((d) => d.track === "technical").length,
          "non-technical": allDocs.filter((d) => d.track === "non-technical").length,
          "non-it": allDocs.filter((d) => d.track === "non-it").length,
        },
        byDocStatus: {
          draft: allDocs.filter((d) => d.status === "draft").length,
          "in-review": allDocs.filter((d) => d.status === "in-review").length,
          approved: allDocs.filter((d) => d.status === "approved").length,
        },
      },
      invoicesSummary,
      tasksTelemetry,
      timeline,
      healthScores,
      calendarEvents,
      phases,
    };
  },

  "read-GlobalSdlcOverview": async () => {
    const [workspaces, phases, tasks, invoices] = await Promise.all([
      Workspace.findAll({ attributes: ["id", "name", "category"] }),
      SdlcPhase.findAll({ attributes: ["id", "workspaceId", "phaseNumber", "title", "status", "targetDate"] }),
      Task.findAll({ attributes: ["id", "workspaceId", "status", "priority", "slaDueAt", "archivedAt"] }),
      Invoice.findAll({ attributes: ["id", "workspaceId", "amount", "status"] }),
    ]);

    const nowMs = Date.now();
    const wsIdsWithSdlc = new Set(phases.map((p) => p.workspaceId));
    const blockedPhases = phases.filter((p) => p.status === "blocked").length;
    const completedPhases = phases.filter((p) => p.status === "completed").length;

    const activeTasks = tasks.filter((t) => !t.archivedAt && t.status !== "completed");
    const onHoldTickets = activeTasks.filter((t) => t.status === "on-hold").length;
    const overdueSlaTickets = activeTasks.filter(
      (t) => t.slaDueAt && new Date(t.slaDueAt).getTime() < nowMs
    ).length;

    const pendingInvoices = invoices.filter((i) => i.status === "pending" || i.status === "overdue");
    const pendingAmount = pendingInvoices.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

    const upcomingMilestones = phases
      .filter((p) => p.targetDate && p.status !== "completed")
      .sort((a, b) => String(a.targetDate).localeCompare(String(b.targetDate)))
      .slice(0, 5)
      .map((p) => {
        const ws = workspaces.find((w) => w.id === p.workspaceId);
        return {
          phaseId: p.id,
          workspaceId: p.workspaceId,
          workspaceName: ws?.name || "Workspace",
          phaseNumber: p.phaseNumber,
          title: p.title,
          status: p.status,
          targetDate: p.targetDate,
        };
      });

    return {
      totalWorkspaces: workspaces.length,
      activeSdlcWorkspaces: wsIdsWithSdlc.size,
      totalPhases: phases.length,
      completedPhases,
      blockedPhases,
      activeTickets: activeTasks.length,
      onHoldTickets,
      overdueSlaTickets,
      pendingInvoicesCount: pendingInvoices.length,
      pendingInvoicesAmount: pendingAmount,
      upcomingMilestones,
    };
  },

  "initialize-WorkspaceSdlc": async (workspaceId, ownerId = null) => {
    const workspace = await Workspace.findByPk(workspaceId);
    if (!workspace) {
      const error = new Error(`Workspace '${workspaceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const existingCount = await SdlcPhase.count({ where: { workspaceId } });
    if (existingCount > 0) {
      const error = new Error("SDLC phases are already initialized for this workspace");
      error.statusCode = 409;
      throw error;
    }

    const t = await db.transaction();
    try {
      for (const tpl of SDLC_PHASE_TEMPLATE) {
        const phase = await SdlcPhase.create(
          {
            workspaceId,
            phaseNumber: tpl.phaseNumber,
            slug: tpl.slug,
            title: tpl.title,
            description: tpl.description,
            status: tpl.phaseNumber === 1 ? "in-progress" : "not-started",
            ownerId: ownerId || null,
            startDate: tpl.phaseNumber === 1 ? new Date().toISOString().slice(0, 10) : null,
            metrics: {},
          },
          { transaction: t }
        );

        const docs = Array.isArray(tpl.documents) ? tpl.documents : [];
        for (let i = 0; i < docs.length; i++) {
          const doc = docs[i];
          await SdlcDocument.create(
            {
              workspaceId,
              phaseId: phase.id,
              track: doc.track,
              docType: doc.docType,
              title: doc.title,
              content: doc.content || null,
              status: "draft",
              ownerId: ownerId || null,
              sortOrder: i,
            },
            { transaction: t }
          );
        }
      }

      await t.commit();
      return await sdlcService["read-WorkspaceSdlc"](workspaceId);
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  "update-SdlcPhase": async (phaseId, payload = {}) => {
    const phase = await SdlcPhase.findByPk(phaseId);
    if (!phase) {
      const error = new Error(`SDLC phase '${phaseId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const updates = {};

    if (payload.status !== undefined) {
      if (!VALID_PHASE_STATUSES.includes(payload.status)) {
        const error = new Error(`Invalid phase status '${payload.status}'`);
        error.statusCode = 400;
        throw error;
      }
      updates.status = payload.status;
      if (payload.status === "completed") {
        updates.completedAt = phase.completedAt || new Date();
      } else {
        updates.completedAt = null;
      }
    }

    if (payload.ownerId !== undefined) updates.ownerId = payload.ownerId || null;
    if (payload.startDate !== undefined) updates.startDate = payload.startDate || null;
    if (payload.targetDate !== undefined) updates.targetDate = payload.targetDate || null;
    if (payload.summaryNotes !== undefined) {
      updates.summaryNotes = payload.summaryNotes ? String(payload.summaryNotes) : null;
    }
    if (payload.metrics !== undefined) {
      if (payload.metrics === null) {
        updates.metrics = null;
      } else if (typeof payload.metrics === "object" && !Array.isArray(payload.metrics)) {
        updates.metrics = { ...(phase.metrics || {}), ...payload.metrics };
      } else {
        const error = new Error("metrics must be a valid JSON object");
        error.statusCode = 400;
        throw error;
      }
    }

    if (payload.signOffBy !== undefined) {
      const cleanName = String(payload.signOffBy || "").trim();
      if (cleanName) {
        updates.signOffBy = cleanName;
        updates.signOffAt = phase.signOffAt || new Date();
      } else {
        updates.signOffBy = null;
        updates.signOffAt = null;
      }
    }

    await phase.update(updates);
    return await SdlcPhase.findByPk(phaseId, {
      include: [
        { model: User, as: "owner", attributes: ["id", "username", "name", "email", "avatar"] },
        { model: SdlcDocument, as: "documents" },
      ],
    });
  },

  "sync-PhaseToCalendar": async (phaseId, userId = null) => {
    const phase = await SdlcPhase.findByPk(phaseId, {
      include: [{ model: Workspace, as: "workspace", attributes: ["id", "name"] }],
    });
    if (!phase) {
      const error = new Error(`SDLC phase '${phaseId}' not found`);
      error.statusCode = 404;
      throw error;
    }
    if (!phase.targetDate) {
      const error = new Error("Please set a Target Date on this phase before adding to Calendar");
      error.statusCode = 400;
      throw error;
    }

    const title = `[SDLC P${phase.phaseNumber}] ${phase.workspace?.name || "Workspace"} — ${phase.title}`;
    const existing = await CalendarEvent.findOne({ where: { sdlcPhaseId: phase.id } });

    if (existing) {
      await existing.update({
        title,
        date: phase.targetDate,
        description: phase.summaryNotes || phase.description || "SDLC milestone deadline",
      });
      return existing;
    }

    return await CalendarEvent.create({
      title,
      date: phase.targetDate,
      time: "09:00",
      endTime: "10:00",
      category: "SDLC Milestone",
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dotColor: "bg-emerald-500",
      description: phase.summaryNotes || phase.description || "SDLC milestone deadline",
      createdById: userId || null,
      workspaceId: phase.workspaceId,
      sdlcPhaseId: phase.id,
    });
  },

  "draft-ProjectFromSdlc": async (workspaceId) => {
    const data = await sdlcService["read-WorkspaceSdlc"](workspaceId);
    const { workspace, phases } = data;
    const baseSlug = slugify(workspace.name) || `project-${Date.now()}`;
    const existingSlug = await Project.findOne({ where: { slug: baseSlug }, paranoid: false });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const discoveryPhase = phases.find((p) => p.phaseNumber === 2);
    const devPhase = phases.find((p) => p.phaseNumber === 4);
    const phase8 = phases.find((p) => p.phaseNumber === 8);

    const project = await Project.create({
      slug,
      title: workspace.name,
      category: workspace.category || "Development",
      description: workspace.description || `End-to-end digital project delivered for ${workspace.name}.`,
      client: workspace.name,
      services: `${workspace.plan} Delivery`,
      challenge: discoveryPhase?.summaryNotes || null,
      solution: devPhase?.summaryNotes || phase8?.summaryNotes || null,
      process: phases.map((p) => `Phase ${p.phaseNumber}: ${p.title}`),
      tags: [workspace.category || "Engineering", "SDLC"],
      status: "draft",
    });

    return project;
  },

  "draft-BlogFromSdlc": async (workspaceId, author = null) => {
    const data = await sdlcService["read-WorkspaceSdlc"](workspaceId);
    const { workspace, phases } = data;
    const baseSlug = slugify(`${workspace.name}-case-retrospective`) || `blog-${Date.now()}`;
    const existingSlug = await Blog.findOne({ where: { slug: baseSlug }, paranoid: false });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const phase8 = phases.find((p) => p.phaseNumber === 8);
    const summaryText =
      phase8?.summaryNotes ||
      `Engineering retrospective covering the 8-phase SDLC delivery for ${workspace.name}.`;

    const blog = await Blog.create({
      slug,
      title: `Case Retrospective: ${workspace.name}`,
      summary: summaryText.slice(0, 240),
      category: workspace.category || "Engineering",
      readTime: "4 min read",
      authorName: author?.name || author?.username || "Grove Team",
      authorRole: "Engineering Studio",
      sections: [
        { type: "heading2", text: "Project Overview" },
        { type: "paragraph", text: workspace.description || summaryText },
        { type: "heading2", text: "SDLC Highlights" },
        {
          type: "paragraph",
          text: `Completed ${data.summary.completedPhases} of ${data.summary.totalPhases} structured SDLC phases across Technical, Non-Technical, and Non-IT tracks.`,
        },
        ...(phase8?.summaryNotes
          ? [{ type: "heading2", text: "Lessons Learned" }, { type: "paragraph", text: phase8.summaryNotes }]
          : []),
      ],
      status: "draft",
    });

    return blog;
  },

  "create-SdlcDocument": async (phaseId, payload = {}) => {
    const phase = await SdlcPhase.findByPk(phaseId);
    if (!phase) {
      const error = new Error(`SDLC phase '${phaseId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const title = String(payload.title || "").trim();
    if (!title) {
      const error = new Error("Document title is required");
      error.statusCode = 400;
      throw error;
    }

    const track = VALID_TRACKS.includes(payload.track) ? payload.track : "non-technical";
    const docType = VALID_DOC_TYPES.includes(payload.docType) ? payload.docType : "document";
    const status = VALID_DOC_STATUSES.includes(payload.status) ? payload.status : "draft";

    const count = await SdlcDocument.count({ where: { phaseId } });

    const created = await SdlcDocument.create({
      workspaceId: phase.workspaceId,
      phaseId: phase.id,
      track,
      docType,
      title,
      content: payload.content ? String(payload.content) : null,
      externalUrl: payload.externalUrl ? String(payload.externalUrl).trim() : null,
      status,
      ownerId: payload.ownerId || null,
      sortOrder: payload.sortOrder !== undefined ? Number(payload.sortOrder) || 0 : count,
    });

    return await SdlcDocument.findByPk(created.id, {
      include: [
        { model: User, as: "owner", attributes: ["id", "username", "name", "email", "avatar"] },
      ],
    });
  },

  "update-SdlcDocument": async (docId, payload = {}) => {
    const doc = await SdlcDocument.findByPk(docId);
    if (!doc) {
      const error = new Error(`SDLC document '${docId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const updates = {};
    if (payload.title !== undefined) {
      const trimmed = String(payload.title || "").trim();
      if (!trimmed) {
        const error = new Error("Document title cannot be empty");
        error.statusCode = 400;
        throw error;
      }
      updates.title = trimmed;
    }
    if (payload.track !== undefined) {
      if (!VALID_TRACKS.includes(payload.track)) {
        const error = new Error(`Invalid track '${payload.track}'`);
        error.statusCode = 400;
        throw error;
      }
      updates.track = payload.track;
    }
    if (payload.docType !== undefined) {
      if (!VALID_DOC_TYPES.includes(payload.docType)) {
        const error = new Error(`Invalid docType '${payload.docType}'`);
        error.statusCode = 400;
        throw error;
      }
      updates.docType = payload.docType;
    }
    if (payload.status !== undefined) {
      if (!VALID_DOC_STATUSES.includes(payload.status)) {
        const error = new Error(`Invalid document status '${payload.status}'`);
        error.statusCode = 400;
        throw error;
      }
      updates.status = payload.status;
    }
    if (payload.content !== undefined) {
      updates.content = payload.content ? String(payload.content) : null;
    }
    if (payload.externalUrl !== undefined) {
      updates.externalUrl = payload.externalUrl ? String(payload.externalUrl).trim() : null;
    }
    if (payload.ownerId !== undefined) updates.ownerId = payload.ownerId || null;
    if (payload.sortOrder !== undefined) updates.sortOrder = Number(payload.sortOrder) || 0;

    await doc.update(updates);
    return await SdlcDocument.findByPk(docId, {
      include: [
        { model: User, as: "owner", attributes: ["id", "username", "name", "email", "avatar"] },
      ],
    });
  },

  "delete-SdlcDocument": async (docId, force = false) => {
    const doc = await SdlcDocument.findByPk(docId, { paranoid: !force });
    if (!doc) {
      const error = new Error(`SDLC document '${docId}' not found`);
      error.statusCode = 404;
      throw error;
    }
    await doc.destroy({ force: Boolean(force) });
    return { deleted: true, id: doc.id };
  },

  "export-WorkspaceSdlcMarkdown": async (workspaceId) => {
    const data = await sdlcService["read-WorkspaceSdlc"](workspaceId);
    const { workspace, summary, invoicesSummary, tasksTelemetry, phases } = data;

    const lines = [
      `# SDLC Delivery Dossier — ${workspace.name}`,
      "",
      `- **Category:** ${workspace.category}`,
      `- **Plan:** ${workspace.plan}`,
      `- **Progress:** ${summary.completedPhases} / ${summary.totalPhases} phases (${summary.progressPercent}%)`,
      `- **Documents:** ${summary.totalDocuments} total (${summary.approvedDocuments} approved) | Technical: ${summary.byTrack.technical}, Non-Technical: ${summary.byTrack["non-technical"]}, Non-IT: ${summary.byTrack["non-it"]}`,
      `- **Tickets:** ${tasksTelemetry.total} total (${tasksTelemetry.resolved} resolved, ${tasksTelemetry.activeCount} active, ${tasksTelemetry.overdueSlaCount} overdue SLA)`,
      `- **Invoices Summary:** ${invoicesSummary.count} invoice(s) | Paid: Rp ${Number(invoicesSummary.totalPaid).toLocaleString("id-ID")} | Pending: Rp ${Number(invoicesSummary.totalPending).toLocaleString("id-ID")}`,
      "",
      "---",
      "",
    ];

    for (const p of phases) {
      lines.push(`## Phase ${p.phaseNumber}: ${p.title}`);
      lines.push(`- **Status:** ${p.status}`);
      if (p.owner?.name) lines.push(`- **Owner:** ${p.owner.name}`);
      if (p.targetDate) lines.push(`- **Target Date:** ${p.targetDate}`);
      if (p.completedAt) lines.push(`- **Completed At:** ${new Date(p.completedAt).toISOString()}`);
      if (p.signOffBy) {
        lines.push(`- **Sign-Off:** ${p.signOffBy} (${p.signOffAt ? new Date(p.signOffAt).toISOString() : ""})`);
      }
      if (p.summaryNotes) {
        lines.push("", p.summaryNotes);
      }
      lines.push("");

      const docs = p.documents || [];
      if (docs.length === 0) {
        lines.push("_No documents recorded in this phase._", "");
      } else {
        for (const d of docs) {
          lines.push(`### [${d.track.toUpperCase()}] ${d.title} (${d.docType} • ${d.status})`);
          if (d.externalUrl) lines.push(`- **Link:** ${d.externalUrl}`);
          if (d.content) lines.push("", d.content);
          lines.push("");
        }
      }
      lines.push("---", "");
    }

    return {
      filename: `SDLC-${workspace.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`,
      markdown: lines.join("\n"),
    };
  },
};

module.exports = sdlcService;
