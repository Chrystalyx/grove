const { responseHelper } = require("../helpers");

const errorMiddleware = {
  "handle-NotFound": (req, res) => {
    res
      .status(404)
      .json(
        responseHelper["format-ErrorResponse"](
          `Cannot ${req.method} ${req.originalUrl} - Endpoint not found`,
          404
        )
      );
  },

  "handle-CentralizedError": (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal server error";
    let errorDetails = null;

    // Handle Sequelize validation errors
    if (err.name === "SequelizeValidationError") {
      statusCode = 400;
      message = "Validation error";
      errorDetails = err.errors.map((e) => ({
        field: e.path,
        message: e.message,
      }));
    }

    // Handle Sequelize unique constraint errors
    if (err.name === "SequelizeUniqueConstraintError") {
      statusCode = 409;
      message = "Resource conflict: duplicate value already exists";
      errorDetails = err.errors.map((e) => ({
        field: e.path,
        message: e.message,
      }));
    }

    // Handle JWT authentication errors
    if (err.name === "JsonWebTokenError") {
      statusCode = 401;
      message = "Invalid access token";
    }

    if (err.name === "TokenExpiredError") {
      statusCode = 401;
      message = "Access token has expired";
    }

    // Log error in development or server errors
    if (process.env.NODE_ENV === "development" || statusCode >= 500) {
      console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);
    }

    res
      .status(statusCode)
      .json(responseHelper["format-ErrorResponse"](message, statusCode, errorDetails));
  },
};

module.exports = errorMiddleware;
