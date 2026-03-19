const express = require("express");
const candidateController = require("../controllers/candidateController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/apply", authMiddleware("candidate"), candidateController.apply);

module.exports = router;
