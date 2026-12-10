const express = require("express");
const router = express.Router();

const aiAgentController = require("../controllers/aiAgentController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware["authenticate-JwtToken"]);

router.get("/router-status", aiAgentController.getRouterStatus);
router.get("/tools", aiAgentController.listTools);
router.get("/skills", aiAgentController.listSkills);
router.get("/skills/:skillId", aiAgentController.getSkill);
router.post("/skills/install", aiAgentController.installSkill);

router.get("/agents", aiAgentController.listAgents);
router.post("/agents", aiAgentController.createAgent);
router.put("/agents/:id", aiAgentController.updateAgent);
router.delete("/agents/:id", aiAgentController.deleteAgent);

router.get("/agents/:id/tasks", aiAgentController.listAgentTasks);
router.post("/agents/:id/tasks", aiAgentController.createAgentTask);

router.post("/tasks/:taskId/approve", aiAgentController.approveTask);
router.post("/tasks/:taskId/reject", aiAgentController.rejectTask);

module.exports = router;
