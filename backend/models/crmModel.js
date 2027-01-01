const { DataTypes } = require("sequelize");
const db = require("../config/db");

const CrmLead = db.define(
  "CrmLead",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    businessName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: "business_name",
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: "General",
    },
    location: {
      type: DataTypes.STRING(160),
      allowNull: true,
    },
    source: {
      type: DataTypes.ENUM(
        "manual",
        "csv",
        "google-maps",
        "openstreetmap",
        "web-search",
        "instagram",
        "threads",
        "x",
        "inquiry"
      ),
      allowNull: false,
      defaultValue: "manual",
    },
    websiteUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: "website_url",
    },
    phone: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    whatsapp: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(160),
      allowNull: true,
    },
    socialHandle: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: "social_handle",
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    stage: {
      type: DataTypes.ENUM(
        "new",
        "audited",
        "contacted",
        "replied",
        "proposal",
        "won",
        "lost"
      ),
      allowNull: false,
      defaultValue: "new",
    },
    opportunityScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "opportunity_score",
    },
    auditSummary: {
      type: DataTypes.JSON,
      allowNull: true,
      field: "audit_summary",
    },
    outreachMessage: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "outreach_message",
    },
    lastContactedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "last_contacted_at",
    },
    repliedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "replied_at",
    },
    estimatedValueIdr: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
      field: "estimated_value_idr",
    },
    ownerId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "owner_id",
    },
    workspaceId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "workspace_id",
    },
  },
  {
    tableName: "crm_leads",
    timestamps: true,
    underscored: true,
  }
);

const CrmActivity = db.define(
  "CrmActivity",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    leadId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: "lead_id",
    },
    type: {
      type: DataTypes.ENUM(
        "created",
        "audited",
        "stage_changed",
        "outreach_opened",
        "outreach_sent",
        "note",
        "converted"
      ),
      allowNull: false,
      defaultValue: "note",
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    actorId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "actor_id",
    },
  },
  {
    tableName: "crm_activities",
    timestamps: true,
    underscored: true,
  }
);

module.exports = { CrmLead, CrmActivity };
