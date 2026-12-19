const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const { responseHelper } = require("../helpers");

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const securityMiddleware = {
  "configure-Helmet": () => {
    return helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    });
  },

  "configure-Cors": () => {
    return cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, curl, or Postman)
        if (!origin) return callback(null, true);

        const allowedOrigins = [
          FRONTEND_URL,
          "http://localhost:5173",
          "http://127.0.0.1:5173",
        ];

        if (allowedOrigins.includes(origin) || process.env.NODE_ENV === "development") {
          return callback(null, true);
        }

        return callback(new Error("CORS policy violation: Origin not allowed"), false);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    });
  },

  "configure-GeneralRateLimiter": () => {
    return rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 200,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        res
          .status(429)
          .json(
            responseHelper["format-ErrorResponse"](
              "Too many requests from this IP, please try again after 15 minutes",
              429
            )
          );
      },
    });
  },

  "configure-EstimateRateLimiter": () => {
    return rateLimit({
      windowMs: 60 * 1000,
      max: 5,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        res
          .status(429)
          .json(
            responseHelper["format-ErrorResponse"](
              "Too many estimate requests from this IP. Please wait a minute and try again.",
              429
            )
          );
      },
    });
  },

  "configure-AuthRateLimiter": () => {
    return rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 10,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        res
          .status(429)
          .json(
            responseHelper["format-ErrorResponse"](
              "Too many login attempts, account temporarily restricted. Please try again after 15 minutes",
              429
            )
          );
      },
    });
  },
};

module.exports = securityMiddleware;
