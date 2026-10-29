const blogService = require("../services/blogService");
const { responseHelper } = require("../helpers");

const blogController = {
  "read-Blogs": async (req, res, next) => {
    try {
      const { category, status, search, page, limit, sort, order } = req.query;
      const result = await blogService["read-BlogsList"]({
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
            "Blog articles retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-BlogDetail": async (req, res, next) => {
    try {
      const { slugOrId } = req.params;
      const blog = await blogService["read-BlogDetail"](slugOrId);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            blog,
            "Blog article retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-Blog": async (req, res, next) => {
    try {
      const blog = await blogService["create-Blog"](req.body);

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            blog,
            "Blog article created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-Blog": async (req, res, next) => {
    try {
      const { id } = req.params;
      const blog = await blogService["update-Blog"](id, req.body);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            blog,
            "Blog article updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-Blog": async (req, res, next) => {
    try {
      const { id } = req.params;
      const force = req.query.force === "true";
      const result = await blogService["delete-Blog"](id, { force });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Blog article deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = blogController;
