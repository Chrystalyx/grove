const { DataTypes } = require("sequelize");
const db = require("../config/db");

const ContentItem = db.define(
  "ContentItem",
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
    platform: {
      type: DataTypes.ENUM("instagram", "threads", "tiktok"),
      allowNull: false,
      defaultValue: "instagram",
    },
    mediaFormat: {
      type: DataTypes.ENUM("image", "video", "text"),
      allowNull: false,
      defaultValue: "image",
      field: "media_format",
    },
    aspectRatio: {
      type: DataTypes.STRING(16),
      allowNull: false,
      defaultValue: "1:1",
      field: "aspect_ratio",
    },
    scheduledDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "scheduled_date",
    },
    scheduledTime: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "10:00",
      field: "scheduled_time",
    },
    hook: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    brief: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    visualPrompt: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "visual_prompt",
    },
    slideCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: "slide_count",
    },
    slideCopy: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: null,
      field: "slide_copy",
    },
    status: {
      type: DataTypes.ENUM(
        "pending_approval",
        "copy_queued",
        "copywriting",
        "queued",
        "in_production",
        "ready",
        "rejected",
        "published"
      ),
      allowNull: false,
      defaultValue: "pending_approval",
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "rejection_reason",
    },
    mediaUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: "media_url",
    },
    mediaType: {
      type: DataTypes.ENUM("image", "video", "none"),
      allowNull: false,
      defaultValue: "none",
      field: "media_type",
    },
    caption: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    hashtags: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    calendarEventId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "calendar_event_id",
    },
    plannedByAgentId: {
      type: DataTypes.STRING(64),
      allowNull: true,
      defaultValue: "ai-social-media-manager",
      field: "planned_by_agent_id",
    },
    copyByAgentId: {
      type: DataTypes.STRING(64),
      allowNull: true,
      defaultValue: "ai-copywriter",
      field: "copy_by_agent_id",
    },
    mikeTaskId: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: "mike_task_id",
    },
    producedByAgentId: {
      type: DataTypes.STRING(64),
      allowNull: true,
      defaultValue: "ai-visual-video-producer",
      field: "produced_by_agent_id",
    },
    senaTaskId: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: "sena_task_id",
    },
    canvaEditUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "canva_edit_url",
    },
    approvedByUserId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "approved_by_user_id",
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "approved_at",
    },
    producedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "produced_at",
    },
  },
  {
    tableName: "content_items",
    indexes: [
      { fields: ["status"] },
      { fields: ["platform"] },
      { fields: ["scheduled_date"] },
      { fields: ["calendar_event_id"] },
    ],
  }
);

module.exports = ContentItem;
