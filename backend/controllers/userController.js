const userService = require("../services/userService");
const { responseHelper } = require("../helpers");

const userController = {
  "read-UserKpi": async (req, res, next) => {
    try {
      const kpis = await userService["read-UserKpi"]();

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            kpis,
            "User KPI metrics retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-UserList": async (req, res, next) => {
    try {
      const { page, limit, role, status, search } = req.query;

      const result = await userService["read-UserList"]({
        page,
        limit,
        role,
        status,
        search,
      });

      res
        .status(200)
        .json(
          responseHelper["format-PaginatedResponse"](
            result.data,
            result.pagination,
            "Users retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-User": async (req, res, next) => {
    try {
      const {
        username,
        name,
        email,
        password,
        role,
        status,
        avatar,
      } = req.body;

      const newUser = await userService["create-User"]({
        username,
        name,
        email,
        password,
        role,
        status,
        avatar,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            newUser,
            "User created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-UserDetail": async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = await userService["read-UserDetail"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            user,
            "User details retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-User": async (req, res, next) => {
    try {
      const { id } = req.params;
      const updatedUser = await userService["update-User"](id, req.body);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updatedUser,
            "User updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-User": async (req, res, next) => {
    try {
      const { id } = req.params;
      const requesterId = req.user.id;

      const result = await userService["delete-User"]({
        userId: id,
        requesterId,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "User deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-UserPassword": async (req, res, next) => {
    try {
      const { id } = req.params;
      const { currentPassword, newPassword, confirmPassword } = req.body;

      await userService["update-UserPassword"]({
        userId: id,
        currentPassword,
        newPassword,
        confirmPassword,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            null,
            "Password updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-UserAvatar": async (req, res, next) => {
    try {
      const { id } = req.params;
      const { avatar } = req.body;

      const updatedUser = await userService["update-User"](id, { avatar });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updatedUser,
            "Profile picture updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = userController;
