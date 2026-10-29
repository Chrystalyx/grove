const express = require("express");
const router = express.Router();

const blogController = require("../controllers/blogController");
const authMiddleware = require("../middleware/authMiddleware");

// Public endpoints
router.get("/", blogController["read-Blogs"]);
router.get("/:slugOrId", blogController["read-BlogDetail"]);

// Administrative mutation endpoints (Super Admin only)
router.post(
  "/",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  blogController["create-Blog"]
);

router.put(
  "/:id",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  blogController["update-Blog"]
);

router.delete(
  "/:id",
  authMiddleware["authenticate-JwtToken"],
  authMiddleware["authorize-UserRole"]("Super Admin"),
  blogController["delete-Blog"]
);

module.exports = router;

