const express = require("express");
const router = express.Router();

const {
  enrollProgram,
  getMyPrograms,
  getAllEnrollments,
  updateEnrollmentStatus,
  cancelEnrollment,
} = require("../controller/userProgramController");

const { protect, authorize } = require("../middleware/authMiddleware");

// USER ROUTES

// Enroll in a program
router.post("/enroll", protect, enrollProgram);

// Get logged-in user's enrolled programs
router.get("/my-programs", protect, getMyPrograms);

// Cancel enrollment
router.delete("/cancel/:id", protect, cancelEnrollment);

// ADMIN ROUTES

// Get all user enrollments
router.get("/all", protect, authorize("admin"), getAllEnrollments);

// Approve or reject enrollment
router.put("/:id/status", protect, authorize("admin"), updateEnrollmentStatus);

module.exports = router;
