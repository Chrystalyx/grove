const express = require("express");
const router = express.Router();

const catalogueController = require("../controllers/catalogueController");
const authMiddleware = require("../middleware/authMiddleware");
const securityMiddleware = require("../middleware/securityMiddleware");
const recaptchaMiddleware = require("../middleware/recaptchaMiddleware");

const estimateRateLimiter = securityMiddleware["configure-EstimateRateLimiter"]();

// Public endpoints (Landing Page Estimate & read-only catalogue)
router.get("/", catalogueController["read-CatalogueList"]);
router.get("/json", catalogueController["read-CatalogueJson"]);
router.post(
  "/estimate",
  estimateRateLimiter,
  recaptchaMiddleware["verify-RecaptchaToken"]("estimate_project"),
  catalogueController["calculate-Estimate"]
);

// Administrative mutation endpoints (Super Admin only)
router.post(
  "/import",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  catalogueController["import-CatalogueJson"]
);

router.post(
  "/",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  catalogueController["create-CatalogueItem"]
);

router.put(
  "/:id",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  catalogueController["update-CatalogueItem"]
);

router.delete(
  "/:id",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  catalogueController["delete-CatalogueItem"]
);

module.exports = router;
