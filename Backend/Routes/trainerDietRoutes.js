const express = require("express");
const router = express.Router();

const {
  getDietMembers,
  getMemberDietPlan,
  saveMemberDietPlan,
  deleteMemberDietPlan,
} = require("../controller/trainerDietController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/members", getDietMembers);
router.get("/:userId", getMemberDietPlan);
router.put("/:userId", saveMemberDietPlan);
router.delete("/:userId", deleteMemberDietPlan);

module.exports = router;
