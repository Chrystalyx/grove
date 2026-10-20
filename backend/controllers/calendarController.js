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
};

module.exports = calendarController;
