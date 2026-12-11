const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    attendanceDate: {
      type: Date,
      required: true,
    },

    checkIn: {
      type: Date,
      default: null,
    },

    checkOut: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Present", "Absent", "Late"],
      default: "Present",
      required: true,
    },

    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// One attendance record per member per day
attendanceSchema.index({ userId: 1, attendanceDate: 1 }, { unique: true });

// Useful for date-based reports
attendanceSchema.index({ attendanceDate: 1, status: 1 });

module.exports = mongoose.model("Attendance", attendanceSchema);
