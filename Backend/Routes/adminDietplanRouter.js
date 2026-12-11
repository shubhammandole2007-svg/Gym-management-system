const express = require("express");
const router = express.Router();

const {
  getAllDietPlans,
  getDietPlanById,
} = require("../controller/adminDietController.js");

const { protect, admin } = require("../middleware/authMiddleware");

router.get("/diet-plans", protect, admin, getAllDietPlans);
router.get("/diet-plans/:id", protect, admin, getDietPlanById);

module.exports = router;
