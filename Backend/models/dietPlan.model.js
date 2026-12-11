const mongoose = require("mongoose");

const mealSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    food: { type: String, required: true, trim: true },
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, required: true, min: 0 },
  },
  { _id: true },
);

const supplementSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    timing: { type: String, required: true, trim: true },
    note: { type: String, default: "", trim: true },
  },
  { _id: true },
);

const dietPlanSchema = new mongoose.Schema(
  {
    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    goal: {
      type: String,
      default: "",
      trim: true,
    },
    weight: {
      type: String,
      default: "",
      trim: true,
    },
    dailyCalories: {
      type: Number,
      default: 0,
      min: 0,
    },
    dailyProtein: {
      type: Number,
      default: 0,
      min: 0,
    },
    meals: {
      type: [mealSchema],
      default: [],
    },
    supplements: {
      type: [supplementSchema],
      default: [],
    },
    trainerNote: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true },
);

dietPlanSchema.index({ trainerId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("DietPlan", dietPlanSchema);
