const calendarService = require("../services/calendarService");
const { responseHelper } = require("../helpers");

const calendarController = {
  "read-CalendarEvents": async (req, res, next) => {
    try {
      const { month, year, startDate, endDate, category } = req.query;

      const events = await calendarService["read-CalendarEvents"]({
        month,
        year,
        startDate,
        endDate,
        category,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            events,
            "Calendar events retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-CalendarEvent": async (req, res, next) => {
    try {
      const {
        title,
        date,
        time,
        endTime,
        category,
        color,
        dotColor,
        description,
      } = req.body;

      const createdById = req.user ? req.user.id : null;

      const event = await calendarService["create-CalendarEvent"]({
        title,
        date,
        time,
        endTime,
        category,
        color,
        dotColor,
        description,
        createdById,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            event,
            "Calendar event created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-CalendarEventDetail": async (req, res, next) => {
    try {
      const { id } = req.params;
      const event = await calendarService["read-CalendarEventDetail"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            event,
            "Calendar event details retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-CalendarEvent": async (req, res, next) => {
    try {
      const { id } = req.params;
      const updatedEvent = await calendarService["update-CalendarEvent"](id, req.body);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updatedEvent,
            "Calendar event updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-CalendarEvent": async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await calendarService["delete-CalendarEvent"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Calendar event deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "get-GoogleAuthUrl": async (req, res, next) => {
    try {
      const googleCalendarService = require("../services/googleCalendarService");
      const result = await googleCalendarService["get-AuthUrl"](req.user.id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Google Calendar authorization URL generated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "handle-GoogleOAuthCallback": async (req, res, _next) => {
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    try {
      const { code, state } = req.query;
      const googleCalendarService = require("../services/googleCalendarService");
      await googleCalendarService["handle-OAuthCallback"]({ code, state });

      res.redirect(`${frontendUrl}/admin/calendar?google_sync=success`);
    } catch (err) {
      console.error("[GoogleOAuth] Callback error:", err.message);
      res.redirect(
        `${frontendUrl}/admin/calendar?google_sync=error&message=${encodeURIComponent(
          err.message || "Google authentication failed"
        )}`
      );
    }
  },

  "get-GoogleIntegrationStatus": async (req, res, next) => {
    try {
      const googleCalendarService = require("../services/googleCalendarService");
      const status = await googleCalendarService["get-IntegrationStatus"](req.user.id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            {
              ...status,
              isConnected: status.connected,
              email: status.googleEmail,
            },
            "Google Calendar integration status retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "sync-GoogleCalendar": async (req, res, next) => {
    try {
      const googleCalendarService = require("../services/googleCalendarService");
      const result = await googleCalendarService["sync-CalendarEvents"](req.user.id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Google Calendar synchronized successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "disconnect-GoogleCalendar": async (req, res, next) => {
    try {
      const googleCalendarService = require("../services/googleCalendarService");
      const result = await googleCalendarService["disconnect-GoogleCalendar"](req.user.id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Google Calendar disconnected successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = calendarController;
