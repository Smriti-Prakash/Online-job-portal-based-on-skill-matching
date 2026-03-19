const express = require("express");
const recruiterController = require("../controllers/recruiterController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/job", authMiddleware("recruiter"), recruiterController.createJob);
router.get("/job/:id/applicants", authMiddleware(), recruiterController.getApplicants);

module.exports = router;
