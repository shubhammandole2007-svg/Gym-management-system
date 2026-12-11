const express = require("express");
const router = express.Router();

const {
  createMembership,
  getAllMemberships,
  getMembershipById,
  updateMembership,
  deleteMembership,
} = require("../controller/membershipController");

// Authentication middleware
const { protect } = require("../middleware/authMiddleware");

// CREATE MEMBERSHIP
router.post("/", protect, createMembership);

// GET ALL MEMBERSHIPS
router.get("/", getAllMemberships);

// GET SINGLE MEMBERSHIP
router.get("/:id", getMembershipById);

// UPDATE MEMBERSHIP
router.put("/:id", protect, updateMembership);

// DELETE MEMBERSHIP
router.delete("/:id", protect, deleteMembership);

module.exports = router;
