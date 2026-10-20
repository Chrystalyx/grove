const express = require("express");
const router = express.Router();

const financeController = require("../controllers/financeController");
const authMiddleware = require("../middleware/authMiddleware");

// All finance routes require authenticated user with Super Admin / Lead Developer access
router.use(authMiddleware["authenticate-JwtToken"]);
router.use(authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"));

// KPI & Analytical sub-routes (must precede parameterized routes)
router.get("/kpi", financeController["read-FinanceKpi"]);
router.get("/cashflow", financeController["read-CashFlow"]);
router.get("/expense-breakdown", financeController["read-ExpenseBreakdown"]);

router.post(
  "/expense-categories",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  financeController["create-ExpenseCategory"]
);

// Transaction Ledger routes
router.get("/transactions", financeController["read-TransactionList"]);
router.post("/transactions", financeController["create-Transaction"]);
router.get("/transactions/:id", financeController["read-TransactionDetail"]);

router.delete(
  "/transactions/:id",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  financeController["delete-Transaction"]
);

module.exports = router;
