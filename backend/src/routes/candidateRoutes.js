const express = require("express");
const candidateController = require("../controllers/candidateController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/skills", authMiddleware("candidate"), candidateController.saveSkill);
router.get("/jobs", authMiddleware(), candidateController.listJobs);
router.get("/:id", authMiddleware(), candidateController.getCandidate);

module.exports = router;
