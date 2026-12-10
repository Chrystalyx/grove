const { DataTypes } = require("sequelize");
const db = require("../config/db");

const AiAgent = db.define(
  "AiAgent",
  {
    id: {
      type: DataTypes.STRING(64),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    name: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    roleTitle: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "role_title",
    },
    department: {
      type: DataTypes.STRING(60),
      allowNull: false,
      defaultValue: "General",
    },
    platforms: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    systemPrompt: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "system_prompt",
    },
    routerModel: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: "auto",
      field: "router_model",
    },
    temperature: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0.4,
    },
    maxTokens: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 900,
      field: "max_tokens",
    },
    allowedTools: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: "allowed_tools",
    },
    installedSkills: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: "installed_skills",
    },
    autonomyMode: {
      type: DataTypes.ENUM("manual", "reactive", "scheduled"),
      allowNull: false,
      defaultValue: "reactive",
      field: "autonomy_mode",
    },
    homeDeskId: {
      type: DataTypes.STRING(40),
      allowNull: true,
      field: "home_desk_id",
    },
    appearance: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {
        skinHex: 0xfde6d2,
        hairHex: 0x27272a,
        shirtHex: 0x6366f1,
        accessory: "glasses",
      },
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_active",
    },
  },
  {
    tableName: "ai_agents",
    indexes: [
      { unique: true, fields: ["username"] },
      { fields: ["is_active"] },
      { fields: ["department"] },
    ],
  }
);

const AiAgentTask = db.define(
  "AiAgentTask",
  {
    id: {
      type: DataTypes.STRING(64),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    agentId: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: "agent_id",
    },
    assignedByUserId: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: "assigned_by_user_id",
    },
    assignedByName: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "assigned_by_name",
    },
    title: {
      type: DataTypes.STRING(180),
      allowNull: false,
    },
    prompt: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(
        "queued",
        "thinking",
        "working",
        "waiting_approval",
        "completed",
        "failed",
        "rejected"
      ),
      allowNull: false,
      defaultValue: "queued",
    },
    result: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    pendingAction: {
      type: DataTypes.JSON,
      allowNull: true,
      field: "pending_action",
    },
    toolLogs: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: "tool_logs",
    },
    modelUsed: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: "model_used",
    },
    tokensUsed: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "tokens_used",
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "started_at",
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "completed_at",
    },
  },
  {
    tableName: "ai_agent_tasks",
    indexes: [
      { fields: ["agent_id"] },
      { fields: ["status"] },
      { fields: ["created_at"] },
    ],
  }
);

module.exports = {
  AiAgent,
  AiAgentTask,
};
