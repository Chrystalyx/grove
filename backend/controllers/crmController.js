const crmService = require("../services/crmService");
const { responseHelper } = require("../helpers");

const crmController = {
  "read-CrmOverview": async (req, res, next) => {
    try {
      const data = await crmService["read-CrmOverview"]();
      return res.json(responseHelper["format-SuccessResponse"](data, "CRM overview retrieved successfully"));
    } catch (err) {
      return next(err);
    }
  },

  "read-CrmLeads": async (req, res, next) => {
    try {
      const data = await crmService["read-CrmLeads"](req.query);
      return res.json(responseHelper["format-SuccessResponse"](data, "CRM leads retrieved successfully"));
    } catch (err) {
      return next(err);
    }
  },

  "read-CrmLeadDetail": async (req, res, next) => {
    try {
      const data = await crmService["read-CrmLeadDetail"](req.params.id);
      return res.json(responseHelper["format-SuccessResponse"](data, "CRM lead retrieved successfully"));
    } catch (err) {
      return next(err);
    }
  },

  "create-CrmLead": async (req, res, next) => {
    try {
      const data = await crmService["create-CrmLead"](req.body, req.user?.id || null);
      return res.status(201).json(responseHelper["format-SuccessResponse"](data, "CRM lead created successfully"));
    } catch (err) {
      return next(err);
    }
  },

  "import-CrmLeads": async (req, res, next) => {
    try {
      const data = await crmService["import-CrmLeads"](req.body?.rows, req.user?.id || null);
      return res.status(201).json(responseHelper["format-SuccessResponse"](data, "CRM leads imported successfully"));
    } catch (err) {
      return next(err);
    }
  },

  "update-CrmLead": async (req, res, next) => {
    try {
      const data = await crmService["update-CrmLead"](req.params.id, req.body, req.user?.id || null);
      return res.json(responseHelper["format-SuccessResponse"](data, "CRM lead updated successfully"));
    } catch (err) {
      return next(err);
    }
  },

  "delete-CrmLead": async (req, res, next) => {
    try {
      const data = await crmService["delete-CrmLead"](req.params.id);
      return res.json(responseHelper["format-SuccessResponse"](data, "CRM lead deleted successfully"));
    } catch (err) {
      return next(err);
    }
  },

  "audit-CrmLead": async (req, res, next) => {
    try {
      const data = await crmService["audit-CrmLead"](
        req.params.id,
        req.user?.id || null,
        req.body?.language || "id"
      );
      return res.json(responseHelper["format-SuccessResponse"](data, "Lead website audited successfully"));
    } catch (err) {
      return next(err);
    }
  },

  "build-OutreachPayload": async (req, res, next) => {
    try {
      const data = await crmService["build-OutreachPayload"](
        req.params.id,
        req.user?.id || null,
        req.body || {}
      );
      return res.json(responseHelper["format-SuccessResponse"](data, "Outreach payload prepared"));
    } catch (err) {
      return next(err);
    }
  },

  "send-OfficialWhatsApp": async (req, res, next) => {
    try {
      const data = await crmService["send-OfficialWhatsApp"](
        req.params.id,
        req.user?.id || null,
        req.body || {}
      );
      return res.json(responseHelper["format-SuccessResponse"](data, "WhatsApp message sent via official API"));
    } catch (err) {
      return next(err);
    }
  },

  "add-LeadNote": async (req, res, next) => {
    try {
      const data = await crmService["add-LeadNote"](req.params.id, req.body?.note, req.user?.id || null);
      return res.status(201).json(responseHelper["format-SuccessResponse"](data, "Note added to lead"));
    } catch (err) {
      return next(err);
    }
  },

  "convert-LeadToWorkspace": async (req, res, next) => {
    try {
      const data = await crmService["convert-LeadToWorkspace"](
        req.params.id,
        req.body || {},
        req.user?.id || null
      );
      return res.status(201).json(responseHelper["format-SuccessResponse"](data, "Lead converted to workspace"));
    } catch (err) {
      return next(err);
    }
  },

  "discover-OpenStreetMapLeads": async (req, res, next) => {
    try {
      const data = await crmService["discover-OpenStreetMapLeads"](req.body || {}, req.user?.id || null);
      return res.status(201).json(responseHelper["format-SuccessResponse"](data, "OpenStreetMap lead discovery completed"));
    } catch (err) {
      return next(err);
    }
  },

  "discover-WebSearchLeads": async (req, res, next) => {
    try {
      const data = await crmService["discover-WebSearchLeads"](req.body || {}, req.user?.id || null);
      return res.status(201).json(responseHelper["format-SuccessResponse"](data, "Web search lead discovery completed"));
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = crmController;
