const mongoose = require("mongoose");

const programSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Program title is required"],
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Program category is required"],
      enum: ["Strength", "Cardio", "Yoga", "Weight Loss", "Personal Training"],
    },

    level: {
      type: String,
      required: [true, "Fitness level is required"],
      enum: ["Beginner", "Intermediate", "Advanced", "All Levels"],
      default: "Beginner",
    },

    duration: {
      type: String,
      required: [true, "Program duration is required"],
    },

    description: {
      type: String,
      required: [true, "Program description is required"],
      trim: true,
    },

    image: {
      type: String,
      default: "",
    },

    price: {
      type: Number,
      default: 0,
      min: 0,
    },

    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    capacity: {
      type: Number,
      default: 20,
      min: 1,
    },

    enrolledMembers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

// EXPORT MODEL
const Program = mongoose.model("Program", programSchema);

module.exports = Program;
