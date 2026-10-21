const { DataTypes } = require("sequelize");
const db = require("../config/db");

const Invoice = db.define(
  "Invoice",
  {
    id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
    },
    workspaceId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "workspace_id",
      references: {
        model: "workspaces",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    client: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    contact: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    service: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    amount: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    issueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "issue_date",
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "due_date",
    },
    status: {
      type: DataTypes.ENUM("pending", "paid", "overdue", "cancelled"),
      allowNull: false,
      defaultValue: "pending",
    },
  },
  {
    tableName: "invoices",
    paranoid: true,
    indexes: [
      { fields: ["workspace_id"] },
      { fields: ["status"] },
      { fields: ["issue_date"] },
      { fields: ["due_date"] },
      { fields: ["client"] },
    ],
  }
);

Invoice.generateInvoiceNumber = async function (date = new Date(), transaction = null) {
  const invoiceHelper = require("../helpers/invoiceHelper");
  return await invoiceHelper["generate-InvoiceNumber"](Invoice, date, transaction);
};



const InvoiceItem = db.define(
  "InvoiceItem",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    invoiceId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: "invoice_id",
      references: {
        model: "invoices",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    price: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    amount: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
  },
  {
    tableName: "invoice_items",
    indexes: [{ fields: ["invoice_id"] }],
  }
);

module.exports = { Invoice, InvoiceItem };
