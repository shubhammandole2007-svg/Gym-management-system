const express = require("express");
const router = express.Router();

const {
  getTrainerAssignedMembers,
  getTrainerSchedules,
  createTrainerSchedule,
  updateTrainerSchedule,
  updateTrainerScheduleStatus,
  deleteTrainerSchedule,
} = require("../controller/trainerScheduleController");

const { protect } = require("../middleware/authMiddleware");

// All routes require authentication
router.use(protect);

// Get trainer's assigned members
router.get("/members", getTrainerAssignedMembers);

// Get all trainer schedules
router.get("/", getTrainerSchedules);

// Create schedule
router.post("/", createTrainerSchedule);

// Update complete schedule
router.put("/:scheduleId", updateTrainerSchedule);

// Update schedule status
router.patch("/:scheduleId/status", updateTrainerScheduleStatus);

// Delete schedule
router.delete("/:scheduleId", deleteTrainerSchedule);

module.exports = router;
