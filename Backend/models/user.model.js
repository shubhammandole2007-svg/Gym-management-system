const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // ===================================
    // BASIC USER DETAILS
    // ===================================

    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },

    // ===================================
    // OTP PASSWORD RESET FIELDS
    // ===================================

    resetPasswordOtp: {
      type: String,
      default: null,
      select: false,
    },

    resetPasswordOtpExpires: {
      type: Date,
      default: null,
      select: false,
    },

    resetPasswordOtpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },

    // ===================================
    // PERSONAL DETAILS
    // ===================================

    age: {
      type: Number,
      min: 16,
      max: 100,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },

    // ===================================
    // FITNESS DETAILS
    // ===================================

    fitnessGoal: {
      type: String,
      enum: [
        "Build Muscle",
        "Weight Loss",
        "Improve Fitness",
        "Increase Strength",
        "Improve Flexibility",
        "General Fitness",
      ],
    },

    program: {
      type: String,
      required: [true, "Please select a fitness program"],
    },

    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      default: null,
    },

    fitnessLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },

    // ===================================
    // MEMBERSHIP DETAILS
    // ===================================

    membershipStatus: {
      type: String,
      enum: ["Pending", "Active", "Cancelled"],
      default: "Pending",
    },

    membershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      default: null,
    },

    joiningDate: {
      type: Date,
      default: null,
    },

    expiryDate: {
      type: Date,
      default: null,
    },

    // ===================================
    // TRAINER DETAILS
    // ===================================

    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trainer",
      default: null,
    },

    // ===================================
    // USER ROLE
    // ===================================

    role: {
      type: String,
      enum: ["user", "admin", "trainer"],
      default: "user",
    },
  },
  {
    timestamps: true,
  },
);

// ===================================
// HASH PASSWORD BEFORE SAVING
// ===================================

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// ===================================
// COMPARE PASSWORD
// ===================================

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
