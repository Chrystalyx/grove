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
const canvaService = require("./canvaService");
const canvaMcpService = require("./canvaMcpService");
const unsplashService = require("./unsplashService");
const contentPipelineService = require("./contentPipelineService");
const webSearchService = require("./webSearchService");
const blogTranslationService = require("./blogTranslationService");
const videoRenderService = require("./videoRenderService");
const ttsService = require("./ttsService");
const sdlcService = require("../sdlcService");
const analyticsService = require("../analyticsService");
const lighthouseService = require("../lighthouseService");
const ga4Service = require("../ga4Service");
const crmService = require("../crmService");
const { CatalogueItem } = require("../../models");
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
          description: "Cover image URL returned by canva.create_design (e.g. /uploads/ai-media/canva-...png)",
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
        authorName: context.agent?.name ? `${context.agent.name} (AI)` : "Balmond (AI)",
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
              slideCount: {
                type: "number",
                description:
                  "Number of slides for Instagram carousel (e.g. 5-8 for multi-slide carousel, 1 for single post or Threads text)",
              },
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
          enum: [
            "all",
            "pending_approval",
            "copy_queued",
            "copywriting",
            "queued",
            "in_production",
            "ready",
            "rejected",
            "published",
          ],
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

  "content.save_copy": {
    id: "content.save_copy",
    name: "Save Copywriter Output (Slide Copy, Caption & Threads Post)",
    description:
      "Save Mike's copywriting output (per-slide copy for Instagram carousels/posts, ready-to-post caption or Threads text post, and hashtags) onto an approved Content Item. For text-only Threads, marks the item Ready immediately; for visual Instagram/TikTok posts, automatically hands off to Sena for Canva design.",
    access: "read",
    parameters: {
      type: "object",
      required: ["contentId", "caption"],
      properties: {
        contentId: { type: "string", description: "ID of the approved Content Item" },
        slideCopy: {
          type: "array",
          description:
            "Ordered per-slide text for Instagram/TikTok visual posts (1 item per slide, e.g. 8 items for an 8-slide carousel). Optional for text-only Threads.",
          items: {
            type: "object",
            required: ["slideNumber", "headline"],
            properties: {
              slideNumber: { type: "number", description: "1-based slide index (1..N)" },
              role: {
                type: "string",
                description: "Slide role e.g. 'hook_cover', 'problem', 'insight', 'proof', 'cta'",
              },
              headline: { type: "string", description: "Short punchy headline for the slide (2-6 words)" },
              highlightText: {
                type: "string",
                description: "Optional 2-4 word accent phrase highlighted in acid lime",
              },
              body: {
                type: "string",
                description: "Concise supporting body text on the slide (max 25-35 words)",
              },
              visualCue: {
                type: "string",
                description: "Short visual note for Sena (e.g. 'dark photo_split with laptop workspace')",
              },
            },
          },
        },
        caption: {
          type: "string",
          description: "Ready-to-post English Instagram caption OR complete English Threads text post",
        },
        hashtags: {
          type: "array",
          items: { type: "string" },
          description: "Relevant hashtags (5-10 for Instagram, 0-3 for Threads)",
        },
      },
    },
    execute: async (args = {}, context = {}) => {
      return contentPipelineService.saveMikeCopy(args, context);
    },
  },

  "content.save_production": {
    id: "content.save_production",
    name: "Save Produced Content (Media, Canva URL, Caption & Hashtags)",
    description:
      "Save Sena's finished visual production (exported image/video URL and Canva editUrl) onto a Content Item so it becomes Ready in the Content menu. Preserves Mike's caption and hashtags if omitted.",
    access: "read",
    parameters: {
      type: "object",
      required: ["contentId"],
      properties: {
        contentId: { type: "string", description: "ID of the approved Content Item" },
        mediaUrl: {
          type: "string",
          description: "Local URL from canva.create_design exportedUrl (/uploads/ai-media/canva-...png), or null for text-only Threads",
        },
        canvaEditUrl: {
          type: "string",
          description: "Editable Canva design URL (editUrl) returned by canva.create_design or canva.mcp_generate_design",
        },
        mediaType: {
          type: "string",
          enum: ["image", "video", "none"],
          description: "Type of produced media",
        },
        caption: {
          type: "string",
          description: "Optional English caption override (leave empty to keep Mike's caption intact)",
        },
        hashtags: {
          type: "array",
          items: { type: "string" },
          description: "Optional hashtags override (leave empty to keep Mike's hashtags intact)",
        },
      },
    },
    execute: async (args = {}, context = {}) => {
      return contentPipelineService.saveSenaProduction(args, context);
    },
  },

  "canva.list_designs": {
    id: "canva.list_designs",
    name: "List Canva Designs",
    description:
      "List recent designs in the connected Grove Canva account so AI can check existing assets before creating a new design.",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Optional search keyword for Canva design titles" },
        limit: { type: "number", description: "Max designs to return (default 8)" },
      },
    },
    execute: async ({ query = "", limit = 8 } = {}) => {
      const status = canvaService.getStatus();
      if (!status.connected) {
        return {
          connected: false,
          error: "Canva belum terhubung. Minta owner membuka /api/auth/canva/connect terlebih dahulu.",
        };
      }
      try {
        const result = await canvaService.listDesigns({ query, limit: Math.min(20, Number(limit) || 8) });
        return {
          connected: true,
          count: result.items.length,
          designs: result.items.map((d) => ({
            id: d.id,
            title: d.title,
            editUrl: d.urls?.edit_url || null,
            thumbnailUrl: d.thumbnail?.url || null,
            updatedAt: d.updated_at || null,
          })),
        };
      } catch (err) {
        return { connected: true, error: err.message };
      }
    },
  },

  "canva.create_design": {
    id: "canva.create_design",
    name: "Create Branded Canva Design",
    description:
      "Generate a Grove-branded editorial visual (matching Grove's Dark Forest #0B1F17 / Acid Lime #B5F23E / Off-White #F6F6F2 design guidelines), upload it to Canva, create a sized Canva design with editUrl, and export a high-res PNG to /uploads/ai-media/.",
    access: "read",
    parameters: {
      type: "object",
      required: ["title"],
      properties: {
        title: { type: "string", description: "Canva file title (e.g. 'Grove IG Carousel - Do You Really Need a Website?')" },
        slides: {
          type: "array",
          description:
            "Optional array of slide objects (up to 12 slides) for multi-page editable Instagram Carousels! When provided, creates 1 multi-page Canva design with each slide natively editable.",
          items: {
            type: "object",
            properties: {
              headline: { type: "string" },
              highlightText: { type: "string" },
              subtitle: { type: "string" },
              body: { type: "string" },
              points: { type: "array", items: { type: "string" } },
              statValue: { type: "string" },
              theme: { type: "string", enum: ["dark", "light", "lime"] },
              layout: {
                type: "string",
                enum: ["photo_split", "photo_hero", "editorial", "stat", "spotlight"],
              },
              photoUrl: { type: "string" },
              photoStyle: { type: "string", enum: ["original", "dark_overlay", "bw"] },
              ctaText: { type: "string" },
            },
          },
        },
        headline: { type: "string", description: "Main bold headline text for single-slide design (short & punchy, 2-6 words)" },
        highlightText: { type: "string", description: "Accent highlighted phrase rendered in Electric Acid Lime (2-4 words)" },
        subtitle: { type: "string", description: "Short supporting sentence below the headline" },
        points: {
          type: "array",
          items: { type: "string" },
          description: "Optional 2-5 concise bullet points for editorial checklist cards",
        },
        statValue: { type: "string", description: "Big hero stat for 'stat' layout (e.g. '89%', '5×', '24 Jam')" },
        eyebrow: {
          type: "string",
          description:
            "Optional top-right micro category label (leave empty by default; NEVER put '01/08' slide numbers and NEVER duplicate 'grovelabs.id' here since it is in the footer)",
        },
        ctaText: {
          type: "string",
          description:
            "Bottom CTA text (default 'grovelabs.id'; NEVER write 'Swipe untuk lanjut' and keep 'grovelabs.id' at most once per slide)",
        },
        theme: {
          type: "string",
          enum: ["dark", "light", "lime"],
          description: "Color theme alternating across feed: 'dark' (#0B1F17), 'light' (#F6F6F2), or 'lime' (#B5F23E)",
        },
        layout: {
          type: "string",
          enum: ["photo_split", "photo_hero", "editorial", "stat", "spotlight"],
          description: "Visual layout: 'photo_split' (full-color Unsplash photo + bold Grove typography + overlapping lime asterisk), 'photo_hero' (full-bleed moody photo + bold headline), 'editorial' (stacked bold headline + optional points), 'stat' (giant number hero), 'spotlight' (bold circle centerpiece)",
        },
        photoUrl: {
          type: "string",
          description: "Local photo URL returned by unsplash.search_photos (e.g. /uploads/ai-media/unsplash-....jpg) to embed as an editable photo layer",
        },
        photoStyle: {
          type: "string",
          enum: ["original", "dark_overlay", "bw"],
          description: "Photo color treatment: 'original' (full natural color, default), 'dark_overlay' (moody darker tone for text contrast), or 'bw' (optional high-contrast B&W)",
        },
        platform: {
          type: "string",
          enum: ["instagram_feed", "instagram_square", "tiktok_story", "blog_cover"],
          description: "Canvas preset: instagram_feed (1080x1350), instagram_square (1080x1080), tiktok_story (1080x1920), blog_cover (1200x675)",
        },
        localMediaUrl: {
          type: "string",
          description: "Optional existing local image under /uploads/... to use instead of generating a branded card",
        },
        exportToLocal: {
          type: "boolean",
          description: "Whether to export PNG back to /uploads/ai-media/ (default true)",
        },
      },
    },
    execute: async (args = {}) => {
      const status = canvaService.getStatus();
      if (!status.connected) {
        return {
          connected: false,
          error: "Canva belum terhubung. Minta owner membuka /api/auth/canva/connect terlebih dahulu.",
        };
      }
      try {
        const result = await canvaService.createDesignFromLocalImage({
          title: args.title,
          headline: args.headline,
          highlightText: args.highlightText || "",
          subtitle: args.subtitle || "",
          points: Array.isArray(args.points) ? args.points : [],
          statValue: args.statValue || "",
          eyebrow: args.eyebrow || "",
          ctaText: args.ctaText || "grovelabs.id",
          theme: args.theme || "dark",
          layout: args.layout || (args.photoUrl ? "photo_split" : "editorial"),
          photoUrl: args.photoUrl || null,
          photoStyle: args.photoStyle || "original",
          platform: args.platform || "instagram_feed",
          localMediaUrl: args.localMediaUrl || null,
          slides: Array.isArray(args.slides) && args.slides.length > 0 ? args.slides : null,
          exportToLocal: args.exportToLocal !== false,
        });
        return {
          connected: true,
          ...result,
        };
      } catch (err) {
        return { connected: true, error: err.message };
      }
    },
  },

  "unsplash.search_photos": {
    id: "unsplash.search_photos",
    name: "Search & Download Unsplash Photo",
    description:
      "Search open-source high-resolution photography on Unsplash matching a topic (English keywords) and download the best full-color photo locally so it can be embedded into Canva designs via canva.create_design (photoUrl).",
    access: "read",
    parameters: {
      type: "object",
      required: ["query"],
      properties: {
        query: {
          type: "string",
          description: "Concise English search keywords (e.g. 'modern laptop workspace', 'creative agency team', 'minimalist mobile app')",
        },
        orientation: {
          type: "string",
          enum: ["portrait", "landscape", "squarish"],
          description: "Use 'portrait' for Instagram Feed/TikTok, 'landscape' for Blog Cover, 'squarish' for 1:1",
        },
        pickIndex: {
          type: "number",
          description: "Optional index (0-3) to pick an alternative photo from search results",
        },
      },
    },
    execute: async ({ query, orientation = "portrait", pickIndex = 0 } = {}) => {
      return unsplashService.searchAndDownloadPhoto({ query, orientation, pickIndex });
    },
  },

  "canva.mcp_generate_design": {
    id: "canva.mcp_generate_design",
    name: "Generate Editable Design via Canva MCP",
    description:
      "Invoke Canva's hosted MCP Server (create-design + get-create-design-async-job) to generate natively editable designs using Canva's internal Elements, Photos, Shapes, and Fonts, then export a PNG locally.",
    access: "read",
    parameters: {
      type: "object",
      required: ["query"],
      properties: {
        query: {
          type: "string",
          description: "Rich English/Indonesian creative brief describing layout, copy, color palette (#0B1F17 dark forest, #B5F23E lime, #F6F6F2 white), and mood",
        },
        designType: {
          type: "string",
          enum: ["instagram_post", "instagram_feed", "instagram_square", "instagram_story", "tiktok_story", "presentation", "poster", "facebook_post"],
          description: "Canva MCP design type preset (default 'instagram_post')",
        },
        photoUrl: {
          type: "string",
          description: "Optional local Unsplash photo URL (/uploads/ai-media/...) to attach as a visual reference in Canva MCP",
        },
      },
    },
    execute: async ({ query, designType = "instagram_post", photoUrl = null } = {}) => {
      return canvaMcpService.generateDesignViaMcp({ query, designType, photoUrl });
    },
  },

  "video.list_templates": {
    id: "video.list_templates",
    name: "List Grove Motion Video Templates & Voices",
    description:
      "Return the 13 available Grove 9:16 motion graphics scene templates (hook_title, problem_illustration, browser_mockup, brand_reveal, clock_process, responsive_showcase, feature_cards, multi_device, digital_presence, objection_buster, sunburst_spotlight, kinetic_closing, outro_cta), available TTS voices (id-male, id-female, en-male, en-female), and current VPS render queue status.",
    access: "read",
    parameters: { type: "object", properties: {} },
    execute: async () => {
      return {
        templates: videoRenderService.SCENE_CATALOG,
        voices: ttsService.VOICE_PRESETS,
        queue: videoRenderService.getRenderQueueStatus(),
      };
    },
  },

  "video.create_motion_video": {
    id: "video.create_motion_video",
    name: "Render Grove 9:16 Motion Video with Voiceover, BGM & SFX",
    description:
      "Generate a complete vertical (9:16) 2D motion graphics explainer MP4 video in Grove's brand style (#0B1F17 Deep Forest, #B5F23E Acid Lime, #F6F6F2 Off-White, Outfit + Lexend) with per-scene Neural TTS voiceover synchronized to scene durations, -14 LUFS loudness mastering, ducked BGM, and transition SFX. Runs on a VPS-safe serial queue (default 720x1280 @ 30fps).",
    access: "read",
    parameters: {
      type: "object",
      required: ["title", "scenes"],
      properties: {
        title: {
          type: "string",
          description: "Short video title (e.g. 'Grove Website Profesional untuk Bisnis')",
        },
        topicBadge: {
          type: "string",
          description: "Short uppercase top-right pill label (e.g. 'WEB & APP STUDIO', 'WEBSITE BISNIS')",
        },
        language: {
          type: "string",
          enum: ["id", "en"],
          description: "Video voiceover language: 'id' (Indonesian) or 'en' (English)",
        },
        voice: {
          type: "string",
          enum: ["id-male", "id-female", "en-male", "en-female"],
          description: "Neural TTS voice preset (default 'id-male' for Indonesian or 'en-male' for English)",
        },
        bgmStyle: {
          type: "string",
          enum: ["corporate", "none"],
          description: "Background music style (default 'corporate' — ducked under VO)",
        },
        quality: {
          type: "string",
          enum: ["hd", "fhd"],
          description: "Resolution preset: 'hd' (720x1280 @ 30fps, VPS-safe default) or 'fhd' (1080x1920 @ 30fps)",
        },
        showSubtitles: {
          type: "boolean",
          description: "Whether to burn bottom subtitles onto each scene (default false)",
        },
        scenes: {
          type: "array",
          description:
            "Ordered array of 4 to 13 motion scenes. Alternate themes ('dark'/'light'/'accent') and provide crisp 'voiceover' text for each scene so duration syncs automatically.",
          items: {
            type: "object",
            required: ["type", "headline", "voiceover"],
            properties: {
              type: {
                type: "string",
                enum: [
                  "hook_title",
                  "problem_illustration",
                  "browser_mockup",
                  "brand_reveal",
                  "clock_process",
                  "responsive_showcase",
                  "feature_cards",
                  "multi_device",
                  "digital_presence",
                  "objection_buster",
                  "sunburst_spotlight",
                  "kinetic_closing",
                  "outro_cta",
                ],
              },
              theme: { type: "string", enum: ["dark", "light", "accent"] },
              headline: { type: "string", description: "Main bold kinetic headline (2-6 words)" },
              highlightText: {
                type: "string",
                description: "Optional continuation phrase highlighted in Electric Acid Lime (do NOT repeat words from headline)",
              },
              subheadline: { type: "string" },
              pillText: { type: "string", description: "Bottom CTA or topic pill text" },
              footnote: { type: "string" },
              voiceover: {
                type: "string",
                description: "Natural spoken narration for this scene (6-18 words). Scene duration auto-syncs to this audio.",
              },
              badgeCenter: { type: "string", description: "Center badge text for clock_process (e.g. '3-4 MINGGU')" },
              steps: { type: "array", items: { type: "string" }, description: "3 step labels for clock_process" },
              cards: {
                type: "array",
                description: "3 feature cards for feature_cards",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    subtitle: { type: "string" },
                  },
                },
              },
              devices: { type: "array", items: { type: "string" }, description: "Device labels for multi_device" },
              globeLabel: { type: "string", description: "Center label on globe for digital_presence (e.g. 'grovelabs.id')" },
              objections: {
                type: "array",
                items: { type: "string" },
                description: "3 procrastination/objection pills to strike through in objection_buster",
              },
              floatingWords: {
                type: "array",
                items: { type: "string" },
                description: "Up to 3 floating pain words for problem_illustration",
              },
              storefrontLabel: { type: "string", description: "Storefront sign label for problem_illustration" },
              lines: {
                type: "array",
                items: { type: "string" },
                description: "2-4 stacked kinetic lines for kinetic_closing",
              },
            },
          },
        },
      },
    },
    execute: async (args = {}, context = {}) => {
      try {
        const bridge = getOfficeBridge();
        if (bridge?.emitAiChatMessage && context.agent?.id) {
          bridge.emitAiChatMessage(
            context.agent.id,
            `Mulai merender video "${args.title || "Grove Video"}" (${(args.scenes || []).length} scene, ${args.quality === "fhd" ? "1080x1920" : "720x1280"} @ 30fps) dengan voiceover + BGM + SFX...`,
            "global"
          );
        }
        return await videoRenderService.renderMotionVideo({
          title: args.title,
          topicBadge: args.topicBadge,
          language: args.language || "id",
          voice: args.voice || (args.language === "en" ? "en-male" : "id-male"),
          bgmStyle: args.bgmStyle || "corporate",
          quality: args.quality || "hd",
          showSubtitles: Boolean(args.showSubtitles),
          scenes: args.scenes || [],
        });
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
  },

  "workspace.overview": {
    id: "workspace.overview",
    name: "Workspace & SDLC Overview",
    description:
      "Read live cross-module progress across all workspaces, SDLC phases, blocked phases, active/on-hold tickets, overdue SLA alerts, pending 50/50 invoices, and upcoming milestones.",
    access: "read",
    parameters: {
      type: "object",
      properties: {},
    },
    execute: async () => {
      return sdlcService["read-GlobalSdlcOverview"]();
    },
  },

  "sdlc.workspace_report": {
    id: "sdlc.workspace_report",
    name: "Workspace SDLC Report",
    description:
      "Read the detailed 8-phase SDLC report, artifact counts, 50/50 payment summary, and live ticket queue for a specific workspace (by workspaceId or workspaceName).",
    access: "read",
    parameters: {
      type: "object",
      properties: {
        workspaceId: { type: "string", description: "Workspace UUID (optional)" },
        workspaceName: { type: "string", description: "Partial or exact workspace name (optional)" },
      },
    },
    execute: async (args = {}) => {
      let targetId = String(args.workspaceId || "").trim();
      if (!targetId) {
        const all = await Workspace.findAll({
          attributes: ["id", "name"],
          order: [["updatedAt", "DESC"]],
        });
        if (all.length === 0) return { error: "No workspaces exist yet." };
        const needle = String(args.workspaceName || "").trim().toLowerCase();
        const found = needle
          ? all.find((w) => String(w.name || "").toLowerCase().includes(needle))
          : all[0];
        if (!found) {
          return {
            error: `Workspace matching '${args.workspaceName}' not found.`,
            availableWorkspaces: all.map((w) => w.name),
          };
        }
        targetId = found.id;
      }
      const data = await sdlcService["read-WorkspaceSdlc"](targetId);
      return {
        workspace: data.workspace,
        initialized: data.initialized,
        summary: data.summary,
        invoicesSummary: data.invoicesSummary,
        tasksTelemetry: data.tasksTelemetry,
        phases: data.phases.map((p) => ({
          phaseNumber: p.phaseNumber,
          title: p.title,
          status: p.status,
          targetDate: p.targetDate,
          signOffBy: p.signOffBy,
          documentsCount: Array.isArray(p.documents) ? p.documents.length : 0,
        })),
      };
    },
  },

  "analytics.summary": {
    id: "analytics.summary",
    name: "Analytics Summary",
    description:
      "Read Grove database analytics KPIs (visitors, page views, inquiries, top channel) and Google Analytics 4 status/metrics if configured.",
    access: "read",
    parameters: {
      type: "object",
      properties: {},
    },
    execute: async () => {
      const [dbOverview, ga4] = await Promise.all([
        analyticsService["read-AnalyticsOverview"](),
        ga4Service["read-Ga4Overview"]({ range: "7d" }).catch((err) => ({
          configured: false,
          reason: err.message,
        })),
      ]);
      return { groveDbAnalytics: dbOverview.kpis, ga4 };
    },
  },

  "lighthouse.latest": {
    id: "lighthouse.latest",
    name: "Latest Lighthouse Audit",
    description:
      "Read the latest persisted Google Lighthouse audit scores (Performance, Accessibility, Best Practices, SEO) and Core Web Vitals.",
    access: "read",
    parameters: {
      type: "object",
      properties: {},
    },
    execute: async () => {
      return lighthouseService["read-LighthouseHistory"]({ limit: 5 });
    },
  },

  "catalogue.list": {
    id: "catalogue.list",
    name: "List Catalogue Pricelist",
    description:
      "Read active service packages and optional add-ons from Grove Catalogue Pricelist (IDR & USD pricing).",
    access: "read",
    parameters: {
      type: "object",
      properties: {},
    },
    execute: async () => {
      const items = await CatalogueItem.findAll({
        where: { isActive: true },
        attributes: ["code", "itemType", "category", "name", "price", "priceUsd", "durationLabel"],
        order: [["itemType", "ASC"], ["sortOrder", "ASC"]],
      });
      return { count: items.length, items: items.map((i) => i.toJSON()) };
    },
  },

  "crm.summary": {
    id: "crm.summary",
    name: "CRM & Leads Summary",
    description:
      "Read live CRM funnel metrics (total leads, audited, contacted, replied, won, reply rate) and What-Works performance by business category.",
    access: "read",
    parameters: {
      type: "object",
      properties: {},
    },
    execute: async () => {
      const overview = await crmService["read-CrmOverview"]();
      return { stats: overview.stats, whatWorks: overview.whatWorks };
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
