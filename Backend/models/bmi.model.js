const mongoose = require("mongoose");

const bmiSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    height: {
      type: Number,
      required: true,
      min: 50,
      max: 250,
    },

    weight: {
      type: Number,
      required: true,
      min: 10,
      max: 500,
    },

    bmi: {
      type: Number,
      required: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["Underweight", "Normal Weight", "Overweight", "Obese"],
    },
  },
  {
    timestamps: true,
  },
);

const BMI = mongoose.model("BMI", bmiSchema);

module.exports = BMI;
