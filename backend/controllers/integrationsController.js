const lighthouseService = require("../services/lighthouseService");
const ga4Service = require("../services/ga4Service");
const { responseHelper } = require("../helpers");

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
};

module.exports = integrationsController;
