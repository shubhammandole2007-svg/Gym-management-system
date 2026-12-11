const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    title: {
      type: String,
      required: true,
    },

    description: String,

    workoutDate: {
      type: Date,
      required: true,
    },

    startTime: String,

    endTime: String,

    durationMinutes: {
      type: Number,
      default: 60,
    },

    caloriesBurned: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["Upcoming", "Completed", "Cancelled"],
      default: "Upcoming",
    },
    sessionType: {
      type: String,
      default: "Personal Training",
    },
    notes: {
      type: String,
      default: "",
    },
    category: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Workout", workoutSchema);
