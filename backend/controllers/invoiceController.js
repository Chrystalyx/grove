const invoiceService = require("../services/invoiceService");
const { responseHelper } = require("../helpers");

const invoiceController = {
  "read-InvoiceKpi": async (req, res, next) => {
    try {
      const kpis = await invoiceService["read-InvoiceKpi"]();

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            kpis,
            "Invoice KPI metrics calculated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-InvoiceList": async (req, res, next) => {
    try {
      const { page, limit, search, status, startDate, endDate, workspaceId } = req.query;
      const result = await invoiceService["read-InvoiceList"]({
        page,
        limit,
        search,
        status,
        startDate,
        endDate,
        workspaceId,
      });

      res
        .status(200)
        .json(
          responseHelper["format-PaginatedResponse"](
            result.data,
            result.pagination,
            "Invoices retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-InvoiceDetail": async (req, res, next) => {
    try {
      const { id } = req.params;
      const invoice = await invoiceService["read-InvoiceDetail"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            invoice,
            "Invoice details retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-Invoice": async (req, res, next) => {
    try {
      const {
        workspaceId,
        client,
        contact,
        service,
        amount,
        issueDate,
        dueDate,
        status,
        items,
      } = req.body;

      const newInvoice = await invoiceService["create-Invoice"]({
        workspaceId,
        client,
        contact,
        service,
        amount,
        issueDate,
        dueDate,
        status,
        items,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            newInvoice,
            "Invoice created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-InvoiceStatus": async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status, paymentMethod } = req.body;

      const updatedInvoice = await invoiceService["update-InvoiceStatus"]({
        invoiceId: id,
        status,
        paymentMethod,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updatedInvoice,
            "Invoice status updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-Invoice": async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await invoiceService["delete-Invoice"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Invoice deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = invoiceController;
