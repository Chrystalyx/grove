const { DataTypes } = require("sequelize");
const db = require("../config/db");

const LighthouseAudit = db.define(
  "LighthouseAudit",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    url: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    strategy: {
      type: DataTypes.ENUM("mobile", "desktop"),
      allowNull: false,
      defaultValue: "mobile",
    },
    performanceScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "performance_score",
    },
    accessibilityScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "accessibility_score",
    },
    bestPracticesScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "best_practices_score",
    },
    seoScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "seo_score",
    },
    fcpMs: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "fcp_ms",
    },
    lcpMs: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "lcp_ms",
    },
    tbtMs: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "tbt_ms",
    },
    ttfbMs: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "ttfb_ms",
    },
    cls: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    source: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: "pagespeed-insights",
    },
    createdById: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "created_by_id",
    },
  },
  {
    tableName: "lighthouse_audits",
    timestamps: true,
    underscored: true,
  }
);

module.exports = LighthouseAudit;
