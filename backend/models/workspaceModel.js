const { DataTypes } = require("sequelize");
const db = require("../config/db");

const Workspace = db.define(
  "Workspace",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    categoryColor: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "category_color",
    },
    iconColor: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "icon_color",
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
    plan: {
      type: DataTypes.ENUM("Starter", "Pro", "Enterprise"),
      allowNull: false,
      defaultValue: "Pro",
    },
    billingAmount: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 52000000,
      field: "billing_amount",
    },
  },
  {
    tableName: "workspaces",
    paranoid: true,
    indexes: [{ fields: ["category"] }, { fields: ["owner_id"] }],
  }
);

const WorkspaceMember = db.define(
  "WorkspaceMember",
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
    userId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: "user_id",
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    role: {
      type: DataTypes.ENUM("owner", "lead", "member"),
      allowNull: false,
      defaultValue: "member",
    },
  },
  {
    tableName: "workspace_members",
    indexes: [
      {
        unique: true,
        fields: ["workspace_id", "user_id"],
      },
    ],
  }
);

module.exports = { Workspace, WorkspaceMember };
