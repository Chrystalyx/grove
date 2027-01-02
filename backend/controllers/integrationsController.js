const lighthouseService = require("../services/lighthouseService");
const ga4Service = require("../services/ga4Service");
const websiteContentService = require("../services/websiteContentService");
const nineRouterClient = require("../services/ai/nineRouterClient");
const {
  db,
  CatalogueItem,
  Project,
  Blog,
  CrmLead,
} = require("../models");
const { responseHelper } = require("../helpers");

const STUDIO_PROFILE_SECTION = "studio-profile";
const STUDIO_PROFILE_LABELS = {
  studioName: "Studio Name",
  whatsappNumber: "WhatsApp Number",
  contactEmail: "Contact Email",
  bankName: "Bank Name",
  bankAccountNumber: "Bank Account Number",
  bankAccountHolder: "Bank Account Holder",
  swiftCode: "SWIFT Code",
};
const STUDIO_PROFILE_KEYS = Object.keys(STUDIO_PROFILE_LABELS);

const integrationsController = {
  "read-IntegrationsStatus": async (req, res, next) => {
    try {
      const telegramConfigured = Boolean(
        String(process.env.TELEGRAM_BOT_TOKEN || "").trim() &&
          String(process.env.TELEGRAM_ALLOWED_CHAT_IDS || "").trim()
      );
      const lighthouseApiKeyConfigured = Boolean(
        String(process.env.PAGESPEED_API_KEY || "").trim()
      );
      const ga4Status = ga4Service["get-Ga4ConfigStatus"]();

      return res.json(
        responseHelper["format-SuccessResponse"](
          {
            telegram: { configured: telegramConfigured },
            lighthouse: {
              configured: true,
              apiKeyConfigured: lighthouseApiKeyConfigured,
              defaultUrl: String(process.env.LIGHTHOUSE_DEFAULT_URL || "").trim(),
            },
            ga4: ga4Status,
          },
          "Integration status retrieved successfully"
        )
      );
    } catch (err) {
      return next(err);
    }
  },

  "read-LighthouseHistory": async (req, res, next) => {
    try {
      const data = await lighthouseService["read-LighthouseHistory"]({
        limit: req.query.limit,
      });
      return res.json(
        responseHelper["format-SuccessResponse"](
          data,
          "Lighthouse audit history retrieved successfully"
        )
      );
    } catch (err) {
      return next(err);
    }
  },

  "run-LighthouseAudit": async (req, res, next) => {
    try {
      const created = await lighthouseService["run-LighthouseAudit"]({
        url: req.body?.url,
        strategy: req.body?.strategy,
        createdById: req.user?.id || null,
      });
      return res.status(201).json(
        responseHelper["format-SuccessResponse"](
          created,
          "Lighthouse audit completed and saved"
        )
      );
    } catch (err) {
      return next(err);
    }
  },

  "read-Ga4Overview": async (req, res, next) => {
    try {
      const data = await ga4Service["read-Ga4Overview"]({
        range: req.query.range,
      });
      return res.json(
        responseHelper["format-SuccessResponse"](
          data,
          data.configured
            ? "Google Analytics 4 overview retrieved successfully"
            : "Google Analytics 4 is not configured"
        )
      );
    } catch (err) {
      return next(err);
    }
  },

  "read-Diagnostics": async (req, res, next) => {
    try {
      const dbStart = Date.now();
      let dbOk = false;
      let dbLatencyMs = null;
      try {
        await db.authenticate();
        dbLatencyMs = Date.now() - dbStart;
        dbOk = true;
      } catch {
        dbOk = false;
      }

      const router = await nineRouterClient.checkHealth().catch(() => ({
        online: false,
        hasApiKey: false,
        models: [],
      }));

      const checks = [
        {
          id: "mysql",
          label: "MySQL Database",
          status: dbOk ? "ok" : "error",
          detail: dbOk ? `Connected (${dbLatencyMs} ms)` : "Unreachable",
        },
        {
          id: "9router",
          label: "9Router AI Gateway",
          status: router.online && router.hasApiKey ? "ok" : router.online ? "warn" : "offline",
          detail: router.online
            ? router.hasApiKey
              ? `Online (${router.models?.length || 0} models)`
              : "Online (API key missing)"
            : "Offline (deterministic fallbacks active)",
        },
        {
          id: "smtp",
          label: "Gmail SMTP Email",
          status:
            process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
              ? "ok"
              : "unconfigured",
          detail:
            process.env.SMTP_HOST && process.env.SMTP_USER
              ? `Configured (${process.env.SMTP_HOST})`
              : "Not configured",
        },
        {
          id: "telegram",
          label: "Telegram Bot Bridge",
          status:
            process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_ALLOWED_CHAT_IDS
              ? "ok"
              : "unconfigured",
          detail: process.env.TELEGRAM_BOT_TOKEN
            ? "Active (/ops, /report)"
            : "Not configured",
        },
        {
          id: "recaptcha",
          label: "Google reCAPTCHA v3",
          status: process.env.RECAPTCHA_SECRET_KEY ? "ok" : "unconfigured",
          detail: process.env.RECAPTCHA_SECRET_KEY
            ? `Active (min score ${process.env.RECAPTCHA_MIN_SCORE || "0.5"})`
            : "Not configured",
        },
        {
          id: "lighthouse",
          label: "Google Lighthouse (PSI)",
          status: "ok",
          detail: process.env.PAGESPEED_API_KEY
            ? "API key configured"
            : "Public quota active",
        },
        {
          id: "ga4",
          label: "Google Analytics 4",
          status: ga4Service["get-Ga4ConfigStatus"]().configured ? "ok" : "unconfigured",
          detail: ga4Service["get-Ga4ConfigStatus"]().configured
            ? `Property ID ${process.env.GA4_PROPERTY_ID}`
            : "Not configured",
        },
      ];

      return res.json(
        responseHelper["format-SuccessResponse"](
          { checks, checkedAt: new Date().toISOString() },
          "System diagnostics completed"
        )
      );
    } catch (err) {
      return next(err);
    }
  },

  "export-BackupJson": async (req, res, next) => {
    try {
      const [catalogue, projects, blogs, crmLeads] = await Promise.all([
        CatalogueItem.findAll({ order: [["sortOrder", "ASC"]] }),
        Project.findAll({ order: [["orderIndex", "ASC"]] }),
        Blog.findAll({ order: [["createdAt", "DESC"]] }),
        CrmLead.findAll({ order: [["createdAt", "DESC"]] }),
      ]);

      return res.json(
        responseHelper["format-SuccessResponse"](
          {
            exportedAt: new Date().toISOString(),
            version: "1.0",
            counts: {
              catalogue: catalogue.length,
              projects: projects.length,
              blogs: blogs.length,
              crmLeads: crmLeads.length,
            },
            data: { catalogue, projects, blogs, crmLeads },
          },
          "Backup snapshot generated"
        )
      );
    } catch (err) {
      return next(err);
    }
  },

  "read-StudioProfile": async (req, res, next) => {
    try {
      const { sections } = await websiteContentService["read-WebsiteContent"](
        STUDIO_PROFILE_SECTION
      );
      const sectionData = sections?.[STUDIO_PROFILE_SECTION] || {};
      const profile = {};
      for (const key of STUDIO_PROFILE_KEYS) {
        profile[key] = sectionData[key]?.value || "";
      }
      return res.json(
        responseHelper["format-SuccessResponse"](profile, "Studio profile retrieved")
      );
    } catch (err) {
      return next(err);
    }
  },

  "update-StudioProfile": async (req, res, next) => {
    try {
      const body = req.body || {};
      const items = [];
      const updated = {};
      for (const key of STUDIO_PROFILE_KEYS) {
        if (body[key] === undefined) continue;
        const val = String(body[key] || "").trim();
        updated[key] = val;
        items.push({
          sectionKey: STUDIO_PROFILE_SECTION,
          fieldKey: key,
          fieldLabel: STUDIO_PROFILE_LABELS[key],
          fieldType: "text",
          fieldValue: val,
        });
      }
      if (items.length > 0) {
        await websiteContentService["update-WebsiteContent"](items);
      }
      return res.json(
        responseHelper["format-SuccessResponse"](updated, "Studio profile updated")
      );
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = integrationsController;
