const express = require("express");
const router = express.Router();

const contentController = require("../controllers/contentController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware["authenticate-JwtToken"]);

router.get("/", contentController.list);
router.post("/:id/approve", contentController.approve);
router.post("/:id/reject", contentController.reject);
router.post("/:id/publish", contentController.publish);
router.post("/:id/retry", contentController.retry);
router.delete("/:id", contentController.remove);

module.exports = router;
