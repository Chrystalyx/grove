const { DataTypes } = require("sequelize");
const db = require("../config/db");

const Task = db.define(
  "Task",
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
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    coverImage: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: "cover_image",
    },
    ticketNumber: {
      type: DataTypes.STRING(32),
      allowNull: true,
      field: "ticket_number",
    },
    ticketType: {
      type: DataTypes.ENUM("incident", "service-request", "change", "task"),
      allowNull: false,
      defaultValue: "task",
      field: "ticket_type",
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: "General",
    },
    requesterName: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: "requester_name",
    },
    requesterEmail: {
      type: DataTypes.STRING(160),
      allowNull: true,
      field: "requester_email",
    },
    slaDueAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "sla_due_at",
    },
    status: {
      type: DataTypes.ENUM("todo", "in-progress", "on-hold", "completed"),
      allowNull: false,
      defaultValue: "todo",
    },
    onHoldReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "on_hold_reason",
    },
    onHoldUntil: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "on_hold_until",
    },
    onHoldNextStatus: {
      type: DataTypes.ENUM("todo", "in-progress", "completed"),
      allowNull: true,
      field: "on_hold_next_status",
    },
    priority: {
      type: DataTypes.ENUM("low", "medium", "high", "urgent"),
      allowNull: false,
      defaultValue: "medium",
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: "due_date",
    },
    dueDateLabel: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "due_date_label",
    },
    assigneeId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "assignee_id",
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    completed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    archivedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "archived_at",
    },
    orderIndex: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "order_index",
    },
  },
  {
    tableName: "tasks",
    paranoid: true,
    indexes: [
      { fields: ["workspace_id", "status", "order_index"] },
      { fields: ["workspace_id"] },
      { fields: ["status"] },
      { fields: ["priority"] },
      { fields: ["assignee_id"] },
      { fields: ["status", "on_hold_until"] },
      { fields: ["workspace_id", "archived_at"] },
    ],
  }
);

const TaskComment = db.define(
  "TaskComment",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    taskId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: "task_id",
      references: {
        model: "tasks",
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
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    tableName: "task_comments",
    indexes: [{ fields: ["task_id"] }, { fields: ["user_id"] }],
  }
);

const TaskAttachment = db.define(
  "TaskAttachment",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    taskId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: "task_id",
      references: {
        model: "tasks",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    fileName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "file_name",
    },
    fileUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
      field: "file_url",
    },
    fileSize: {
      type: DataTypes.BIGINT,
      allowNull: true,
      field: "file_size",
    },
    fileType: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "file_type",
    },
  },
  {
    tableName: "task_attachments",
    indexes: [{ fields: ["task_id"] }],
  }
);

module.exports = { Task, TaskComment, TaskAttachment };
