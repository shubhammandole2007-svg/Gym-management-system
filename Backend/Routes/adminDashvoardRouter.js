const express = require("express");
const router = express.Router();

const { getAdminDashboard } = require("../controller/adminDahboardController");

const { protect, admin } = require("../middleware/authMiddleware");

// ======================================
// ADMIN DASHBOARD ROUTE
// ======================================

router.get("/", protect, admin, getAdminDashboard);

module.exports = router;
