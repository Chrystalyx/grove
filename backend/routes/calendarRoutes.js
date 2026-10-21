const express = require("express");
const router = express.Router();

const calendarController = require("../controllers/calendarController");
const authMiddleware = require("../middleware/authMiddleware");

// Public OAuth redirect from Google (does not have Authorization: Bearer JWT header)
router.get("/google/callback", calendarController["handle-GoogleOAuthCallback"]);

// All calendar operations below require authenticated user
router.use(authMiddleware["authenticate-JwtToken"]);

// Google Calendar Integration Endpoints
router.get("/google/auth-url", calendarController["get-GoogleAuthUrl"]);
router.get("/google/status", calendarController["get-GoogleIntegrationStatus"]);
router.post("/google/sync", calendarController["sync-GoogleCalendar"]);
router.post("/google/disconnect", calendarController["disconnect-GoogleCalendar"]);

router.get("/events", calendarController["read-CalendarEvents"]);
router.post("/events", calendarController["create-CalendarEvent"]);
router.get("/events/:id", calendarController["read-CalendarEventDetail"]);
router.put("/events/:id", calendarController["update-CalendarEvent"]);
router.delete("/events/:id", calendarController["delete-CalendarEvent"]);

module.exports = router;
