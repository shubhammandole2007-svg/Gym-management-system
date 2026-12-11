const express = require("express");
const router = express.Router();

const trainerMemberController = require("../controller/trainerMamberController");

const { protect } = require("../middleware/authMiddleware");

// Get all trainer members
router.get("/", protect, trainerMemberController.getTrainerMembers);

// Get individual member details
router.get("/:memberId", protect, trainerMemberController.getTrainerMemberById);

module.exports = router;
