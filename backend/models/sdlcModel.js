const { DataTypes } = require("sequelize");
const db = require("../config/db");

const SdlcPhase = db.define(
  "SdlcPhase",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    workspaceId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: "workspace_id",
      references: {
        model: "workspaces",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    phaseNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "phase_number",
    },
    slug: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("not-started", "in-progress", "blocked", "completed"),
      allowNull: false,
      defaultValue: "not-started",
    },
    ownerId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "owner_id",
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: "start_date",
    },
    targetDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: "target_date",
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "completed_at",
    },
    signOffBy: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: "sign_off_by",
    },
    signOffAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "sign_off_at",
    },
    summaryNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "summary_notes",
    },
    metrics: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    tableName: "sdlc_phases",
    paranoid: true,
    indexes: [
      { unique: true, fields: ["workspace_id", "phase_number"] },
      { fields: ["workspace_id", "status"] },
    ],
  }
);

const SdlcDocument = db.define(
  "SdlcDocument",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    workspaceId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: "workspace_id",
      references: {
        model: "workspaces",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    phaseId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: "phase_id",
      references: {
        model: "sdlc_phases",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    track: {
      type: DataTypes.ENUM("technical", "non-technical", "non-it"),
      allowNull: false,
      defaultValue: "non-technical",
    },
    docType: {
      type: DataTypes.ENUM("document", "checklist", "link", "signoff"),
      allowNull: false,
      defaultValue: "document",
      field: "doc_type",
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    externalUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: "external_url",
    },
    status: {
      type: DataTypes.ENUM("draft", "in-review", "approved"),
      allowNull: false,
      defaultValue: "draft",
    },
    ownerId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "owner_id",
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "sort_order",
    },
  },
  {
    tableName: "sdlc_documents",
    paranoid: true,
    indexes: [
      { fields: ["phase_id", "track", "sort_order"] },
      { fields: ["workspace_id", "track"] },
      { fields: ["status"] },
    ],
  }
);

module.exports = { SdlcPhase, SdlcDocument };
