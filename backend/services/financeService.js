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

const DEFAULT_CASH_FLOWS_2026 = [
  { month: "Jan", year: 2026, revenue: 325000000, expenses: 215000000, net: 110000000 },
  { month: "Feb", year: 2026, revenue: 350000000, expenses: 210000000, net: 140000000 },
  { month: "Mar", year: 2026, revenue: 375000000, expenses: 235000000, net: 140000000 },
  { month: "Apr", year: 2026, revenue: 395000000, expenses: 225000000, net: 170000000 },
  { month: "May", year: 2026, revenue: 415000000, expenses: 245000000, net: 170000000 },
  { month: "Jun", year: 2026, revenue: 435500000, expenses: 240000000, net: 195500000 },
];

const DEFAULT_EXPENSE_CATEGORIES = [
  {
    category: "Cloud Infrastructure & Hosting",
    amount: 65500000,
    share: 36,
    details: "AWS AP-Southeast-3, Vercel Enterprise, Supabase DB, Cloudflare",
    icon: "Server",
    color: "bg-blue-500",
  },
  {
    category: "Developer & Team Payroll",
    amount: 99800000,
    share: 45,
    details: "Core engineering team & infrastructure contractors",
    icon: "Users",
    color: "bg-emerald-500",
  },
  {
    category: "SaaS Software & Tooling",
    amount: 28400000,
    share: 13,
    details: "GitHub Copilot, OpenAI API keys, Figma, Linear, Slack",
    icon: "Layers",
    color: "bg-violet-500",
  },
  {
    category: "Legal, Accounting & Admin",
    amount: 13000000,
    share: 6,
    details: "Entity maintenance, Stripe processing fees, bank wire",
    icon: "Shield",
    color: "bg-amber-500",
  },
];

const financeService = {
  "read-FinanceKpi": async () => {
    // Calculate total settled income and expenses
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

    const mrr = activeWorkspaces.reduce((sum, ws) => sum + (Number(ws.billingAmount) || 0), 0);
    const effectiveMrr = mrr > 0 ? mrr : 435500000;
    const arr = effectiveMrr * 12;

    // Base reserve: 5.890.000.000
    const baseReserve = 5890000000;
    const totalCashBalance = baseReserve + (totalIncome - totalExpense);

    // Compute monthly average burn rate
    const netBurnRate = totalExpense > 0 ? totalExpense : 172500000;
    const grossMargin = totalIncome > 0
      ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)
      : "84.2";

    return {
      mrr: effectiveMrr,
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
          attributes: ["id", "client", "service", "status", "dueDate"],
        },
      ],
    });

    const data = transactions.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      type: t.type,
      amount: Number(t.amount),
      paymentMethod: t.paymentMethod,
      status: t.status,
      transactionDate: t.transactionDate,
      invoiceId: t.invoiceId,
      invoice: t.invoice,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    return {
      data,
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
    transactionDate = new Date(),
    invoiceId = null,
  }) => {
    if (!title || !category || !type || !amount) {
      const error = new Error("Title, category, type, and amount are required");
      error.statusCode = 400;
      throw error;
    }

    const validTypes = ["income", "expense"];
    if (!validTypes.includes(type)) {
      const error = new Error(`Invalid type '${type}'. Must be 'income' or 'expense'`);
      error.statusCode = 400;
      throw error;
    }

    const validStatuses = ["settled", "pending", "failed"];
    if (!validStatuses.includes(status)) {
      const error = new Error(`Invalid status '${status}'. Must be one of: ${validStatuses.join(", ")}`);
      error.statusCode = 400;
      throw error;
    }

    if (invoiceId) {
      const invoice = await Invoice.findByPk(invoiceId);
      if (!invoice) {
        const error = new Error(`Invoice '${invoiceId}' not found`);
        error.statusCode = 404;
        throw error;
      }
    }

    const txId = `TX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const parsedDate = new Date(transactionDate);

    const transaction = await Transaction.create({
      id: txId,
      title: title.trim(),
      category: category.trim(),
      type,
      amount: Number(amount),
      paymentMethod: paymentMethod.trim(),
      status,
      transactionDate: parsedDate.toISOString().slice(0, 10),
      invoiceId,
    });

    return await Transaction.findByPk(transaction.id, {
      include: [
        {
          model: Invoice,
          as: "invoice",
          attributes: ["id", "client", "service", "status"],
        },
      ],
    });
  },

  "read-TransactionDetail": async (transactionId) => {
    const transaction = await Transaction.findByPk(transactionId, {
      include: [
        {
          model: Invoice,
          as: "invoice",
          attributes: ["id", "client", "service", "status", "dueDate", "amount"],
        },
      ],
    });

    if (!transaction) {
      const error = new Error(`Transaction '${transactionId}' not found`);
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
    let cashFlows = await MonthlyCashFlow.findAll({
      where: { year: targetYear },
      order: [["created_at", "ASC"]],
    });

    // Lazy initialization if records are absent for target year
    if (cashFlows.length === 0 && targetYear === 2026) {
      await MonthlyCashFlow.bulkCreate(DEFAULT_CASH_FLOWS_2026);
      cashFlows = await MonthlyCashFlow.findAll({
        where: { year: targetYear },
        order: [["created_at", "ASC"]],
      });
    }

    return cashFlows.map((cf) => ({
      month: cf.month,
      year: cf.year,
      revenue: Number(cf.revenue),
      expenses: Number(cf.expenses),
      net: Number(cf.net),
    }));
  },

  "read-ExpenseBreakdown": async () => {
    let categories = await ExpenseCategory.findAll({
      order: [["share", "DESC"]],
    });

    // Lazy initialization if categories are unpopulated
    if (categories.length === 0) {
      await ExpenseCategory.bulkCreate(DEFAULT_EXPENSE_CATEGORIES);
      categories = await ExpenseCategory.findAll({
        order: [["share", "DESC"]],
      });
    }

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
