const { Op } = require("sequelize");

const invoiceHelper = {
  "generate-InvoiceNumber": async (InvoiceModel, date = new Date(), transaction = null) => {
    const months = [
      "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
      "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
    ];
    const monthStr = months[date.getMonth()];
    const dayStr = String(date.getDate()).padStart(2, "0");
    const yearStr = String(date.getFullYear());
    const dateSegment = `${monthStr}${dayStr}${yearStr}`;

    const existingInvoices = await InvoiceModel.findAll({
      where: {
        id: {
          [Op.like]: `INV-${dateSegment}-%`,
        },
      },
      attributes: ["id"],
      paranoid: false,
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    let maxSequence = 0;
    const regex = new RegExp(`^INV-${dateSegment}-(\\d+?)\\d{6}$`);
    for (const inv of existingInvoices) {
      const match = inv.id.match(regex);
      if (match) {
        const seq = parseInt(match[1], 10);
        if (seq > maxSequence) {
          maxSequence = seq;
        }
      }
    }

    const sequence = maxSequence + 1;
    const randomSixDigits = Math.floor(100000 + Math.random() * 900000);
    return `INV-${dateSegment}-${sequence}${randomSixDigits}`;
  },

  "calculate-NetDueDate": (issueDate = new Date(), netDays = 7) => {
    const due = new Date(issueDate);
    due.setDate(due.getDate() + Number(netDays));
    return due.toISOString().slice(0, 10);
  },
};

module.exports = invoiceHelper;
