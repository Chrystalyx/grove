const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const { db } = require("./models");
const { initSocketServer } = require("./socket/socketServer");
const securityMiddleware = require("./middleware/securityMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const loggerMiddleware = require("./middleware/loggerMiddleware");
const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const workspaceRoutes = require("./routes/workspaceRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");
const taskRoutes = require("./routes/taskRoutes");
const financeRoutes = require("./routes/financeRoutes");
const userRoutes = require("./routes/userRoutes");
const calendarRoutes = require("./routes/calendarRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const websiteContentRoutes = require("./routes/websiteContentRoutes");
const projectRoutes = require("./routes/projectRoutes");
const blogRoutes = require("./routes/blogRoutes");
const aiAgentRoutes = require("./routes/aiAgentRoutes");
const contentRoutes = require("./routes/contentRoutes");
const catalogueRoutes = require("./routes/catalogueRoutes");
const sdlcRoutes = require("./routes/sdlcRoutes");
const integrationsRoutes = require("./routes/integrationsRoutes");
const crmRoutes = require("./routes/crmRoutes");
const { registerOfficeMentionListener } = require("./services/ai/agentRuntime");
const { startOfficeLifeSim, stopOfficeLifeSim } = require("./services/ai/officeLifeSim");
const { startTelegramBridge, stopTelegramBridge } = require("./services/channels/telegramBridge");
const { startBlogAutoScheduler, stopBlogAutoScheduler } = require("./services/ai/blogAutoScheduler");
const { startTaskHoldScheduler, stopTaskHoldScheduler } = require("./services/taskHoldScheduler");

const app = express();

// Security & Core Middlewares
app.use(securityMiddleware["configure-Helmet"]());
app.use(securityMiddleware["configure-Cors"]());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(loggerMiddleware["log-ApiRequest"]);

// Static Uploads Directory (categorized ai-media subfolders + legacy flat-path fallback)
for (const sub of [
  ["uploads", "avatars"],
  ["uploads", "ai-media", "unsplash"],
  ["uploads", "ai-media", "canva"],
  ["uploads", "ai-media", "videos"],
]) {
  const dir = path.join(__dirname, ...sub);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.get("/uploads/ai-media/:filename", (req, res, next) => {
  const safeName = path.basename(String(req.params.filename || ""));
  if (!safeName) return next();
  for (const folder of ["canva", "unsplash", "videos"]) {
    const candidate = path.join(__dirname, "uploads", "ai-media", folder, safeName);
    if (fs.existsSync(candidate)) {
      return res.sendFile(candidate);
    }
  }
  return next();
});

// API Routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin/workspaces", workspaceRoutes);
app.use("/api/admin/invoices", invoiceRoutes);
app.use("/api/admin/tasks", taskRoutes);
app.use("/api/admin/finance", financeRoutes);
app.use("/api/admin/users", userRoutes);
app.use("/api/admin/calendar", calendarRoutes);
app.use("/api/admin/analytics", analyticsRoutes);
app.use("/api/admin/website-content", websiteContentRoutes);
app.use("/api/website-content", websiteContentRoutes);
app.use("/api/admin/projects", projectRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/admin/blogs", blogRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/admin/virtual-office", aiAgentRoutes);
app.use("/api/admin/content", contentRoutes);
app.use("/api/admin/catalogue", catalogueRoutes);
app.use("/api/catalogue", catalogueRoutes);
app.use("/api/admin/sdlc", sdlcRoutes);
app.use("/api/admin/integrations", integrationsRoutes);
app.use("/api/admin/crm", crmRoutes);

// Error Handling Middlewares (Must be registered last)
app.use(errorMiddleware["handle-NotFound"]);
app.use(errorMiddleware["handle-CentralizedError"]);

// Database Authentication & Server Startup
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  (async () => {
    try {
      await db.authenticate();
      console.log("[Database] MySQL Connection established successfully.");

      const server = http.createServer(app);
      initSocketServer(server);
      registerOfficeMentionListener();
      startOfficeLifeSim();
      startTelegramBridge();
      startBlogAutoScheduler();
      startTaskHoldScheduler();

      server.listen(PORT, () => {
        console.log(`[Server] Grove Backend + Socket.io running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
      });

      const shutdown = () => {
        stopOfficeLifeSim();
        stopTelegramBridge();
        stopBlogAutoScheduler();
        stopTaskHoldScheduler();
        server.close(() => process.exit(0));
      };
      process.once("SIGINT", shutdown);
      process.once("SIGTERM", shutdown);
    } catch (error) {
      console.error("[Database] Failed to connect to MySQL database:", error.message);
      process.exit(1);
    }
  })();
}

// Grove Backend Server Entrypoint
app.initSocketServer = initSocketServer;
module.exports = app;
