const DietPlan = require("../models/dietPlan.model");

// GET LOGGED-IN MEMBER'S DIET PLAN
const getMyDietPlan = async (req, res,next) => {
  try {
    const userId = req.user._id;

    const dietPlan = await DietPlan.findOne({ userId }).populate(
      "trainerId",
      "name email",
    );

    if (!dietPlan) {
      return res.status(200).json({
        success: true,
        message: "No diet plan has been assigned to you yet.",
        dietPlan: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Diet plan fetched successfully.",
      dietPlan,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyDietPlan,
};
