const { DataTypes } = require("sequelize");
const db = require("../config/db");

const User = db.define(
  "User",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    avatar: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    role: {
      type: DataTypes.ENUM(
        "Super Admin",
        "Lead Developer",
        "DevOps Engineer",
        "UI/UX Designer",
        "Product Manager",
        "QA Specialist",
        "Frontend Developer",
        "Security Engineer"
      ),
      allowNull: false,
      defaultValue: "Frontend Developer",
    },
    department: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: "Engineering",
    },
    status: {
      type: DataTypes.ENUM("active", "inactive", "suspended"),
      allowNull: false,
      defaultValue: "active",
    },
    joinedDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "joined_date",
    },
    lastActiveAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "last_active_at",
    },
  },
  {
    tableName: "users",
    paranoid: true,
    indexes: [
      { fields: ["username"], unique: true },
      { fields: ["email"], unique: true },
      { fields: ["role"] },
      { fields: ["status"] },
    ],
  }
);

module.exports = User;