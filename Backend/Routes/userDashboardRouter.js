const express = require("express");
const router = express.Router();

const { getUserDashboard } = require("../controller/userDashboardController");

const { protect } = require("../middleware/authMiddleware");

// USER DASHBOARD
router.get("/", protect, getUserDashboard);

module.exports = router;
