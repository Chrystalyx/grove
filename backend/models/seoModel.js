const { DataTypes } = require("sequelize");
const db = require("../config/db");

const SeoMetadata = db.define(
  "SeoMetadata",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    pagePath: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      field: "page_path",
    },
    pageName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "page_name",
    },
    metaTitle: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "meta_title",
    },
    metaDescription: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "meta_description",
    },
    metaKeywords: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "meta_keywords",
    },
    canonicalUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "canonical_url",
    },
    ogTitle: {
      type: DataTypes.STRING(150),
      allowNull: true,
      field: "og_title",
    },
    ogDescription: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "og_description",
    },
    ogImage: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: "og_image",
    },
    structuredData: {
      type: DataTypes.JSON,
      allowNull: true,
      field: "structured_data",
    },
    isIndexed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_indexed",
    },
    changeFrequency: {
      type: DataTypes.ENUM(
        "always",
        "hourly",
        "daily",
        "weekly",
        "monthly",
        "yearly",
        "never"
      ),
      allowNull: false,
      defaultValue: "weekly",
      field: "change_frequency",
    },
    priority: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: false,
      defaultValue: 0.8,
      field: "priority",
    },
  },
  {
    tableName: "seo_metadata",
    paranoid: true,
    indexes: [
      { unique: true, fields: ["page_path"] },
      { fields: ["is_indexed"] },
    ],
  }
);

module.exports = SeoMetadata;
