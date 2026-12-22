const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const recaptchaMiddleware = require("../middleware/recaptchaMiddleware");

// Public route: Login (protected by reCAPTCHA v3 when RECAPTCHA_SECRET_KEY is configured)
router.post(
  "/login",
  recaptchaMiddleware["verify-RecaptchaToken"]("admin_login"),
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
