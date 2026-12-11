const express = require("express");
const router = express.Router();

const {
  getMyMembers,
  markMemberAttendance,
  getMyMembersAttendance,
  updateMemberAttendance,
} = require("../controller/trainerAttendanceController");

const { protect, authorize } = require("../middleware/authMiddleware");

// All routes require trainer authentication
router.use(protect);
router.use(authorize("trainer"));

router.get("/members", getMyMembers);

router.post("/mark", markMemberAttendance);

router.get("/records", getMyMembersAttendance);

router.put("/records/:id", updateMemberAttendance);

module.exports = router;
