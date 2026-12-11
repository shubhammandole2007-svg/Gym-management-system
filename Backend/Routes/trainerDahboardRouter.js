const express = require("express");
const router = express.Router();

const {
  getTrainerDashboard,
} = require("../controller/trainerDashboardController");

const { protect } = require("../middleware/authMiddleware");

router.get("/dashboard", protect, getTrainerDashboard);

module.exports = router;
