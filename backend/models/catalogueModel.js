const { DataTypes } = require("sequelize");
const db = require("../config/db");

const CatalogueItem = db.define(
  "CatalogueItem",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    code: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    itemType: {
      type: DataTypes.ENUM("package", "addon"),
      allowNull: false,
      defaultValue: "package",
      field: "item_type",
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: "General",
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    price: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
    priceUsd: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "price_usd",
    },
    billingCycle: {
      type: DataTypes.ENUM("one-time", "yearly", "monthly", "per-unit", "per-request"),
      allowNull: false,
      defaultValue: "one-time",
      field: "billing_cycle",
    },
    durationLabel: {
      type: DataTypes.STRING(80),
      allowNull: true,
      field: "duration_label",
    },
    durationDaysMin: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "duration_days_min",
    },
    durationDaysMax: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "duration_days_max",
    },
    renewalPrice: {
      type: DataTypes.BIGINT,
      allowNull: true,
      field: "renewal_price",
    },
    renewalLabel: {
      type: DataTypes.STRING(160),
      allowNull: true,
      field: "renewal_label",
    },
    renewalPriceUsd: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "renewal_price_usd",
    },
    renewalLabelUsd: {
      type: DataTypes.STRING(160),
      allowNull: true,
      field: "renewal_label_usd",
    },
    deliverables: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    keywords: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_active",
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "sort_order",
    },
  },
  {
    tableName: "catalogue_items",
    paranoid: true,
    indexes: [
      { unique: true, fields: ["code"] },
      { fields: ["item_type", "is_active", "sort_order"] },
      { fields: ["category"] },
    ],
  }
);

module.exports = CatalogueItem;
