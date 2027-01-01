const db = require("../config/db");
const User = require("./userModel");
const { Workspace, WorkspaceMember } = require("./workspaceModel");
const { Task, TaskComment, TaskAttachment } = require("./taskModel");
const { Invoice, InvoiceItem } = require("./invoiceModel");
const {
  Transaction,
  ExpenseCategory,
  MonthlyCashFlow,
} = require("./financeModel");
const CalendarEvent = require("./calendarModel");
const UserGoogleCalendar = require("./userGoogleCalendarModel");
const {
  EmailInquiry,
  AcquisitionChannel,
  TopVisitedPage,
  DomesticCityTraffic,
} = require("./analyticsModel");
const WebsiteContent = require("./websiteContentModel");
const SeoMetadata = require("./seoModel");
const Project = require("./projectModel");
const Blog = require("./blogModel");
const { AiAgent, AiAgentTask } = require("./aiAgentModel");
const ContentItem = require("./contentItemModel");
const CatalogueItem = require("./catalogueModel");
const { SdlcPhase, SdlcDocument } = require("./sdlcModel");
const LighthouseAudit = require("./lighthouseModel");
const { CrmLead, CrmActivity } = require("./crmModel");

// Workspace & Member Associations
Workspace.hasMany(WorkspaceMember, {
  foreignKey: "workspaceId",
  as: "memberships",
  onDelete: "CASCADE",
});
WorkspaceMember.belongsTo(Workspace, {
  foreignKey: "workspaceId",
  as: "workspace",
});

User.hasMany(WorkspaceMember, {
  foreignKey: "userId",
  as: "workspaceMemberships",
  onDelete: "CASCADE",
});
WorkspaceMember.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

Workspace.belongsToMany(User, {
  through: WorkspaceMember,
  foreignKey: "workspaceId",
  otherKey: "userId",
  as: "members",
});
User.belongsToMany(Workspace, {
  through: WorkspaceMember,
  foreignKey: "userId",
  otherKey: "workspaceId",
  as: "workspaces",
});

// Workspace & Task Associations
Workspace.hasMany(Task, {
  foreignKey: "workspaceId",
  as: "tasks",
  onDelete: "CASCADE",
});
Task.belongsTo(Workspace, {
  foreignKey: "workspaceId",
  as: "workspace",
});

// User & Task Assignee Associations
User.hasMany(Task, {
  foreignKey: "assigneeId",
  as: "assignedTasks",
  onDelete: "SET NULL",
});
Task.belongsTo(User, {
  foreignKey: "assigneeId",
  as: "assignee",
});

// Task & Comment Associations
Task.hasMany(TaskComment, {
  foreignKey: "taskId",
  as: "comments",
  onDelete: "CASCADE",
});
TaskComment.belongsTo(Task, {
  foreignKey: "taskId",
  as: "task",
});

User.hasMany(TaskComment, {
  foreignKey: "userId",
  as: "comments",
  onDelete: "CASCADE",
});
TaskComment.belongsTo(User, {
  foreignKey: "userId",
  as: "author",
});

// Task & Attachment Associations
Task.hasMany(TaskAttachment, {
  foreignKey: "taskId",
  as: "attachments",
  onDelete: "CASCADE",
});
TaskAttachment.belongsTo(Task, {
  foreignKey: "taskId",
  as: "task",
});

// Invoice & Item Associations
Invoice.hasMany(InvoiceItem, {
  foreignKey: "invoiceId",
  as: "items",
  onDelete: "CASCADE",
});
InvoiceItem.belongsTo(Invoice, {
  foreignKey: "invoiceId",
  as: "invoice",
});

// Calendar & User Associations
User.hasMany(CalendarEvent, {
  foreignKey: "createdById",
  as: "events",
  onDelete: "SET NULL",
});
CalendarEvent.belongsTo(User, {
  foreignKey: "createdById",
  as: "creator",
});

// User & Google Calendar Integration Associations
User.hasOne(UserGoogleCalendar, {
  foreignKey: "userId",
  as: "googleCalendar",
  onDelete: "CASCADE",
});
UserGoogleCalendar.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// Workspace & Owner Associations
User.hasMany(Workspace, {
  foreignKey: "ownerId",
  as: "ownedWorkspaces",
  onDelete: "SET NULL",
});
Workspace.belongsTo(User, {
  foreignKey: "ownerId",
  as: "owner",
});

// Workspace & Invoice Associations
Workspace.hasMany(Invoice, {
  foreignKey: "workspaceId",
  as: "invoices",
  onDelete: "SET NULL",
});
Invoice.belongsTo(Workspace, {
  foreignKey: "workspaceId",
  as: "workspace",
});

