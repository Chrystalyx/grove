const projectService = require("../services/projectService");
const { responseHelper } = require("../helpers");

const projectController = {
  "read-Projects": async (req, res, next) => {
    try {
      const { category, status, search, page, limit, sort, order } = req.query;
      const result = await projectService["read-ProjectsList"]({
        category,
        status,
        search,
        page,
        limit,
        sort,
        order,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Projects retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-ProjectDetail": async (req, res, next) => {
    try {
      const { slugOrId } = req.params;
      const project = await projectService["read-ProjectDetail"](slugOrId);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            project,
            "Project details retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-Project": async (req, res, next) => {
    try {
      const project = await projectService["create-Project"](req.body);

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            project,
            "Project created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-Project": async (req, res, next) => {
    try {
      const { id } = req.params;
      const project = await projectService["update-Project"](id, req.body);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            project,
            "Project updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "translate-Project": async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await projectService["translate-Project"](id, {
        targetLang: req.body?.targetLang,
        force: Boolean(req.body?.force),
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            result.translated
              ? "Project translated successfully"
              : result.cached
                ? "Loaded cached project translation"
                : result.skippedReason || "Translation skipped"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-Project": async (req, res, next) => {
    try {
      const { id } = req.params;
      const force = req.query.force === "true";
      const result = await projectService["delete-Project"](id, { force });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Project deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = projectController;
