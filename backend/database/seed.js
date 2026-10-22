const bcrypt = require("bcryptjs");
const {
  db,
  User,
  Workspace,
  WorkspaceMember,
  Task,
  TaskComment,
  TaskAttachment,
  Invoice,
  InvoiceItem,
  Transaction,
  ExpenseCategory,
  MonthlyCashFlow,
  CalendarEvent,
  EmailInquiry,
  AcquisitionChannel,
  TopVisitedPage,
  DomesticCityTraffic,
  WebsiteContent,
  SeoMetadata,
} = require("../models");

async function seedDatabase() {
  console.log("Connecting to database and synchronizing schema...");
  await db.authenticate();
  await db.sync({ alter: true });

  console.log("Clearing all dummy and operational data...");
  const tables = [
    "task_comments",
    "task_attachments",
    "tasks",
    "workspace_members",
    "invoice_items",
    "invoices",
    "transactions",
    "expense_categories",
    "monthly_cash_flows",
    "calendar_events",
    "email_inquiries",
    "acquisition_channels",
    "top_visited_pages",
    "domestic_city_traffics",
    "website_contents",
    "workspaces",
    "users",
  ];

  await db.query("SET FOREIGN_KEY_CHECKS = 0;");
  for (const table of tables) {
    try {
      await db.query(`DELETE FROM \`${table}\`;`);
    } catch (_) {}
  }
  await db.query("SET FOREIGN_KEY_CHECKS = 1;");

  console.log("Seeding core administrator accounts only (zero dummy data)...");
  const passwordDappkon = await bcrypt.hash("bismillah1mpertama", 10);
  const passwordChrystalyx = await bcrypt.hash("jijayahh999", 10);

  await User.bulkCreate([
    {
      id: "usr-dappkon",
      username: "dappkon",
      name: "Dappkon",
      email: "dappkon@grove.dev",
      password: passwordDappkon,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      role: "Super Admin",
      department: "Core Management",
      status: "active",
      joinedDate: "2026-01-10",
      lastActiveAt: new Date(),
    },
    {
      id: "usr-chrystalyx",
      username: "chrystalyx",
      name: "Chrystalyx",
      email: "chrystalyx@grove.dev",
      password: passwordChrystalyx,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
      role: "Super Admin",
      department: "Core Management",
      status: "active",
      joinedDate: "2026-01-15",
      lastActiveAt: new Date(),
    },
  ]);

  console.log("Database initialized cleanly. ZERO dummy records created.");
  console.log("All workspaces, tasks, financial ledgers, calendar events, inquiries, and website contents remain empty for real-world dynamic entry.");
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error("Database seeding failed:", err);
  process.exit(1);
});
