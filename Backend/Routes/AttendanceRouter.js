const express = require("express");
const router = express.Router();

const {
  markAttendance,
  getAllAttendance,
  getMyAttendance,
  getAttendanceById,
  updateAttendance,
  getAttendanceStats,
} = require("../controller/AtttendaceController.js");

const { protect, admin } = require("../middleware/authMiddleware");

// ======================================
// MEMBER ROUTES
// ======================================

// Get logged-in member attendance
router.get("/my-attendance", protect, getMyAttendance);

// ======================================
// ADMIN ROUTES
// ======================================

// Apply authentication and admin authorization
router.use(protect);
router.use(admin);

// Mark attendance
router.post("/", markAttendance);

// Get attendance statistics
router.get("/stats", getAttendanceStats);

// Get all attendance records
router.get("/", getAllAttendance);

// Get attendance by ID
router.get("/:id", getAttendanceById);

// Update attendance
router.put("/:id", updateAttendance);

module.exports = router;
