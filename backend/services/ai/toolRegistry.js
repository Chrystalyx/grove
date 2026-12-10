const {
  Task,
  Workspace,
  Project,
  Blog,
  SeoMetadata,
  Transaction,
  Invoice,
  CalendarEvent,
} = require("../../models");

/**
 * Grove Tool Registry for AI Employees.
 * - `access: "read"` tools execute automatically when allowlisted on the agent.
 * - `access: "write"` tools require Human-in-the-Loop approval before executing.
 */
const TOOLS = {
  "tasks.list": {
    id: "tasks.list",
    name: "List Tasks",
    description: "Read recent tasks from Grove workspaces (title, status, priority, dueDate).",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["todo", "in-progress", "completed"],
          description: "Optional status filter",
        },
        limit: { type: "number", description: "Max items (1-20)" },
      },
    },
    execute: async (args = {}) => {
      const where = {};
      if (["todo", "in-progress", "completed"].includes(args.status)) {
        where.status = args.status;
      }
      const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 20);
      const rows = await Task.findAll({
        where,
        attributes: ["id", "title", "status", "priority", "dueDate", "workspaceId"],
        order: [["createdAt", "DESC"]],
        limit,
      });
      return { count: rows.length, tasks: rows.map((r) => r.toJSON()) };
    },
  },

  "tasks.create": {
    id: "tasks.create",
    name: "Create Task",
    description: "Create a new task in a Grove workspace (requires human approval).",
    access: "write",
    parameters: {
      type: "object",
      required: ["title"],
      properties: {
        title: { type: "string", description: "Short task title" },
        description: { type: "string", description: "Detailed task description" },
        priority: { type: "string", enum: ["low", "medium", "high"] },
        dueDate: { type: "string", description: "YYYY-MM-DD" },
      },
    },
    execute: async (args = {}) => {
      const workspace = await Workspace.findOne({ order: [["createdAt", "ASC"]] });
      if (!workspace) {
        return { error: "No workspace found to attach this task to." };
      }
      const created = await Task.create({
        workspaceId: workspace.id,
        title: String(args.title || "Untitled AI Task").slice(0, 240),
        description: args.description ? String(args.description) : "",
        priority: ["low", "medium", "high"].includes(args.priority) ? args.priority : "medium",
        status: "todo",
        dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String(args.dueDate || "")) ? args.dueDate : null,
      });
      return {
        created: true,
        task: {
          id: created.id,
          title: created.title,
          priority: created.priority,
          status: created.status,
          workspaceId: created.workspaceId,
        },
      };
    },
  },

  "projects.list": {
    id: "projects.list",
    name: "List Projects",
    description: "Read portfolio/client projects in Grove.",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Max items (1-15)" },
      },
    },
    execute: async (args = {}) => {
      const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 15);
      const rows = await Project.findAll({
        attributes: ["id", "title", "category", "client", "industry", "duration"],
        order: [["createdAt", "DESC"]],
        limit,
      });
      return { count: rows.length, projects: rows.map((r) => r.toJSON()) };
    },
  },

  "blogs.list": {
    id: "blogs.list",
    name: "List Blog Posts",
    description: "Read existing blog articles & drafts in Grove CMS.",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Max items (1-15)" },
      },
    },
    execute: async (args = {}) => {
      const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 15);
      const rows = await Blog.findAll({
        attributes: ["id", "slug", "title", "category", "status", "summary"],
        order: [["createdAt", "DESC"]],
        limit,
      });
      return { count: rows.length, blogs: rows.map((r) => r.toJSON()) };
    },
  },

  "blogs.create_draft": {
    id: "blogs.create_draft",
    name: "Create Blog Draft",
    description: "Save a new blog/content draft into Grove CMS (requires human approval).",
    access: "write",
    parameters: {
      type: "object",
      required: ["title", "summary"],
      properties: {
        title: { type: "string", description: "Draft title" },
        summary: { type: "string", description: "Summary or caption overview" },
        category: { type: "string", description: "Category (e.g. Social Media, Engineering, Design)" },
      },
    },
    execute: async (args = {}, context = {}) => {
      const title = String(args.title || "AI Content Draft").slice(0, 240);
      const slugBase = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60);
      const slug = `${slugBase || "ai-draft"}-${Date.now().toString(36)}`;
      const created = await Blog.create({
        slug,
        title,
        summary: String(args.summary || ""),
        category: String(args.category || "Social Media").slice(0, 80),
        authorName: context.agent?.name ? `${context.agent.name} (AI)` : "Grove AI",
        authorRole: context.agent?.roleTitle || "AI Employee",
        sections: [{ heading: "Draft Content", body: String(args.summary || "") }],
        status: "draft",
      });
      return {
        created: true,
        blog: { id: created.id, slug: created.slug, title: created.title, status: created.status },
      };
    },
  },

  "seo.list": {
    id: "seo.list",
    name: "List SEO Metadata",
    description: "Read SEO titles, descriptions, and keywords for Grove pages.",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Max items (1-15)" },
      },
    },
    execute: async (args = {}) => {
      const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 15);
      const rows = await SeoMetadata.findAll({
        attributes: ["pagePath", "pageName", "metaTitle", "metaDescription", "metaKeywords"],
        limit,
      });
      return { count: rows.length, pages: rows.map((r) => r.toJSON()) };
    },
  },

  "finance.summary": {
    id: "finance.summary",
    name: "Finance Summary (Read-Only)",
    description: "Summarize settled income, expenses, and net cash flow from Grove Finance.",
    access: "read",
    parameters: { type: "object", properties: {} },
    execute: async () => {
      const rows = await Transaction.findAll({
        attributes: ["type", "amount", "status", "category", "transactionDate"],
        order: [["transactionDate", "DESC"]],
        limit: 100,
      });
      let income = 0;
      let expense = 0;
      for (const r of rows) {
        if (r.status !== "settled") continue;
        if (r.type === "income") income += Number(r.amount) || 0;
        if (r.type === "expense") expense += Number(r.amount) || 0;
      }
      return {
        sampledTransactions: rows.length,
        settledIncome: income,
        settledExpense: expense,
        netCashFlow: income - expense,
      };
    },
  },

  "invoices.list": {
    id: "invoices.list",
    name: "List Invoices (Read-Only)",
    description: "Read recent invoices and payment statuses.",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["pending", "paid", "overdue", "cancelled"] },
        limit: { type: "number" },
      },
    },
    execute: async (args = {}) => {
      const where = {};
      if (["pending", "paid", "overdue", "cancelled"].includes(args.status)) {
        where.status = args.status;
      }
      const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 20);
      const rows = await Invoice.findAll({
        where,
        attributes: ["id", "client", "service", "amount", "status", "issueDate", "dueDate"],
        order: [["issueDate", "DESC"]],
        limit,
      });
      return { count: rows.length, invoices: rows.map((r) => r.toJSON()) };
    },
  },

  "calendar.list": {
    id: "calendar.list",
    name: "List Calendar Events",
    description: "Read upcoming team calendar events and meetings.",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "number" },
      },
    },
    execute: async (args = {}) => {
      const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 20);
      const rows = await CalendarEvent.findAll({
        attributes: ["id", "title", "date", "time", "endTime", "category"],
        order: [["date", "ASC"]],
        limit,
      });
      return { count: rows.length, events: rows.map((r) => r.toJSON()) };
    },
  },
};

const TOOL_CATALOG = Object.values(TOOLS).map(({ id, name, description, access }) => ({
  id,
  name,
  description,
  access,
}));

function getToolMeta(toolId) {
  return TOOLS[toolId] || null;
}

function getOpenAiToolsForAgent(allowedTools = []) {
  const safeSet = new Set(Array.isArray(allowedTools) ? allowedTools : []);
  return Object.values(TOOLS)
    .filter((t) => safeSet.has(t.id))
    .map((t) => ({
      type: "function",
      function: {
        name: t.id.replace(/\./g, "__"),
        description: t.description,
        parameters: t.parameters,
      },
    }));
}

function resolveToolIdFromOpenAiName(fnName = "") {
  return String(fnName).replace(/__/g, ".");
}

async function executeTool(toolId, args = {}, context = {}) {
  const tool = TOOLS[toolId];
  if (!tool) {
    return { error: `Unknown tool: ${toolId}` };
  }
  return tool.execute(args, context);
}

module.exports = {
  TOOL_CATALOG,
  getToolMeta,
  getOpenAiToolsForAgent,
  resolveToolIdFromOpenAiName,
  executeTool,
};
