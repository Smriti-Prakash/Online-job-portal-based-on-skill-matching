const express = require("express");
const matchController = require("../controllers/matchController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/job/:jobId/match-scores", authMiddleware(), matchController.getMatchScores);

module.exports = router;
