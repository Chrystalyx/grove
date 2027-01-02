const { DataTypes } = require("sequelize");
const db = require("../config/db");

const Project = db.define(
  "Project",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    slug: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    industry: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    duration: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    services: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    client: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    coverImage: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
      field: "cover_image",
    },
    galleryImages: {
      type: DataTypes.JSON,
      allowNull: true,
      field: "gallery_images",
    },
    challenge: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    solution: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    process: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    features: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    translations: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {},
    },
    orderIndex: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "order_index",
    },
    status: {
      type: DataTypes.ENUM("published", "draft"),
      allowNull: false,
      defaultValue: "published",
    },
  },
  {
    tableName: "projects",
    paranoid: true,
    indexes: [
      { unique: true, fields: ["slug"] },
      { fields: ["category"] },
      { fields: ["status"] },
      { fields: ["order_index"] },
    ],
  }
);

module.exports = Project;

