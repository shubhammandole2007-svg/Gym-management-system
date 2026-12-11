const express = require("express");
const router = express.Router();

const { checkBMI, getBMIHistory } = require("../controller/bmiController");

const { protect } = require("../middleware/authMiddleware");

// Protected BMI routes
router.post("/", protect, checkBMI);
router.get("/history", protect, getBMIHistory);

module.exports = router;
