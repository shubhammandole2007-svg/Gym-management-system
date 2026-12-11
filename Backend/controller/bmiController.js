const BMI = require("../models/bmi.model");

// ========================================
// CHECK BMI
// POST /api/bmi/check
// ========================================

const checkBMI = async (req, res,next) => {
  try {
    const { height, weight } = req.body;

    // VALIDATION
    if (height === undefined || weight === undefined) {
      return res.status(400).json({
        success: false,
        message: "Height and weight are required.",
      });
    }

    const heightValue = Number(height);
    const weightValue = Number(weight);

    if (
      !Number.isFinite(heightValue) ||
      !Number.isFinite(weightValue) ||
      heightValue < 50 ||
      heightValue > 250 ||
      weightValue < 10 ||
      weightValue > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid height and weight.",
      });
    }

    // CONVERT CM TO METERS
    const heightInMeters = heightValue / 100;

    // CALCULATE BMI
    const bmiValue = weightValue / (heightInMeters * heightInMeters);

    const bmi = Number(bmiValue.toFixed(2));

    // DETERMINE BMI CATEGORY
    let category;

    if (bmi < 18.5) {
      category = "Underweight";
    } else if (bmi < 25) {
      category = "Normal Weight";
    } else if (bmi < 30) {
      category = "Overweight";
    } else {
      category = "Obese";
    }

    // SAVE BMI RECORD
    const bmiRecord = await BMI.create({
      userId: req.user?._id || null,
      height: heightValue,
      weight: weightValue,
      bmi,
      category,
    });

    return res.status(201).json({
      success: true,
      message: "BMI calculated successfully!",
      data: bmiRecord,
    });
  } catch (error) {
     next(error);
  }
};

// ========================================
// GET BMI HISTORY
// GET /api/bmi/history
// ========================================

const getBMIHistory = async (req, res,next) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Please login to view BMI history.",
      });
    }

    const history = await BMI.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
     next(error);
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  checkBMI,
  getBMIHistory,
};
