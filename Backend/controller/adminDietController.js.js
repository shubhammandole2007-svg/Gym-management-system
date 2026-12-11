const DietPlan = require("../models/dietPlan.model");

const getAllDietPlans = async (req, res, next) => {
  try {
    const dietPlans = await DietPlan.find()
      .populate("userId", "fullName email")
      .populate("trainerId", "fullName email")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Diet plans fetched successfully.",
      count: dietPlans.length,
      dietPlans,
    });
  } catch (error) {
    next(error);
  }
};

const getDietPlanById = async (req, res,next) => {
  try {
    const dietPlan = await DietPlan.findById(req.params.id)
      .populate("userId", "fullName email")
      .populate("trainerId", "fullName email");

    if (!dietPlan) {
      return res.status(404).json({
        success: false,
        message: "Diet plan not found.",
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
  getAllDietPlans,
  getDietPlanById,
};
