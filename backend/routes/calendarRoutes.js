const express = require("express");
const router = express.Router();

const calendarController = require("../controllers/calendarController");
const authMiddleware = require("../middleware/authMiddleware");

// All calendar operations require authenticated user
router.use(authMiddleware["authenticate-JwtToken"]);

router.get("/events", calendarController["read-CalendarEvents"]);
router.post("/events", calendarController["create-CalendarEvent"]);
router.get("/events/:id", calendarController["read-CalendarEventDetail"]);
router.put("/events/:id", calendarController["update-CalendarEvent"]);
router.delete("/events/:id", calendarController["delete-CalendarEvent"]);

module.exports = router;
