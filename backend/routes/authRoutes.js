const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

// Public route: Login
router.post("/login", authController["process-LoginUser"]);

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
