const express = require("express");
const router = express.Router();

const {
  createWorkout,
  getAllWorkouts,
  getUserWorkouts,
  updateWorkout,
  updateWorkoutStatus,
  deleteWorkout,
} = require("../controller/workoutController");

// Import your existing authentication middleware
const { protect, admin } = require("../middleware/authMiddleware");

// Admin routes
router.post("/", protect, admin, createWorkout);

router.get("/", protect, admin, getAllWorkouts);

router.put("/:id", protect, admin, updateWorkout);

router.patch("/:id/status", protect, admin, updateWorkoutStatus);

router.delete("/:id", protect, admin, deleteWorkout);

// Member route
router.get("/user/:userId", protect, getUserWorkouts);

module.exports = router;
