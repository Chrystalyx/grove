const express = require("express");
const router = express.Router();

const analyticsController = require("../controllers/analyticsController");
const authMiddleware = require("../middleware/authMiddleware");

// Public route: Web client can submit contact form inquiry
router.post("/inquiries", analyticsController["create-Inquiry"]);

// Protected analytics dashboard routes
router.use(authMiddleware["authenticate-JwtToken"]);
router.use(authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"));

router.get("/overview", analyticsController["read-AnalyticsOverview"]);
router.get("/inquiries", analyticsController["read-InquiriesList"]);
router.patch("/inquiries/:id/status", analyticsController["update-InquiryStatus"]);
router.delete(
  "/inquiries/:id",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  analyticsController["delete-Inquiry"]
);

router.get("/channels", analyticsController["read-AcquisitionChannels"]);
router.get("/top-pages", analyticsController["read-TopVisitedPages"]);
router.get("/city-traffic", analyticsController["read-CityTraffic"]);

module.exports = router;
