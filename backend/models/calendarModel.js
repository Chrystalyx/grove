const { DataTypes } = require("sequelize");
const db = require("../config/db");

const CalendarEvent = db.define(
  "CalendarEvent",
  {
    id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    time: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    endTime: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: "end_time",
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    color: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    dotColor: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "dot_color",
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    createdById: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "created_by_id",
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    googleEventId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "google_event_id",
    },
    googleCalendarId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "google_calendar_id",
    },
    syncedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "synced_at",
    },
    workspaceId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "workspace_id",
      references: {
        model: "workspaces",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    sdlcPhaseId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "sdlc_phase_id",
      references: {
        model: "sdlc_phases",
        key: "id",
      },
      onDelete: "SET NULL",
    },
  },
  {
    tableName: "calendar_events",
    indexes: [
      { fields: ["date"] },
      { fields: ["category"] },
      { fields: ["created_by_id"] },
      { fields: ["google_event_id"] },
    ],
  }
);

module.exports = CalendarEvent;
