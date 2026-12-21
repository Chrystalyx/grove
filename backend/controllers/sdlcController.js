const sdlcService = require("../services/sdlcService");
const { responseHelper } = require("../helpers");

const sdlcController = {
  "read-GlobalSdlcOverview": async (req, res, next) => {
    try {
      const data = await sdlcService["read-GlobalSdlcOverview"]();
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](data, "Global SDLC overview retrieved successfully"));
    } catch (err) {
      next(err);
    }
  },

  "sync-PhaseToCalendar": async (req, res, next) => {
    try {
      const data = await sdlcService["sync-PhaseToCalendar"](req.params.phaseId, req.user?.id || null);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](data, "Phase milestone synced to calendar"));
    } catch (err) {
      next(err);
    }
  },

  "draft-ProjectFromSdlc": async (req, res, next) => {
    try {
      const data = await sdlcService["draft-ProjectFromSdlc"](req.params.workspaceId);
      res
        .status(201)
        .json(responseHelper["format-SuccessResponse"](data, "Portfolio project draft created from SDLC"));
    } catch (err) {
      next(err);
    }
  },

  "draft-BlogFromSdlc": async (req, res, next) => {
    try {
      const data = await sdlcService["draft-BlogFromSdlc"](req.params.workspaceId, req.user || null);
      res
        .status(201)
        .json(responseHelper["format-SuccessResponse"](data, "Blog retrospective draft created from SDLC"));
    } catch (err) {
      next(err);
    }
  },

  "read-WorkspaceSdlc": async (req, res, next) => {
    try {
      const data = await sdlcService["read-WorkspaceSdlc"](req.params.workspaceId);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](data, "Workspace SDLC retrieved successfully"));
    } catch (err) {
      next(err);
    }
  },

  "initialize-WorkspaceSdlc": async (req, res, next) => {
    try {
      const data = await sdlcService["initialize-WorkspaceSdlc"](
        req.params.workspaceId,
        req.user?.id || null
      );
      res
        .status(201)
        .json(responseHelper["format-SuccessResponse"](data, "Full SDLC initialized successfully"));
    } catch (err) {
      next(err);
    }
  },

  "export-WorkspaceSdlcMarkdown": async (req, res, next) => {
    try {
      const data = await sdlcService["export-WorkspaceSdlcMarkdown"](req.params.workspaceId);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](data, "SDLC dossier exported successfully"));
    } catch (err) {
      next(err);
    }
  },

  "update-SdlcPhase": async (req, res, next) => {
    try {
      const data = await sdlcService["update-SdlcPhase"](req.params.phaseId, req.body);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](data, "SDLC phase updated successfully"));
    } catch (err) {
      next(err);
    }
  },

  "create-SdlcDocument": async (req, res, next) => {
    try {
      const data = await sdlcService["create-SdlcDocument"](req.params.phaseId, req.body);
      res
        .status(201)
        .json(responseHelper["format-SuccessResponse"](data, "SDLC document created successfully"));
    } catch (err) {
      next(err);
    }
  },

  "update-SdlcDocument": async (req, res, next) => {
    try {
      const data = await sdlcService["update-SdlcDocument"](req.params.docId, req.body);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](data, "SDLC document updated successfully"));
    } catch (err) {
      next(err);
    }
  },

  "delete-SdlcDocument": async (req, res, next) => {
    try {
      const force = req.query.force === "true";
      const data = await sdlcService["delete-SdlcDocument"](req.params.docId, force);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](data, "SDLC document deleted successfully"));
    } catch (err) {
      next(err);
    }
  },
};

module.exports = sdlcController;
