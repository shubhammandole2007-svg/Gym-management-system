const mongoose = require("mongoose");
const User = require("../models/user.model");
const DietPlan = require("../models/dietPlan.model");

// GET MEMBERS ASSIGNED TO TRAINER
const getDietMembers = async (req, res, next) => {
  try {
    const members = await User.find({
      trainerId: req.user._id,
      role: "user",
    }).select("fullName email phone profileImage");

    res.status(200).json({
      success: true,
      totalMembers: members.length,
      members,
    });
  } catch (error) {
    next(error);
  }
};

// GET DIET PLAN FOR A SELECTED MEMBER
const getMemberDietPlan = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    const member = await User.findOne({
      _id: userId,
      trainerId: req.user._id,
      role: "user",
    }).select("fullName email");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Assigned member not found.",
      });
    }

    const dietPlan = await DietPlan.findOne({
      trainerId: req.user._id,
      userId,
    }).lean();

    res.status(200).json({
      success: true,
      member,
      dietPlan,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE OR UPDATE MEMBER DIET PLAN
const saveMemberDietPlan = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const {
      goal,
      weight,
      dailyCalories,
      dailyProtein,
      meals,
      supplements,
      trainerNote,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    const member = await User.findOne({
      _id: userId,
      trainerId: req.user._id,
      role: "user",
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member is not assigned to this trainer.",
      });
    }

    if (
      dailyCalories !== undefined &&
      (!Number.isFinite(Number(dailyCalories)) || Number(dailyCalories) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Daily calories must be a valid non-negative number.",
      });
    }

    if (
      dailyProtein !== undefined &&
      (!Number.isFinite(Number(dailyProtein)) || Number(dailyProtein) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Daily protein must be a valid non-negative number.",
      });
    }

    if (meals !== undefined && !Array.isArray(meals)) {
      return res.status(400).json({
        success: false,
        message: "Meals must be an array.",
      });
    }

    if (supplements !== undefined && !Array.isArray(supplements)) {
      return res.status(400).json({
        success: false,
        message: "Supplements must be an array.",
      });
    }

    const updateData = {};

    if (goal !== undefined) updateData.goal = goal;
    if (weight !== undefined) updateData.weight = weight;
    if (dailyCalories !== undefined) {
      updateData.dailyCalories = Number(dailyCalories);
    }
    if (dailyProtein !== undefined) {
      updateData.dailyProtein = Number(dailyProtein);
    }
    if (meals !== undefined) updateData.meals = meals;
    if (supplements !== undefined) updateData.supplements = supplements;
    if (trainerNote !== undefined) updateData.trainerNote = trainerNote;

    const dietPlan = await DietPlan.findOneAndUpdate(
      {
        trainerId: req.user._id,
        userId,
      },
      {
        $set: updateData,
        $setOnInsert: {
          trainerId: req.user._id,
          userId,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.status(200).json({
      success: true,
      message: "Diet plan saved successfully.",
      dietPlan,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE A MEMBER'S DIET PLAN
const deleteMemberDietPlan = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    const result = await DietPlan.findOneAndDelete({
      trainerId: req.user._id,
      userId,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Diet plan not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Diet plan deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDietMembers,
  getMemberDietPlan,
  saveMemberDietPlan,
  deleteMemberDietPlan,
};
