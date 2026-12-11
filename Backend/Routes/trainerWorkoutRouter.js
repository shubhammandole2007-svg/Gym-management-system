const express = require("express");
const router = express.Router();

const {
  getTrainerAssignedMembers,
  createTrainerWorkout,
  getTrainerWorkouts,
  updateTrainerWorkout,
  updateTrainerWorkoutStatus,
  deleteTrainerWorkout,
} = require("../controller/trainerWorkoutController");

const { protect } = require("../middleware/authMiddleware");

// All routes require authentication
router.use(protect);

// Get assigned members
router.get("/members", getTrainerAssignedMembers);

// Create workout
router.post("/", createTrainerWorkout);

// Get trainer workouts
router.get("/", getTrainerWorkouts);

// Update complete workout details
router.put("/:workoutId", updateTrainerWorkout);

// Update workout status
router.patch("/:workoutId/status", updateTrainerWorkoutStatus);

// Delete workout
router.delete("/:workoutId", deleteTrainerWorkout);

module.exports = router;
