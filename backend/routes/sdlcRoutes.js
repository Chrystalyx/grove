const express = require("express");
const router = express.Router();

const sdlcController = require("../controllers/sdlcController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware["authenticate-JwtToken"]);

router.get("/overview", sdlcController["read-GlobalSdlcOverview"]);
router.get("/workspaces/:workspaceId", sdlcController["read-WorkspaceSdlc"]);
router.post("/workspaces/:workspaceId/initialize", sdlcController["initialize-WorkspaceSdlc"]);
router.get("/workspaces/:workspaceId/export", sdlcController["export-WorkspaceSdlcMarkdown"]);
router.post("/workspaces/:workspaceId/draft-project", sdlcController["draft-ProjectFromSdlc"]);
router.post("/workspaces/:workspaceId/draft-blog", sdlcController["draft-BlogFromSdlc"]);

router.put("/phases/:phaseId", sdlcController["update-SdlcPhase"]);
router.post("/phases/:phaseId/sync-calendar", sdlcController["sync-PhaseToCalendar"]);
router.post("/phases/:phaseId/documents", sdlcController["create-SdlcDocument"]);

router.put("/documents/:docId", sdlcController["update-SdlcDocument"]);
router.delete("/documents/:docId", sdlcController["delete-SdlcDocument"]);

module.exports = router;
