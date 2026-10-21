const { Op } = require("sequelize");
const { db, CalendarEvent, User } = require("../models");
const { queryHelper } = require("../helpers");
const googleCalendarService = require("./googleCalendarService");

const calendarService = {
  "read-CalendarEvents": async ({
    month = null,
    year = null,
    startDate = null,
    endDate = null,
    category = null,
  }) => {
    const where = {};

    if (category && category !== "all") {
      where.category = category;
    }

    if (startDate || endDate) {
      const dateFilter = queryHelper["build-DateRangeFilter"](
        startDate,
        endDate,
        "date"
      );
      Object.assign(where, dateFilter);
    } else if (month && year) {
      const m = String(month).padStart(2, "0");
      const y = String(year);
      where.date = {
        [Op.startsWith]: `${y}-${m}`,
      };
    } else if (year) {
      where.date = {
        [Op.startsWith]: `${year}-`,
      };
    }

    const events = await CalendarEvent.findAll({
      where,
      order: [
        ["date", "ASC"],
        ["time", "ASC"],
      ],
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["id", "username", "name", "email", "avatar"],
        },
      ],
    });

    return events.map((ev) => ({
      id: ev.id,
      title: ev.title,
      date: ev.date,
      time: ev.time,
      endTime: ev.endTime,
      category: ev.category,
      color: ev.color,
      dotColor: ev.dotColor,
      description: ev.description,
      googleEventId: ev.googleEventId,
      syncedAt: ev.syncedAt,
      creator: ev.creator,
      createdAt: ev.createdAt,
      updatedAt: ev.updatedAt,
    }));
  },

  "create-CalendarEvent": async ({
    title,
    date,
    time,
    endTime,
    category = "Engineering",
    color = null,
    dotColor = null,
    description = null,
    createdById = null,
  }) => {
    if (!title || !date || !time || !endTime) {
      const error = new Error("Title, date, start time, and end time are required");
      error.statusCode = 400;
      throw error;
    }

    const event = await CalendarEvent.create({
      title: title.trim(),
      date,
      time: time.trim(),
      endTime: endTime.trim(),
      category: category.trim(),
      color,
      dotColor,
      description: description ? description.trim() : null,
      createdById,
    });

    if (createdById) {
      googleCalendarService["push-EventToGoogle"](event, createdById).catch((err) => {
        console.error("[GoogleSync] Push on create failed:", err.message);
      });
    }

    return await calendarService["read-CalendarEventDetail"](event.id);
  },

  "read-CalendarEventDetail": async (eventId) => {
    const event = await CalendarEvent.findByPk(eventId, {
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["id", "username", "name", "email", "avatar"],
        },
      ],
    });

    if (!event) {
      const error = new Error(`Calendar event with ID '${eventId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    return event;
  },

  "update-CalendarEvent": async (eventId, updateData) => {
    const event = await CalendarEvent.findByPk(eventId);
    if (!event) {
      const error = new Error(`Calendar event with ID '${eventId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const allowedFields = [
      "title",
      "date",
      "time",
      "endTime",
      "category",
      "color",
      "dotColor",
      "description",
    ];

    const fieldsToUpdate = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fieldsToUpdate[field] = updateData[field];
      }
    }

    await event.update(fieldsToUpdate);

    if (event.googleEventId && event.createdById) {
      googleCalendarService["update-EventInGoogle"](event, event.createdById).catch((err) => {
        console.error("[GoogleSync] Update in Google failed:", err.message);
      });
    }

    return await calendarService["read-CalendarEventDetail"](eventId);
  },

  "delete-CalendarEvent": async (eventId) => {
    const event = await CalendarEvent.findByPk(eventId);
    if (!event) {
      const error = new Error(`Calendar event with ID '${eventId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    if (event.googleEventId && event.createdById) {
      googleCalendarService["delete-EventFromGoogle"](event.googleEventId, event.createdById).catch((err) => {
        console.error("[GoogleSync] Delete from Google failed:", err.message);
      });
    }

    await event.destroy();
    return { success: true, message: `Calendar event '${eventId}' deleted successfully` };
  },
};

module.exports = calendarService;
