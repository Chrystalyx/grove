const catalogueService = require("../services/catalogueService");
const { responseHelper } = require("../helpers");

const catalogueController = {
  "read-CatalogueList": async (req, res, next) => {
    try {
      const { itemType, category, isActive, search } = req.query;
      const result = await catalogueService["read-CatalogueList"]({
        itemType,
        category,
        isActive,
        search,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Catalogue pricelist retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-CatalogueJson": async (req, res, next) => {
    try {
      const activeOnly = req.query.activeOnly === "true";
      const result = await catalogueService["read-CatalogueJson"]({ activeOnly });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Catalogue pricelist JSON generated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-CatalogueItem": async (req, res, next) => {
    try {
      const created = await catalogueService["create-CatalogueItem"](req.body);

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            created,
            "Catalogue item created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-CatalogueItem": async (req, res, next) => {
    try {
      const updated = await catalogueService["update-CatalogueItem"](
        req.params.id,
        req.body
      );

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updated,
            "Catalogue item updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-CatalogueItem": async (req, res, next) => {
    try {
      const force = req.query.force === "true";
      const deleted = await catalogueService["delete-CatalogueItem"](
        req.params.id,
        force
      );

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            deleted,
            "Catalogue item deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "import-CatalogueJson": async (req, res, next) => {
    try {
      const result = await catalogueService["import-CatalogueJson"](req.body);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Catalogue pricelist JSON imported successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "calculate-Estimate": async (req, res, next) => {
    try {
      const { brief, language, currency } = req.body || {};
      const result = await catalogueService["calculate-Estimate"]({
        brief,
        language,
        currency,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Project estimate calculated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = catalogueController;
