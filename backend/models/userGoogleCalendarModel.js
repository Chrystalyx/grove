const { DataTypes } = require("sequelize");
const db = require("../config/db");

const UserGoogleCalendar = db.define(
  "UserGoogleCalendar",
  {
    id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    userId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      unique: true,
      field: "user_id",
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    googleEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "google_email",
    },
    accessToken: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "access_token",
    },
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "refresh_token",
    },
    tokenExpiry: {
      type: DataTypes.BIGINT,
      allowNull: true,
      field: "token_expiry",
    },
    calendarId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: "primary",
      field: "calendar_id",
    },
    syncToken: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "sync_token",
    },
    lastSyncedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "last_synced_at",
    },
    syncEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "sync_enabled",
    },
  },
  {
    tableName: "user_google_calendars",
    indexes: [
      { unique: true, fields: ["user_id"] },
      { fields: ["google_email"] },
    ],
  }
);

module.exports = UserGoogleCalendar;
