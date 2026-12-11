const express = require("express");
const router = express.Router();

const {
  createTrainer,
  getAllTrainers,
  getTrainerById,
  updateTrainer,
  deleteTrainer,
  toggleTrainerStatus,
} = require("../controller/trainerController");

const { protect } = require("../middleware/authMiddleware");

// PUBLIC ROUTES

// Get all active trainers
router.get("/", getAllTrainers);

// Get single trainer
router.get("/:id", getTrainerById);

// PROTECTED ROUTES

// Create trainer
router.post("/", protect, createTrainer);

// Update trainer
router.put("/:id", protect, updateTrainer);

// Delete trainer
router.delete("/:id", protect, deleteTrainer);

// Activate / Deactivate trainer
router.patch("/:id/status", protect, toggleTrainerStatus);

module.exports = router;
