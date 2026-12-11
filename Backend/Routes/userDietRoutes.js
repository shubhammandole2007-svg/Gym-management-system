const express = require("express");
const router = express.Router();

const { getMyDietPlan } = require("../controller/userDietController");
const { protect } = require("../middleware/authMiddleware");

// Logged-in member's diet plan
router.get("/diet-plan", protect, getMyDietPlan);

module.exports = router;
