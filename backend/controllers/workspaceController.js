const workspaceService = require("../services/workspaceService");
const { responseHelper } = require("../helpers");

const workspaceController = {
  "read-WorkspaceList": async (req, res, next) => {
    try {
      const { page, limit, search, category } = req.query;
      const result = await workspaceService["read-WorkspaceList"]({
        page,
        limit,
        search,
        category,
      });

      res
        .status(200)
        .json(
          responseHelper["format-PaginatedResponse"](
            result.data,
            result.pagination,
            "Workspaces retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-Workspace": async (req, res, next) => {
    try {
      const {
        name,
        description,
        category,
        categoryColor,
        iconColor,
        ownerId,
        plan,
        billingAmount,
        members,
      } = req.body;

      const newWorkspace = await workspaceService["create-Workspace"]({
        name,
        description,
        category,
        categoryColor,
        iconColor,
        ownerId: ownerId || (req.user ? req.user.id : null),
        plan,
        billingAmount,
        members,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            newWorkspace,
            "Workspace created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-WorkspaceDetail": async (req, res, next) => {
    try {
      const { id } = req.params;
      const workspace = await workspaceService["read-WorkspaceDetail"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            workspace,
            "Workspace details retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-Workspace": async (req, res, next) => {
    try {
      const { id } = req.params;
      const updatedWorkspace = await workspaceService["update-Workspace"](id, req.body);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updatedWorkspace,
            "Workspace updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-Workspace": async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await workspaceService["delete-Workspace"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Workspace deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-WorkspaceMember": async (req, res, next) => {
    try {
      const { id: workspaceId } = req.params;
      const { userId, role } = req.body;

      const result = await workspaceService["create-WorkspaceMember"]({
        workspaceId,
        userId,
        role,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Workspace member added successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-WorkspaceMember": async (req, res, next) => {
    try {
      const { id: workspaceId, userId } = req.params;
      const result = await workspaceService["delete-WorkspaceMember"]({
        workspaceId,
        userId,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Workspace member removed successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = workspaceController;
