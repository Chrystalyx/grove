const express = require("express");
const router = express.Router();

const projectController = require("../controllers/projectController");
const authMiddleware = require("../middleware/authMiddleware");

// Public endpoints
router.get("/", projectController["read-Projects"]);
router.get("/:slugOrId", projectController["read-ProjectDetail"]);

// Administrative mutation endpoints (Super Admin only)
router.post(
  "/",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  projectController["create-Project"]
);

router.put(
  "/:id",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  projectController["update-Project"]
);

router.post(
  "/:id/translate",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  projectController["translate-Project"]
);

router.delete(
  "/:id",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  projectController["delete-Project"]
);

module.exports = router;

