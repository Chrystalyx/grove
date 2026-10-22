const express = require("express");
const router = express.Router();

const workspaceController = require("../controllers/workspaceController");
const authMiddleware = require("../middleware/authMiddleware");

// All workspace routes require valid JWT token
router.use(authMiddleware["authenticate-JwtToken"]);

router.get("/", workspaceController["read-WorkspaceList"]);

router.post(
  "/",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  workspaceController["create-Workspace"]
);

router.get("/:id", workspaceController["read-WorkspaceDetail"]);

router.put(
  "/:id",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  workspaceController["update-Workspace"]
);

router.delete(
  "/:id",
  authMiddleware["authorize-UserRole"]("Super Admin"),
  workspaceController["delete-Workspace"]
);

router.post(
  "/:id/members",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  workspaceController["create-WorkspaceMember"]
);

router.delete(
  "/:id/members/:userId",
  authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"),
  workspaceController["delete-WorkspaceMember"]
);

module.exports = router;
