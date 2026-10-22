const express = require("express");
const router = express.Router();
const { db } = require("../models");
const { responseHelper } = require("../helpers");

router.get("/", async (req, res, next) => {
  try {
    await db.authenticate();
    const memory = process.memoryUsage();

    const healthData = {
      status: "healthy",
      database: "connected",
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
      memoryUsageMb: {
        rss: (memory.rss / (1024 * 1024)).toFixed(2),
        heapUsed: (memory.heapUsed / (1024 * 1024)).toFixed(2),
      },
    };

    res
      .status(200)
      .json(responseHelper["format-SuccessResponse"](healthData, "System is operating normally"));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
