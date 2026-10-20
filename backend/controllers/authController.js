const authService = require("../services/authService");
const { responseHelper } = require("../helpers");

const authController = {
  "process-LoginUser": async (req, res, next) => {
    try {
      const identifier = req.body.username || req.body.email;
      const password = req.body.password;

      const result = await authService["process-LoginUser"]({
        identifier,
        password,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Authentication successful"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-CurrentUser": async (req, res, next) => {
    try {
      // req.user has already been populated by authenticate-JwtToken middleware
      const permissions = {
        canManageUsers: req.user.role === "Super Admin",
        canManageWorkspaces: ["Super Admin", "Lead Developer"].includes(req.user.role),
        canManageFinance: req.user.role === "Super Admin",
        canManageCMS: req.user.role === "Super Admin",
      };

      const userProfile = {
        ...req.user.toJSON(),
        permissions,
      };

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            userProfile,
            "User profile retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "process-LogoutUser": async (req, res, next) => {
    try {
      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            null,
            "Logged out successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-UserPassword": async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      await authService["update-UserPassword"]({
        userId,
        currentPassword,
        newPassword,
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
};

module.exports = authController;
