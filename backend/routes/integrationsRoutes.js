const express = require("express");
const router = express.Router();

const integrationsController = require("../controllers/integrationsController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware["authenticate-JwtToken"]);
router.use(authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"));

router.get("/status", integrationsController["read-IntegrationsStatus"]);
router.get("/diagnostics", integrationsController["read-Diagnostics"]);
router.get("/backup", integrationsController["export-BackupJson"]);
router.get("/studio-profile", integrationsController["read-StudioProfile"]);
router.put("/studio-profile", integrationsController["update-StudioProfile"]);
router.get("/lighthouse", integrationsController["read-LighthouseHistory"]);
router.post("/lighthouse/run", integrationsController["run-LighthouseAudit"]);
router.get("/ga4/overview", integrationsController["read-Ga4Overview"]);

module.exports = router;
