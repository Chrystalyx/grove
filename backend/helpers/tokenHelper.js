const jwt = require("jsonwebtoken");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const JWT_SECRET = process.env.JWT_SECRET || "grove_default_jwt_secret_dev_2026";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

const tokenHelper = {
  "generate-AccessToken": (payload, expiresIn = JWT_EXPIRES_IN) => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
  },

  "verify-AccessToken": (token) => {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return null;
    }
  },

  "extract-BearerToken": (authHeader) => {
    if (!authHeader || typeof authHeader !== "string") return null;
    if (authHeader.startsWith("Bearer ")) {
      return authHeader.substring(7).trim();
    }
    return authHeader.trim();
  },
};

module.exports = tokenHelper;
