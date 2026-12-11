const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats,
  getMyProfile,
  updateMyProfile,
  changePassword,
} = require("../controller/userControlle");

const { protect, admin } = require("../middleware/authMiddleware");

// ======================================
// MEMBER PROFILE ROUTES
// ======================================

// Get logged-in user's profile
router.get("/profile", protect, getMyProfile);

// Update logged-in user's profile
router.put("/update-profile", protect, updateMyProfile);

// Change password
router.put("/change-password", protect, changePassword);

// ======================================
// ADMIN USER MANAGEMENT ROUTES
// ======================================

// All routes below require admin authentication
router.use(protect, admin);

// User statistics
router.get("/stats", getUserStats);

// Get all users
router.get("/", getAllUsers);

// Get user by ID
router.get("/:id", getUserById);

// Update user
router.put("/:id", updateUser);

// Delete user
router.delete("/:id", deleteUser);

module.exports = router;
