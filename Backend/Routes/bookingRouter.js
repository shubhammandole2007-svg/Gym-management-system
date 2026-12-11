const express = require("express");
const router = express.Router();

const {
  createBooking,
  getAllBookings,
  getMyBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  deleteBooking,
} = require("../controller/bookingController");

const { protect, admin } = require("../middleware/authMiddleware");

// Create booking (User)
router.post("/", protect, createBooking);

// Get all bookings (Admin)
router.get("/", protect, admin, getAllBookings);

// Get logged-in user's bookings (User)
router.get("/my-bookings", protect, getMyBookings);

// Get booking by ID
router.get("/:id", protect, getBookingById);

// Update booking
router.put("/:id", protect, updateBooking);

// Cancel booking
router.patch("/:id/cancel", protect, cancelBooking);

// Delete booking (Admin)
router.delete("/:id", protect, admin, deleteBooking);

module.exports = router;
