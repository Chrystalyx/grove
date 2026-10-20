const bcrypt = require("bcryptjs");
const {
  db,
  User,
} = require("../models");

async function seedUsersOnly() {
  await db.authenticate();
  await db.sync({ alter: true });

  const passwordDappkon = await bcrypt.hash("bismillah1mpertama", 10);
  const passwordChrystalyx = await bcrypt.hash("jijayahh999", 10);

  // Clear existing users or upsert to prevent duplicates
  await User.destroy({ where: {} });

  await User.bulkCreate([
    {
      id: "usr-dappkon",
      username: "dappkon",
      name: "Dappkon",
      email: "dappkon@grove.dev",
      password: passwordDappkon,
      role: "Super Admin",
      department: "Core Management",
      status: "active",
      joinedDate: "2026-10-20",
      lastActiveAt: new Date(),
    },
    {
      id: "usr-chrystalyx",
      username: "chrystalyx",
      name: "Chrystalyx",
      email: "chrystalyx@grove.dev",
      password: passwordChrystalyx,
      role: "Super Admin",
      department: "Core Management",
      status: "active",
      joinedDate: "2026-10-20",
      lastActiveAt: new Date(),
    },
  ]);

  console.log("Database schema synced and 2 Super Admin users seeded successfully.");
  process.exit(0);
}

seedUsersOnly().catch((err) => {
  console.error("Seeding error:", err);
  process.exit(1);
});
