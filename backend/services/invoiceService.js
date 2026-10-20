const { Op, fn, col } = require("sequelize");
const { db, Invoice, InvoiceItem, Workspace, Transaction } = require("../models");
const { queryHelper, invoiceHelper } = require("../helpers");

const invoiceService = {
  "read-InvoiceKpi": async () => {
    const invoices = await Invoice.findAll({
      attributes: ["status", "amount"],
    });

    let totalInvoiced = 0;
    let paidTotal = 0;
    let pendingTotal = 0;
    let overdueTotal = 0;

    let totalCount = invoices.length;
    let paidCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;
    let cancelledCount = 0;

    for (const inv of invoices) {
      const amt = Number(inv.amount) || 0;
      totalInvoiced += amt;

      if (inv.status === "paid") {
        paidTotal += amt;
        paidCount++;
      } else if (inv.status === "pending") {
        pendingTotal += amt;
        pendingCount++;
      } else if (inv.status === "overdue") {
        overdueTotal += amt;
        overdueCount++;
      } else if (inv.status === "cancelled") {
        cancelledCount++;
      }
    }

    return {
      totalInvoiced,
      paidTotal,
      pendingTotal,
      overdueTotal,
      counts: {
        total: totalCount,
        paid: paidCount,
        pending: pendingCount,
        overdue: overdueCount,
        cancelled: cancelledCount,
      },
    };
  },

  "read-InvoiceList": async ({
    page = 1,
    limit = 10,
    search = "",
    status = "all",
    startDate = null,
    endDate = null,
    workspaceId = null,
  }) => {
    const pagination = queryHelper["extract-PaginationParams"]({ page, limit });
    const where = {};

    if (status && status !== "all") {
      where.status = status;
    }

    if (workspaceId) {
      where.workspaceId = workspaceId;
    }

    if (search && search.trim()) {
      const searchFilter = queryHelper["build-SearchFilter"](search, [
        "id",
        "client",
        "contact",
        "service",
      ]);
      Object.assign(where, searchFilter);
    }

    if (startDate || endDate) {
      const dateFilter = queryHelper["build-DateRangeFilter"](
        startDate,
        endDate,
        "issue_date"
      );
      Object.assign(where, dateFilter);
    }

    const { count, rows: invoices } = await Invoice.findAndCountAll({
      where,
      limit: pagination.limit,
      offset: pagination.offset,
      order: [["created_at", "DESC"]],
      include: [
        {
          model: Workspace,
          as: "workspace",
          attributes: ["id", "name", "category", "plan"],
        },
        {
          model: InvoiceItem,
          as: "items",
          attributes: ["id", "description", "quantity", "price", "amount"],
        },
      ],
    });

    const data = invoices.map((inv) => ({
      id: inv.id,
      client: inv.client,
      contact: inv.contact,
      service: inv.service,
      amount: inv.amount,
      issueDate: inv.issueDate,
      dueDate: inv.dueDate,
      status: inv.status,
      workspace: inv.workspace,
      itemsCount: (inv.items || []).length,
      items: inv.items || [],
      createdAt: inv.createdAt,
      updatedAt: inv.updatedAt,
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

  "read-InvoiceDetail": async (invoiceId) => {
    const invoice = await Invoice.findByPk(invoiceId, {
      include: [
        {
          model: Workspace,
          as: "workspace",
          attributes: ["id", "name", "category", "plan", "billingAmount"],
        },
        {
          model: InvoiceItem,
          as: "items",
        },
      ],
    });

    if (!invoice) {
      const error = new Error(`Invoice '${invoiceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    return invoice;
  },

  "create-Invoice": async ({
    workspaceId = null,
    client,
    contact,
    service,
    amount,
    issueDate = new Date(),
    dueDate = null,
    status = "pending",
    items = [],
  }) => {
    if (!client || !contact || !service) {
      const error = new Error("Client name, contact email, and service title are required");
      error.statusCode = 400;
      throw error;
    }

    const t = await db.transaction();
    try {
      if (workspaceId) {
        const workspaceExists = await Workspace.findByPk(workspaceId, { transaction: t });
        if (!workspaceExists) {
          const error = new Error(`Workspace with ID '${workspaceId}' not found`);
          error.statusCode = 404;
          throw error;
        }
      }

      const parsedIssueDate = new Date(issueDate);
      const computedDueDate = dueDate || invoiceHelper["calculate-NetDueDate"](parsedIssueDate, 7);

      let computedTotalAmount = Number(amount) || 0;
      if (items.length > 0 && !amount) {
        computedTotalAmount = items.reduce((acc, it) => acc + (Number(it.price) * (Number(it.quantity) || 1)), 0);
      }

      // Generate monotonic sequence invoice ID with row-level locks
      const invoiceId = await invoiceHelper["generate-InvoiceNumber"](
        Invoice,
        parsedIssueDate,
        t
      );

      const invoice = await Invoice.create(
        {
          id: invoiceId,
          workspaceId,
          client: client.trim(),
          contact: contact.trim(),
          service: service.trim(),
          amount: computedTotalAmount,
          issueDate: parsedIssueDate.toISOString().slice(0, 10),
          dueDate: computedDueDate,
          status,
        },
        { transaction: t }
      );

      if (items.length > 0) {
        for (const item of items) {
          const qty = Number(item.quantity) || 1;
          const price = Number(item.price) || 0;
          await InvoiceItem.create(
            {
              invoiceId: invoice.id,
              description: item.description || service,
              quantity: qty,
              price: price,
              amount: qty * price,
            },
            { transaction: t }
          );
        }
      } else {
        await InvoiceItem.create(
          {
            invoiceId: invoice.id,
            description: service,
            quantity: 1,
            price: computedTotalAmount,
            amount: computedTotalAmount,
          },
          { transaction: t }
        );
      }

      await t.commit();
      return await invoiceService["read-InvoiceDetail"](invoice.id);
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  "update-InvoiceStatus": async ({ invoiceId, status, paymentMethod = "Bank Transfer" }) => {
    const validStatuses = ["pending", "paid", "overdue", "cancelled"];
    if (!validStatuses.includes(status)) {
      const error = new Error(`Invalid status '${status}'. Must be one of: ${validStatuses.join(", ")}`);
      error.statusCode = 400;
      throw error;
    }

    const t = await db.transaction();
    try {
      const invoice = await Invoice.findByPk(invoiceId, { transaction: t });
      if (!invoice) {
        const error = new Error(`Invoice '${invoiceId}' not found`);
        error.statusCode = 404;
        throw error;
      }

      const previousStatus = invoice.status;
      await invoice.update({ status }, { transaction: t });

      // Automatically reconcile revenue in transactions table when transitioning to 'paid'
      if (status === "paid" && previousStatus !== "paid") {
        const existingTx = await Transaction.findOne({
          where: { invoiceId: invoice.id },
          transaction: t,
        });

        if (!existingTx) {
          const trxId = `TRX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
          await Transaction.create(
            {
              id: trxId,
              title: `Payment for ${invoice.id} - ${invoice.client}`,
              category: "Client Revenue",
              type: "income",
              amount: invoice.amount,
              paymentMethod,
              status: "settled",
              transactionDate: new Date().toISOString().slice(0, 10),
              invoiceId: invoice.id,
            },
            { transaction: t }
          );
        }
      }

      await t.commit();
      return await invoiceService["read-InvoiceDetail"](invoiceId);
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  "delete-Invoice": async (invoiceId) => {
    const invoice = await Invoice.findByPk(invoiceId);
    if (!invoice) {
      const error = new Error(`Invoice '${invoiceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    // Soft delete to preserve audit trail
    await invoice.destroy();
    return { success: true, message: `Invoice '${invoiceId}' deleted successfully` };
  },
};

module.exports = invoiceService;
