const { DataTypes } = require("sequelize");
const db = require("../config/db");

const Transaction = db.define(
  "Transaction",
  {
    id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM("income", "expense"),
      allowNull: false,
    },
    amount: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    paymentMethod: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "payment_method",
    },
    status: {
      type: DataTypes.ENUM("settled", "pending", "failed"),
      allowNull: false,
      defaultValue: "settled",
    },
    transactionDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "transaction_date",
    },
    invoiceId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "invoice_id",
      references: {
        model: "invoices",
        key: "id",
      },
      onDelete: "SET NULL",
    },
  },
  {
    tableName: "transactions",
    paranoid: true,
    indexes: [
      { fields: ["transaction_date"] },
      { fields: ["type"] },
      { fields: ["category"] },
      { fields: ["status"] },
      { fields: ["invoice_id"] },
    ],
  }
);

const ExpenseCategory = db.define(
  "ExpenseCategory",
  {
    id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    amount: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    share: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    details: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    color: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
  },
  {
    tableName: "expense_categories",
  }
);

const MonthlyCashFlow = db.define(
  "MonthlyCashFlow",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    month: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2026,
    },
    revenue: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
    expenses: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
    net: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: "monthly_cash_flows",
    indexes: [
      {
        unique: true,
        fields: ["year", "month"],
      },
    ],
  }
);

module.exports = { Transaction, ExpenseCategory, MonthlyCashFlow };
