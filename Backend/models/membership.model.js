const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Membership name is required"],
      enum: ["Basic", "Standard", "Premium"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Membership description is required"],
    },

    price: {
      type: Number,
      required: [true, "Membership price is required"],
      min: [0, "Price cannot be negative"],
    },

    duration: {
      type: String,
      required: [true, "Membership duration is required"],
      min: [1, "Duration must be at least one day"],
    },

    durationType: {
      type: String,
      enum: ["Days", "Months", "Years"],
      default: "Months",
    },

    features: [
      {
        type: String,
        trim: true,
      },
    ],

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    popular: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Membership = mongoose.model("Membership", membershipSchema);

module.exports = Membership;
