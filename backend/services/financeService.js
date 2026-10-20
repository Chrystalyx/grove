const { Op } = require("sequelize");
const {
  db,
  Transaction,
  ExpenseCategory,
  MonthlyCashFlow,
  Invoice,
  Workspace,
} = require("../models");
const { queryHelper } = require("../helpers");

const financeService = {
  "read-FinanceKpi": async () => {
    // Calculate total settled income and expenses from database transactions
    const transactions = await Transaction.findAll({
      where: { status: "settled" },
      attributes: ["type", "amount"],
    });

    let totalIncome = 0;
    let totalExpense = 0;
    transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") {
        totalIncome += amt;
      } else if (tx.type === "expense") {
        totalExpense += amt;
      }
    });

    // Derive MRR from active workspace billing amounts
    const activeWorkspaces = await Workspace.findAll({
      attributes: ["billingAmount"],
    });

    const mrr = activeWorkspaces.reduce(
      (sum, ws) => sum + (Number(ws.billingAmount) || 0),
      0
    );
    const arr = mrr * 12;

    // Real dynamic cash balance strictly computed from database transactions
    const totalCashBalance = totalIncome - totalExpense;

    // Real dynamic monthly burn rate from actual settled expenses
    const netBurnRate = totalExpense;
    const grossMargin =
      totalIncome > 0
        ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)
        : "0.0";

    return {
      mrr,
      arr,
      totalCashBalance,
      netBurnRate,
      grossMargin: `${grossMargin}%`,
      rawMetrics: {
        totalIncome,
        totalExpense,
        netCashFlow: totalIncome - totalExpense,
      },
    };
  },

  "read-TransactionList": async ({
    page = 1,
    limit = 10,
    type = "all",
    category = "all",
    status = "all",
    search = "",
    startDate = null,
    endDate = null,
  }) => {
    const pagination = queryHelper["extract-PaginationParams"]({ page, limit });
    const where = {};

    if (type && type !== "all") {
      where.type = type;
    }

    if (category && category !== "all") {
      where.category = category;
    }

    if (status && status !== "all") {
      where.status = status;
    }

    if (search && search.trim()) {
      const searchFilter = queryHelper["build-SearchFilter"](search, [
        "id",
        "title",
        "category",
        "payment_method",
      ]);
      Object.assign(where, searchFilter);
    }

    if (startDate || endDate) {
      const dateFilter = queryHelper["build-DateRangeFilter"](
        startDate,
        endDate,
        "transaction_date"
      );
      Object.assign(where, dateFilter);
    }

    const { count, rows: transactions } = await Transaction.findAndCountAll({
      where,
      limit: pagination.limit,
      offset: pagination.offset,
      order: [["transaction_date", "DESC"], ["created_at", "DESC"]],
      include: [
        {
          model: Invoice,
          as: "invoice",
          attributes: ["id", "client", "service", "status", "amount"],
        },
      ],
    });

    return {
      data: transactions.map((tx) => ({
        id: tx.id,
        title: tx.title,
        category: tx.category,
        type: tx.type,
        amount: Number(tx.amount),
        paymentMethod: tx.paymentMethod,
        status: tx.status,
        transactionDate: tx.transactionDate,
        invoiceId: tx.invoiceId,
        invoice: tx.invoice
          ? {
              id: tx.invoice.id,
              client: tx.invoice.client,
              service: tx.invoice.service,
              status: tx.invoice.status,
            }
          : null,
        createdAt: tx.createdAt,
      })),
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        totalItems: count,
        totalPages: Math.ceil(count / pagination.limit),
      },
    };
  },

  "create-Transaction": async ({
    title,
    category,
    type,
    amount,
    paymentMethod = "Bank Transfer",
    status = "settled",
    transactionDate = null,
    invoiceId = null,
  }) => {
    if (!title || !category || !type || amount === undefined) {
      const error = new Error("Title, category, type, and amount are required");
      error.statusCode = 400;
      throw error;
    }

    if (!["income", "expense"].includes(type)) {
      const error = new Error("Transaction type must be 'income' or 'expense'");
      error.statusCode = 400;
      throw error;
    }

    const t = await db.transaction();
    try {
      if (invoiceId) {
        const inv = await Invoice.findByPk(invoiceId, { transaction: t });
        if (!inv) {
          const error = new Error(`Associated Invoice '${invoiceId}' not found`);
          error.statusCode = 404;
          throw error;
        }
      }

      const txDate = transactionDate || new Date().toISOString().slice(0, 10);
      const generatedId = `TX-${Date.now().toString().slice(-6)}`;

      const newTx = await Transaction.create(
        {
          id: generatedId,
          title: title.trim(),
          category: category.trim(),
          type,
          amount: Math.round(Number(amount)),
          paymentMethod: paymentMethod.trim(),
          status: status || "settled",
          transactionDate: txDate,
          invoiceId,
        },
        { transaction: t }
      );

      // Reconcile monthly cash flow aggregate for the corresponding month and year
      const dateObj = new Date(txDate);
      const year = dateObj.getFullYear();
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const month = monthNames[dateObj.getMonth()];

      const [cashFlowRecord] = await MonthlyCashFlow.findOrCreate({
        where: { year, month },
        defaults: {
          id: `cf-${year}-${month.toLowerCase()}`,
          revenue: 0,
          expenses: 0,
          net: 0,
        },
        transaction: t,
      });

      if (type === "income" && status === "settled") {
        await cashFlowRecord.increment("revenue", { by: Number(amount), transaction: t });
        await cashFlowRecord.increment("net", { by: Number(amount), transaction: t });
      } else if (type === "expense" && status === "settled") {
        await cashFlowRecord.increment("expenses", { by: Number(amount), transaction: t });
        await cashFlowRecord.decrement("net", { by: Number(amount), transaction: t });
      }

      await t.commit();
      return newTx;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  "read-TransactionDetail": async (transactionId) => {
    const transaction = await Transaction.findByPk(transactionId, {
      include: [
        {
          model: Invoice,
          as: "invoice",
        },
      ],
    });

    if (!transaction) {
      const error = new Error(`Transaction with ID '${transactionId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    return transaction;
  },

  "delete-Transaction": async (transactionId) => {
    const transaction = await Transaction.findByPk(transactionId);
    if (!transaction) {
      const error = new Error(`Transaction '${transactionId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await transaction.destroy();
    return { success: true, message: `Transaction '${transactionId}' deleted successfully` };
  },

  "read-CashFlow": async (year = 2026) => {
    const targetYear = parseInt(year, 10) || 2026;
    const cashFlows = await MonthlyCashFlow.findAll({
      where: { year: targetYear },
      order: [["created_at", "ASC"]],
    });

    return cashFlows.map((cf) => ({
      month: cf.month,
      year: cf.year,
      revenue: Number(cf.revenue),
      expenses: Number(cf.expenses),
      net: Number(cf.net),
    }));
  },

  "read-ExpenseBreakdown": async () => {
    const categories = await ExpenseCategory.findAll({
      order: [["share", "DESC"]],
    });

    return categories.map((cat) => ({
      id: cat.id,
      category: cat.category,
      amount: Number(cat.amount),
      share: cat.share,
      details: cat.details,
      icon: cat.icon,
      color: cat.color,
    }));
  },

  "create-ExpenseCategory": async ({ category, amount, share, details, icon, color }) => {
    if (!category || !amount) {
      const error = new Error("Category name and amount are required");
      error.statusCode = 400;
      throw error;
    }

    return await ExpenseCategory.create({
      category: category.trim(),
      amount: Number(amount),
      share: Number(share) || 0,
      details,
      icon: icon || "Layers",
      color: color || "bg-blue-500",
    });
  },
};

module.exports = financeService;
