const financeService = require("../services/financeService");
const { responseHelper } = require("../helpers");

const financeController = {
  "read-FinanceKpi": async (req, res, next) => {
    try {
      const kpis = await financeService["read-FinanceKpi"]();

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            kpis,
            "Financial KPI metrics retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-TransactionList": async (req, res, next) => {
    try {
      const {
        page,
        limit,
        type,
        category,
        status,
        search,
        startDate,
        endDate,
      } = req.query;

      const result = await financeService["read-TransactionList"]({
        page,
        limit,
        type,
        category,
        status,
        search,
        startDate,
        endDate,
      });

      res
        .status(200)
        .json(
          responseHelper["format-PaginatedResponse"](
            result.data,
            result.pagination,
            "Transactions retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-Transaction": async (req, res, next) => {
    try {
      const {
        title,
        category,
        type,
        amount,
        paymentMethod,
        status,
        transactionDate,
        invoiceId,
      } = req.body;

      const newTx = await financeService["create-Transaction"]({
        title,
        category,
        type,
        amount,
        paymentMethod,
        status,
        transactionDate,
        invoiceId,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            newTx,
            "Transaction recorded successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-TransactionDetail": async (req, res, next) => {
    try {
      const { id } = req.params;
      const transaction = await financeService["read-TransactionDetail"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            transaction,
            "Transaction details retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-Transaction": async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await financeService["delete-Transaction"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Transaction deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-CashFlow": async (req, res, next) => {
    try {
      const { year } = req.query;
      const cashFlow = await financeService["read-CashFlow"](year);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            cashFlow,
            "Monthly cash flow data retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-ExpenseBreakdown": async (req, res, next) => {
    try {
      const breakdown = await financeService["read-ExpenseBreakdown"]();

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            breakdown,
            "Expense breakdown retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-ExpenseCategory": async (req, res, next) => {
    try {
      const { category, amount, share, details, icon, color } = req.body;
      const newCategory = await financeService["create-ExpenseCategory"]({
        category,
        amount,
        share,
        details,
        icon,
        color,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            newCategory,
            "Expense category created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = financeController;
