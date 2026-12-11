const express = require("express");
const router = express.Router();

const {
  assignMembership,
  getUserMembership,
} = require("../controller/membershipAssigmentController");

const { protect, admin } = require("../middleware/authMiddleware");

// Admin assigns membership
router.post("/assign", protect, admin, assignMembership);

// User gets own membership
router.get("/my-membership", protect, getUserMembership);

// Admin gets a particular user's membership
router.get("/user/:userId", protect, admin, getUserMembership);

module.exports = router;
