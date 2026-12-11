const express = require("express");
const router = express.Router();

// Import auth controller
const {
  register,
  login,
  logout,
  getProfile,
  trainerLogin,
  forgotPassword,
  resetPassword,
} = require("../controller/authController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");

// PUBLIC ROUTES

// Register new user
router.post("/register", register);

// Login user
router.post("/login", login);
router.post("/login/trainer", trainerLogin);

// PROTECTED ROUTES

// Logout user
router.post("/logout", protect, logout);

// Get logged-in user profile
router.get("/profile", protect, getProfile);

// FORGOT PASSWORD
router.post("/forgot-password", forgotPassword);

// RESET PASSWORD
router.post("/reset-password", resetPassword);

module.exports = router;
