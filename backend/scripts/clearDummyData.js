const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const {
  db,
  AcquisitionChannel,
  CalendarEvent,
  DomesticCityTraffic,
  EmailInquiry,
  ExpenseCategory,
  MonthlyCashFlow,
  WebsiteContent,
  TopVisitedPage,
  Transaction,
  InvoiceItem,
  Invoice,
  TaskComment,
  TaskAttachment,
  Task,
  WorkspaceMember,
  Workspace,
} = require("../models");

async function clearDummyData() {
  await db.authenticate();
  console.log("Connected to MySQL. Clearing all dummy data...");

  await db.query("SET FOREIGN_KEY_CHECKS = 0;");
  await AcquisitionChannel.destroy({ where: {}, truncate: true });
  await CalendarEvent.destroy({ where: {}, truncate: true });
  await DomesticCityTraffic.destroy({ where: {}, truncate: true });
  await EmailInquiry.destroy({ where: {}, truncate: true });
  await ExpenseCategory.destroy({ where: {}, truncate: true });
  await MonthlyCashFlow.destroy({ where: {}, truncate: true });
  await WebsiteContent.destroy({ where: {}, truncate: true });
  await TopVisitedPage.destroy({ where: {}, truncate: true });
  await db.query("SET FOREIGN_KEY_CHECKS = 1;");

  console.log("Dummy tables cleared. Database is now 100% clean and ready for manual entries.");
  process.exit(0);
}

clearDummyData().catch((err) => {
  console.error("Failed to clear dummy data:", err);
  process.exit(1);
});
