const express = require("express");
const router = express.Router();

const invoiceController = require("../controllers/invoiceController");
const authMiddleware = require("../middleware/authMiddleware");

// All invoice routes require authenticated user
router.use(authMiddleware["authenticate-JwtToken"]);

// Static sub-routes must precede parameterized /:id routes
router.get("/kpi", invoiceController["read-InvoiceKpi"]);

router.get("/", invoiceController["read-InvoiceList"]);

router.post(
  "/",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  invoiceController["create-Invoice"]
);

router.get("/:id", invoiceController["read-InvoiceDetail"]);

router.patch(
  "/:id/status",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  invoiceController["update-InvoiceStatus"]
);

router.delete(
  "/:id",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  invoiceController["delete-Invoice"]
);

module.exports = router;
