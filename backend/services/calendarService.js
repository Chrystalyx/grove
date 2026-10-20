const { Op } = require("sequelize");
const { db, CalendarEvent, User } = require("../models");
const { queryHelper } = require("../helpers");

const DEFAULT_CALENDAR_EVENTS = [
  {
    id: "ev-1",
    title: "Sprint Planning & Kickoff",
    date: "2026-05-04",
    time: "09:30 AM",
    endTime: "11:00 AM",
    category: "Engineering",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
    dotColor: "bg-blue-500",
    description: "Review product backlog items and commit to sprint scope.",
    createdById: "usr-dappkon",
  },
  {
    id: "ev-2",
    title: "Client Roadmap Demo",
    date: "2026-05-07",
    time: "02:00 PM",
    endTime: "03:00 PM",
    category: "Marketing",
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    dotColor: "bg-amber-500",
    description: "Demonstrate Q2 milestones to key stakeholders.",
    createdById: "usr-dappkon",
  },
  {
    id: "ev-3",
    title: "Design Critique Session",
    date: "2026-05-12",
    time: "11:00 AM",
    endTime: "12:30 PM",
    category: "Design",
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    dotColor: "bg-emerald-500",
    description: "Walkthrough mobile onboarding wireframes and micro-interactions.",
    createdById: "usr-chrystalyx",
  },
  {
    id: "ev-4",
    title: "Architecture & Tech Debt",
    date: "2026-05-15",
    time: "03:30 PM",
    endTime: "04:30 PM",
    category: "Engineering",
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
    dotColor: "bg-purple-500",
    description: "Database index tuning and API latency audit.",
    createdById: "usr-dappkon",
  },
  {
    id: "ev-5",
    title: "Grove Release v2.4 Deployment",
    date: "2026-05-22",
    time: "05:00 PM",
    endTime: "06:00 PM",
    category: "Release",
    color: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30",
    dotColor: "bg-rose-500",
    description: "Deploy new Vite + Tailwind v4 release to staging and production.",
    createdById: "usr-chrystalyx",
  },
];

const calendarService = {
  "read-CalendarEvents": async ({
    month = null,
    year = null,
    startDate = null,
    endDate = null,
    category = null,
  }) => {
    // Populate default seed events on first query if table is empty
    const totalCount = await CalendarEvent.count();
    if (totalCount === 0) {
      await CalendarEvent.bulkCreate(DEFAULT_CALENDAR_EVENTS);
    }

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
      description,
      createdById,
    });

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
      const error = new Error(`Calendar event '${eventId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    return event;
  },

  "update-CalendarEvent": async (eventId, updateData) => {
    const event = await CalendarEvent.findByPk(eventId);
    if (!event) {
      const error = new Error(`Calendar event '${eventId}' not found`);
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
    return await calendarService["read-CalendarEventDetail"](eventId);
  },

  "delete-CalendarEvent": async (eventId) => {
    const event = await CalendarEvent.findByPk(eventId);
    if (!event) {
      const error = new Error(`Calendar event '${eventId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await event.destroy();
    return { success: true, message: `Calendar event '${event.title}' deleted successfully` };
  },
};

module.exports = calendarService;
