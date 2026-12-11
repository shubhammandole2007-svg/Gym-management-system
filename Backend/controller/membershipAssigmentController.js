const User = require("../models/user.model");
const Membership = require("../models/membership.model");

// ======================================
// ADMIN ASSIGNS MEMBERSHIP TO USER
// ======================================
exports.assignMembership = async (req, res,next) => {
  try {
    const { userId, membershipId, joiningDate } = req.body;

    if (!userId || !membershipId) {
      return res.status(400).json({
        success: false,
        message: "User and membership are required",
      });
    }

    const user = await User.findById(userId);

    if (!user || user.role !== "user") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const membership = await Membership.findById(membershipId);

    if (!membership || membership.status !== "Active") {
      return res.status(404).json({
        success: false,
        message: "Active membership not found",
      });
    }

    const startDate = joiningDate ? new Date(joiningDate) : new Date();

    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid joining date",
      });
    }

    const expiryDate = new Date(startDate);

    if (membership.durationType === "Days") {
      expiryDate.setDate(expiryDate.getDate() + membership.duration);
    } else if (membership.durationType === "Months") {
      expiryDate.setMonth(expiryDate.getMonth() + membership.duration);
    } else if (membership.durationType === "Years") {
      expiryDate.setFullYear(expiryDate.getFullYear() + membership.duration);
    }

    user.membershipId = membership._id;
    user.membershipStatus = "Active";
    user.joiningDate = startDate;
    user.expiryDate = expiryDate;

    await user.save();

    const updatedUser = await User.findById(userId)
      .populate("membershipId")
      .select("-password");

    res.status(200).json({
      success: true,
      message: "Membership assigned successfully",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET USER MEMBERSHIP
// ======================================
exports.getUserMembership = async (req, res,next) => {
  try {
    const userId = req.params.userId || req.user.id;

    const user = await User.findById(userId)
      .populate("membershipId")
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Only admins can view another user's membership
    if (
      req.user.role !== "admin" &&
      user._id.toString() !== req.user.id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    // Automatically detect expired memberships
    if (
      user.membershipStatus === "Active" &&
      user.expiryDate &&
      new Date(user.expiryDate) < new Date()
    ) {
      user.membershipStatus = "Pending";
      await user.save();
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
