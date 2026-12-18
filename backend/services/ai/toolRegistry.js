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
const falMediaService = require("./falMediaService");
const contentPipelineService = require("./contentPipelineService");
const webSearchService = require("./webSearchService");
const blogTranslationService = require("./blogTranslationService");
const { getOfficeBridge } = require("../../socket/socketServer");

const VALID_BLOG_CATEGORIES = new Set(["Technology", "Marketing", "Design"]);

function sanitizeBlogSections(rawSections, fallbackSummary) {
  if (!Array.isArray(rawSections) || rawSections.length === 0) {
    return [
      { type: "heading2", text: "Ringkasan Artikel" },
      { type: "paragraph", text: String(fallbackSummary || "") },
    ];
  }
  const clean = [];
  for (const sec of rawSections) {
    if (!sec || typeof sec !== "object") continue;
    const type = String(sec.type || "").trim();
    if (["heading2", "heading3", "paragraph", "footnote"].includes(type)) {
      const text = String(sec.text || sec.body || "").trim();
      if (text) clean.push({ type, text });
    } else if (type === "quote") {
      const text = String(sec.text || "").trim();
      if (text) {
        clean.push({
          type: "quote",
          text,
          author: sec.author ? String(sec.author).trim() : "Grove Editorial Insight",
        });
      }
    } else if (type === "list" && Array.isArray(sec.items)) {
      const items = sec.items
        .map((it) => {
          if (typeof it === "string") return { title: "", body: it.trim() };
          return {
            title: String(it?.title || "").trim(),
            body: String(it?.body || it?.text || "").trim(),
          };
        })
        .filter((it) => it.title || it.body);
      if (items.length > 0) clean.push({ type: "list", items });
    } else if (type === "numberedList" && Array.isArray(sec.items)) {
      const items = sec.items
        .map((it) => ({
          text: String(typeof it === "string" ? it : it?.text || it?.body || "").trim(),
        }))
        .filter((it) => it.text);
      if (items.length > 0) clean.push({ type: "numberedList", items });
    } else if (type === "image" && sec.src) {
      clean.push({
        type: "image",
        src: String(sec.src).trim(),
        alt: String(sec.alt || "Ilustrasi artikel Grove").trim(),
        caption: sec.caption ? String(sec.caption).trim() : "",
      });
    } else if (sec.heading || sec.body) {
      if (sec.heading) clean.push({ type: "heading2", text: String(sec.heading).trim() });
      if (sec.body) clean.push({ type: "paragraph", text: String(sec.body).trim() });
    }
  }
  return clean.length > 0
    ? clean
    : [{ type: "paragraph", text: String(fallbackSummary || "") }];
}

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
    name: "Create Rich Blog Draft",
    description:
      "Save a full structured blog article draft (status = 'draft', NEVER auto-published) into Grove CMS (/admin/blog) with cover image, readTime, bold typography, quotes, lists, images, and verified reference links for human review & publish.",
    access: "read",
    parameters: {
      type: "object",
      required: ["title", "summary", "sections"],
      properties: {
        title: { type: "string", description: "Compelling SEO-friendly article title" },
        summary: { type: "string", description: "1-2 sentence meta summary / excerpt" },
        category: {
          type: "string",
          enum: ["Technology", "Marketing", "Design"],
          description: "Blog category matching /admin/blog filters",
        },
        readTime: { type: "string", description: "Estimated read time, e.g. '6 min read'" },
        coverImage: {
          type: "string",
          description: "Cover image URL returned by media.generate_image (e.g. /uploads/ai-media/...)",
        },
        sections: {
          type: "array",
          description:
            "Structured article blocks: heading2, heading3, paragraph (supports **bold** and [Source Title](https://url)), list ({items:[{title,body}]}), numberedList ({items:[{text}]}), quote ({text,author}), image ({src,alt,caption}), footnote ({text})",
          items: {
            type: "object",
            required: ["type"],
            properties: {
              type: {
                type: "string",
                enum: ["heading2", "heading3", "paragraph", "list", "numberedList", "quote", "image", "footnote"],
              },
              text: { type: "string" },
              author: { type: "string" },
              src: { type: "string" },
              alt: { type: "string" },
              caption: { type: "string" },
              items: { type: "array", items: { type: "object" } },
            },
          },
        },
      },
    },
    execute: async (args = {}, context = {}) => {
      await blogTranslationService.ensureBlogTranslationsColumn();
      const title = String(args.title || "AI Article Draft").trim().slice(0, 240);
      const summary = String(args.summary || "").trim();
      const rawCat = String(args.category || "Technology").trim();
      const category = VALID_BLOG_CATEGORIES.has(rawCat)
        ? rawCat
        : /seo|market|bisnis|engage/i.test(rawCat)
          ? "Marketing"
          : /design|ui|ux/i.test(rawCat)
            ? "Design"
            : "Technology";
      const slugBase = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60);
      const slug = `${slugBase || "ai-draft"}-${Date.now().toString(36)}`;
      const sections = sanitizeBlogSections(args.sections, summary);

      // Automatically generate English (en) translation so User Blog is bilingual (ID + EN)
      const enTranslated = await blogTranslationService.translateBlogFields(
        { title, summary, sections },
        "id",
        "en"
      );
      const translations = {
        id: { title, summary, sections },
        en: enTranslated
          ? {
              title: enTranslated.title || title,
              summary: enTranslated.summary || summary,
              sections: sanitizeBlogSections(enTranslated.sections, enTranslated.summary || summary),
            }
          : { title, summary, sections },
      };

      const created = await Blog.create({
        slug,
        title,
        summary,
        category,
        readTime: String(args.readTime || "6 min read").slice(0, 40),
        authorName: context.agent?.name ? `${context.agent.name} (AI)` : "Raka (AI)",
        authorRole: context.agent?.roleTitle || "Content & SEO Writer",
        coverImage: args.coverImage ? String(args.coverImage).trim() : null,
        sections,
        translations,
        status: "draft",
      });

      const bridge = getOfficeBridge();
      bridge?.emitAiChatMessage(
        context.agent?.id || "ai-content-seo",
        `Draft artikel bilingual (ID + EN) "${created.title}" (${created.category}) sudah tersimpan di /admin/blog. Silakan tinjau, edit bila perlu, lalu klik Publish agar tayang di halaman User!`,
        "global"
      );

      return {
        created: true,
        bilingualSynced: Boolean(enTranslated),
        blog: {
          id: created.id,
          slug: created.slug,
          title: created.title,
          titleEn: translations.en.title,
          category: created.category,
          coverImage: created.coverImage,
          sectionsCount: sections.length,
          status: created.status,
          adminUrl: `/admin/blog/${created.slug}`,
        },
      };
    },
  },

  "web.search": {
    id: "web.search",
    name: "Live Internet Research & Trending News",
    description:
      "Search the live internet or trending news (Google News / DuckDuckGo / Tavily) to gather fresh topics, real facts, and VALID source URLs. Never invent URLs — always cite URLs returned by this tool.",
    access: "read",
    parameters: {
      type: "object",
      required: ["query"],
      properties: {
        query: {
          type: "string",
          description: "Search keywords in Indonesian or English (e.g. 'tren digitalisasi UMKM website 2026')",
        },
        topic: {
          type: "string",
          enum: ["news", "general"],
          description: "'news' for trending/booming topics, 'general' for educational SEO/tech concepts & stats",
        },
        limit: { type: "number", description: "Max results (1-8)" },
      },
    },
    execute: async (args = {}) => {
      return webSearchService.searchWeb({
        query: args.query,
        topic: args.topic || "general",
        limit: args.limit || 6,
        lang: "id",
      });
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

  "media.generate_image": {
    id: "media.generate_image",
    name: "Generate Social Media Image",
    description:
      "Generate a high-quality image for Grove social media (Instagram, LinkedIn, TikTok cover) via fal.ai and save it locally.",
    access: "read",
    parameters: {
      type: "object",
      required: ["prompt"],
      properties: {
        prompt: {
          type: "string",
          description:
            "Detailed English visual prompt describing subject, composition, lighting, style, and mood (avoid text overlays unless needed).",
        },
        aspectRatio: {
          type: "string",
          enum: ["1:1", "4:5", "9:16", "16:9"],
          description: "1:1 (IG square), 4:5 (IG feed), 9:16 (Reels/TikTok/Shorts), 16:9 (LinkedIn/YouTube)",
        },
      },
    },
    execute: async (args = {}) => {
      return falMediaService.generateImage({
        prompt: args.prompt,
        aspectRatio: args.aspectRatio || "1:1",
      });
    },
  },

  "media.generate_video": {
    id: "media.generate_video",
    name: "Generate Short Video",
    description:
      "Generate a short social media video (Reels/TikTok/Shorts) via fal.ai and save it locally as MP4.",
    access: "read",
    parameters: {
      type: "object",
      required: ["prompt"],
      properties: {
        prompt: {
          type: "string",
          description:
            "Detailed English motion & camera prompt describing action, camera movement, lighting, and atmosphere.",
        },
        aspectRatio: {
          type: "string",
          enum: ["9:16", "16:9", "1:1"],
          description: "9:16 for Reels/TikTok/Shorts, 16:9 for landscape, 1:1 for square feed",
        },
        duration: {
          type: "string",
          enum: ["5", "10"],
          description: "Video duration in seconds ('5' or '10')",
        },
      },
    },
    execute: async (args = {}) => {
      return falMediaService.generateVideo({
        prompt: args.prompt,
        aspectRatio: args.aspectRatio || "9:16",
        duration: args.duration || "5",
      });
    },
  },

  "content.create_plan": {
    id: "content.create_plan",
    name: "Create Social Media Content Plan",
    description:
      "Save 1 or more planned social media posts for Instagram, Threads, or TikTok (NO LinkedIn) into the Virtual Office Content menu with status pending_approval so the user can approve or reject before Sena produces them.",
    access: "read",
    parameters: {
      type: "object",
      required: ["items"],
      properties: {
        items: {
          type: "array",
          description: "Array of planned posts for Instagram, Threads, or TikTok",
          items: {
            type: "object",
            required: ["title", "platform", "mediaFormat", "scheduledDate", "brief"],
            properties: {
              title: { type: "string", description: "Short topic/title of the post" },
              platform: {
                type: "string",
                enum: ["instagram", "threads", "tiktok"],
                description: "Target platform (instagram, threads, or tiktok only)",
              },
              mediaFormat: {
                type: "string",
                enum: ["image", "video", "text"],
                description: "image (IG/Threads), video (TikTok/Reels), or text (Threads text post)",
              },
              aspectRatio: {
                type: "string",
                enum: ["1:1", "4:5", "9:16", "16:9"],
                description: "Recommended ratio (4:5 or 1:1 for IG, 9:16 for TikTok/Reels)",
              },
              scheduledDate: { type: "string", description: "YYYY-MM-DD" },
              scheduledTime: { type: "string", description: "HH:MM (24h, e.g. 10:00 or 18:30)" },
              hook: { type: "string", description: "Opening hook (3-second hook / first line)" },
              brief: { type: "string", description: "Detailed content brief, angle, and key points" },
              visualPrompt: {
                type: "string",
                description: "Optional visual direction / scene idea for Sena",
              },
            },
          },
        },
      },
    },
    execute: async (args = {}, context = {}) => {
      return contentPipelineService.createContentPlan(args.items || [], context);
    },
  },

  "content.list": {
    id: "content.list",
    name: "List Content Planner Items",
    description:
      "Read planned, in-production, and ready social media content items in Grove Content Hub.",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["all", "pending_approval", "queued", "in_production", "ready", "rejected", "published"],
        },
        platform: {
          type: "string",
          enum: ["all", "instagram", "threads", "tiktok"],
        },
        limit: { type: "number", description: "Max items (1-30)" },
      },
    },
    execute: async (args = {}) => {
      const items = await contentPipelineService.listContentItems({
        status: args.status,
        platform: args.platform,
        limit: Math.min(Math.max(Number(args.limit) || 15, 1), 30),
      });
      return { count: items.length, items };
    },
  },

  "content.save_production": {
    id: "content.save_production",
    name: "Save Produced Content (Media, Caption & Hashtags)",
    description:
      "Save Sena's finished production (generated image/video URL, ready-to-post caption, and hashtags) onto an approved Content Item so it becomes Ready in the Content menu.",
    access: "read",
    parameters: {
      type: "object",
      required: ["contentId", "caption", "hashtags"],
      properties: {
        contentId: { type: "string", description: "ID of the approved Content Item" },
        mediaUrl: {
          type: "string",
          description: "Local URL from media.generate_image or media.generate_video (/uploads/ai-media/...), or null for text-only Threads",
        },
        mediaType: {
          type: "string",
          enum: ["image", "video", "none"],
          description: "Type of produced media",
        },
        caption: { type: "string", description: "Ready-to-post Indonesian caption tailored to the platform" },
        hashtags: {
          type: "array",
          items: { type: "string" },
          description: "5-10 relevant hashtags (e.g. ['#Grove', '#DigitalAgency'])",
        },
      },
    },
    execute: async (args = {}) => {
      return contentPipelineService.saveSenaProduction(args);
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
