const { tokenHelper, responseHelper } = require("../helpers");
const { User } = require("../models");

const authMiddleware = {
  "authenticate-JwtToken": async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = tokenHelper["extract-BearerToken"](authHeader);

    if (!token) {
      return res
        .status(401)
        .json(
          responseHelper["format-ErrorResponse"](
            "Access denied: authorization token is required",
            401
          )
        );
    }

    const decoded = tokenHelper["verify-AccessToken"](token);
    if (!decoded || !decoded.id) {
      return res
        .status(401)
        .json(
          responseHelper["format-ErrorResponse"](
            "Access denied: invalid or expired token",
            401
          )
        );
    }

    try {
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ["password"] },
      });

      if (!user) {
        return res
          .status(401)
          .json(
            responseHelper["format-ErrorResponse"](
              "Access denied: user account no longer exists",
              401
            )
          );
      }

      if (user.status !== "active") {
        return res
          .status(403)
          .json(
            responseHelper["format-ErrorResponse"](
              `Access denied: your account is currently ${user.status}`,
              403
            )
          );
      }

      req.user = user;
      next();
    } catch (err) {
      next(err);
    }
  },

  "authorize-UserRole": (...allowedRoles) => {
    return (req, res, next) => {
      if (!req.user || !req.user.role) {
        return res
          .status(403)
          .json(
            responseHelper["format-ErrorResponse"](
              "Access forbidden: user role not verified",
              403
            )
          );
      }

      if (!allowedRoles.includes(req.user.role)) {
        return res
          .status(403)
          .json(
            responseHelper["format-ErrorResponse"](
              `Access forbidden: required role [${allowedRoles.join(", ")}], but current role is [${req.user.role}]`,
              403
            )
          );
      }

      next();
    };
  },
};

module.exports = authMiddleware;
