const express = require("express");
const router = express.Router();

const {
  createPayment,
  getAllPayments,
  getMyPayments,
  getPaymentById,
  updatePaymentStatus,
  getPaymentStats,
} = require("../controller/PaymentController");

const { protect, admin } = require("../middleware/authMiddleware");

// ======================================
// MEMBER ROUTES
// ======================================

// Get logged-in member's payment history
router.get("/my-payments", protect, getMyPayments);

// ======================================
// ADMIN ROUTES
// ======================================

// All routes below require admin authentication
router.use(protect, admin);

// Create payment record
router.post("/", createPayment);

// Get payment statistics
router.get("/stats", getPaymentStats);

// Get all payments
router.get("/", getAllPayments);

// Update payment status
router.put("/:id/status", updatePaymentStatus);

// Get payment by ID
router.get("/:id", getPaymentById);

module.exports = router;
