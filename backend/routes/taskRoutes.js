const express = require("express");
const router = express.Router();

const taskController = require("../controllers/taskController");
const authMiddleware = require("../middleware/authMiddleware");

// All task endpoints require authentication
router.use(authMiddleware["authenticate-JwtToken"]);

// Static and specialized sub-routes
router.delete("/comments/:commentId", taskController["delete-TaskComment"]);
router.delete("/attachments/:attachmentId", taskController["delete-TaskAttachment"]);

// Collection routes
router.get("/", taskController["read-TaskList"]);
router.post("/", taskController["create-Task"]);

// Item routes
router.get("/:id", taskController["read-TaskDetail"]);
router.put("/:id", taskController["update-Task"]);
router.patch("/:id/reorder", taskController["update-TaskReorder"]);
router.delete("/:id", taskController["delete-Task"]);

// Sub-resource routes
router.post("/:id/comments", taskController["create-TaskComment"]);
router.post("/:id/attachments", taskController["create-TaskAttachment"]);

module.exports = router;
