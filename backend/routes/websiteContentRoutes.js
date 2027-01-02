const express = require("express");
const router = express.Router();

const websiteContentController = require("../controllers/websiteContentController");
const authMiddleware = require("../middleware/authMiddleware");

// Public endpoints for landing page rendering and search engine indexing
router.get("/sitemap.xml", websiteContentController["read-SitemapXml"]);
router.get("/robots.txt", websiteContentController["read-RobotsTxt"]);
router.get("/seo", websiteContentController["read-SeoMetadata"]);
router.get(
  "/studio-profile",
  websiteContentController["read-PublicStudioProfile"]
);
router.get("/", websiteContentController["read-WebsiteContent"]);

// Administrative mutation endpoints (Super Admin only)
router.put(
  "/seo/:path",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  websiteContentController["update-SeoMetadata"]
);

router.put(
  "/",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  websiteContentController["update-WebsiteContent"]
);

module.exports = router;