// Invoice & Transaction Associations
Invoice.hasMany(Transaction, {
  foreignKey: "invoiceId",
  as: "transactions",
  onDelete: "SET NULL",
});
Transaction.belongsTo(Invoice, {
  foreignKey: "invoiceId",
  as: "invoice",
});

// AI Agent & Task Associations
AiAgent.hasMany(AiAgentTask, {
  foreignKey: "agentId",
  as: "tasks",
  onDelete: "CASCADE",
});
AiAgentTask.belongsTo(AiAgent, {
  foreignKey: "agentId",
  as: "agent",
});


// Automatic Invoice Generation on Workspace Creation (Only if billingAmount > 0)
Workspace.addHook("afterCreate", async (workspace, options) => {
  if (options && options.skipInvoice) return;

  const rawAmount = Number(workspace.billingAmount);
  if (!rawAmount || rawAmount <= 0) {
    return; // No invoice generated if billingAmount is 0, empty, or negative
  }

  const invoiceHelper = require("../helpers/invoiceHelper");
  const transaction = options ? options.transaction : undefined;
  const issueDate = new Date();
  const dueDateStr = invoiceHelper["calculate-NetDueDate"](issueDate, 7);
  const invoiceId = await invoiceHelper["generate-InvoiceNumber"](Invoice, issueDate, transaction);

  let clientName = workspace.name;
  let contactEmail = "billing@grove.dev";

  if (workspace.ownerId) {
    const owner = await User.findByPk(workspace.ownerId, { transaction });
    if (owner) {
      clientName = owner.name;
      contactEmail = owner.email;
    }
  }

  const amount = rawAmount;
  const serviceName = `Grove ${workspace.plan || "Pro"} Workspace Studio License - ${workspace.name}`;

  const invoice = await Invoice.create(
    {
      id: invoiceId,
      workspaceId: workspace.id,
      client: clientName,
      contact: contactEmail,
      service: serviceName,
      amount: amount,
      issueDate: issueDate.toISOString().slice(0, 10),
      dueDate: dueDateStr,
      status: "pending",
    },
    { transaction }
  );

  await InvoiceItem.create(
    {
      invoiceId: invoice.id,
      description: `${serviceName} (Billing Cycle - Net 7 Days)`,
      quantity: 1,
      price: amount,
      amount: amount,
    },
    { transaction }
  );
});


// Workspace & SDLC Associations
Workspace.hasMany(SdlcPhase, {
  foreignKey: "workspaceId",
  as: "sdlcPhases",
  onDelete: "CASCADE",
});
SdlcPhase.belongsTo(Workspace, {
  foreignKey: "workspaceId",
  as: "workspace",
});
SdlcPhase.belongsTo(User, {
  foreignKey: "ownerId",
  as: "owner",
});
SdlcPhase.hasMany(SdlcDocument, {
  foreignKey: "phaseId",
  as: "documents",
  onDelete: "CASCADE",
});
SdlcDocument.belongsTo(SdlcPhase, {
  foreignKey: "phaseId",
  as: "phase",
});
SdlcDocument.belongsTo(Workspace, {
  foreignKey: "workspaceId",
  as: "workspace",
});
SdlcDocument.belongsTo(User, {
  foreignKey: "ownerId",
  as: "owner",
});

// CRM Lead & Activity Associations
CrmLead.hasMany(CrmActivity, {
  foreignKey: "leadId",
  as: "activities",
  onDelete: "CASCADE",
});
CrmActivity.belongsTo(CrmLead, {
  foreignKey: "leadId",
  as: "lead",
});
CrmActivity.belongsTo(User, {
  foreignKey: "actorId",
  as: "actor",
});
CrmLead.belongsTo(User, {
  foreignKey: "ownerId",
  as: "owner",
});
CrmLead.belongsTo(Workspace, {
  foreignKey: "workspaceId",
  as: "workspace",
});

module.exports = {
  db,
  User,
  Workspace,
  WorkspaceMember,
  Task,
  TaskComment,
  TaskAttachment,
  Invoice,
  InvoiceItem,
  Transaction,
  ExpenseCategory,
  MonthlyCashFlow,
  CalendarEvent,
  UserGoogleCalendar,
  EmailInquiry,
  AcquisitionChannel,
  TopVisitedPage,
  DomesticCityTraffic,
  WebsiteContent,
  SeoMetadata,
  Project,
  Blog,
  AiAgent,
  AiAgentTask,
  ContentItem,
  CatalogueItem,
  SdlcPhase,
  SdlcDocument,
  LighthouseAudit,
  CrmLead,
  CrmActivity,
};
