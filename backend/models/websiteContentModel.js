const { DataTypes } = require("sequelize");
const db = require("../config/db");

const WebsiteContent = db.define(
  "WebsiteContent",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    sectionKey: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: "section_key",
    },
    fieldKey: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: "field_key",
    },
    fieldLabel: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "field_label",
    },
    fieldType: {
      type: DataTypes.ENUM("text", "textarea", "image_url"),
      allowNull: false,
      defaultValue: "text",
      field: "field_type",
    },
    fieldValue: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
      field: "field_value",
    },
  },
  {
    tableName: "website_contents",
    indexes: [
      {
        unique: true,
        fields: ["section_key", "field_key"],
      },
    ],
  }
);

module.exports = WebsiteContent;
