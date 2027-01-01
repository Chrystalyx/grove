const express = require("express");
const router = express.Router();

const crmController = require("../controllers/crmController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware["authenticate-JwtToken"]);
router.use(authMiddleware["authorize-UserRole"]("Super Admin", "Lead Developer"));

router.get("/overview", crmController["read-CrmOverview"]);
router.get("/leads", crmController["read-CrmLeads"]);
router.post("/leads", crmController["create-CrmLead"]);
router.post("/leads/import", crmController["import-CrmLeads"]);
router.post("/leads/discover-osm", crmController["discover-OpenStreetMapLeads"]);
router.post("/leads/discover-web", crmController["discover-WebSearchLeads"]);
router.get("/leads/:id", crmController["read-CrmLeadDetail"]);
router.put("/leads/:id", crmController["update-CrmLead"]);
router.delete("/leads/:id", crmController["delete-CrmLead"]);
router.post("/leads/:id/audit", crmController["audit-CrmLead"]);
router.post("/leads/:id/outreach", crmController["build-OutreachPayload"]);
router.post("/leads/:id/whatsapp-send", crmController["send-OfficialWhatsApp"]);
router.post("/leads/:id/notes", crmController["add-LeadNote"]);
router.post("/leads/:id/convert", crmController["convert-LeadToWorkspace"]);

module.exports = router;
