const express = require("express");
const router = express.Router();

const {
  createProgram,
  getAllPrograms,
  getProgramById,
  updateProgram,
  deleteProgram,
  toggleProgramStatus,
} = require("../controller/programController");

const { protect } = require("../middleware/authMiddleware");

// PUBLIC ROUTES

// Get all active programs
router.get("/", getAllPrograms);

// Get single program
router.get("/:id", getProgramById);

// ADMIN PROTECTED ROUTES

// Create program
router.post("/create", protect, createProgram);

// Update program
router.put("/:id", protect, updateProgram);

// Delete program
router.delete("/:id", protect, deleteProgram);

// Activate / Deactivate program
router.patch("/:id/status", protect, toggleProgramStatus);

module.exports = router;
