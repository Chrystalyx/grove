const { DataTypes } = require("sequelize");
const db = require("../config/db");

const Blog = db.define(
  "Blog",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    slug: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    readTime: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "5 min read",
      field: "read_time",
    },
    authorName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: "Grove Team",
      field: "author_name",
    },
    authorRole: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: "Engineering Studio",
      field: "author_role",
    },
    authorAvatar: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "author_avatar",
    },
    coverImage: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "cover_image",
    },
    sections: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    translations: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {},
    },
    status: {
      type: DataTypes.ENUM("published", "draft"),
      allowNull: false,
      defaultValue: "published",
    },
  },
  {
    tableName: "blogs",
    paranoid: true,
    indexes: [
      { unique: true, fields: ["slug"] },
      { fields: ["category"] },
      { fields: ["status"] },
      { fields: ["created_at"] },
    ],
  }
);

module.exports = Blog;

