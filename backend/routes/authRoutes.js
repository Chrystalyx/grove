const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const securityMiddleware = require("../middleware/securityMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

// Public route: Login with dedicated brute-force rate limiter
router.post(
  "/login",
  securityMiddleware["configure-AuthRateLimiter"](),
  authController["process-LoginUser"]
);

// Protected routes: Require valid JWT token
router.get(
  "/me",
  authMiddleware["authenticate-JwtToken"],
  authController["read-CurrentUser"]
);

router.post(
  "/logout",
  authMiddleware["authenticate-JwtToken"],
  authController["process-LogoutUser"]
);

router.put(
  "/password",
  authMiddleware["authenticate-JwtToken"],
  authController["update-UserPassword"]
);

module.exports = router;
