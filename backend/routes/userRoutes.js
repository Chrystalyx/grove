const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

// All user management routes require authenticated session
router.use(authMiddleware["authenticate-JwtToken"]);

// Static sub-routes must precede parameterized /:id routes
router.get(
  "/kpi",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  userController["read-UserKpi"]
);

router.get(
  "/",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  userController["read-UserList"]
);

router.post(
  "/",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  userController["create-User"]
);

router.get(
  "/:id",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  userController["read-UserDetail"]
);

router.put(
  "/:id",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  userController["update-User"]
);

router.put(
  "/:id/password",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  userController["update-UserPassword"]
);

router.put(
  "/:id/avatar",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  userController["update-UserAvatar"]
);

router.delete(
  "/:id",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  userController["delete-User"]
);

module.exports = router;
