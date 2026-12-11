const User = require("../models/user.model");
const bcrypt = require("bcryptjs");

// ======================================
// GET ALL USERS
// ======================================
exports.getAllUsers = async (req, res, next) => {
  try {
    const { search, status } = req.query;

    let filter = { role: "user" };

    // Search by name, email or phone
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by membership status
    if (status && status !== "All") {
      filter.membershipStatus = status;
    }

    const users = await User.find(filter)
      .select("-password")
      .populate("trainerId", "name fullName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET SINGLE USER
// ======================================
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE USER
// ======================================

exports.updateUser = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      age,
      gender,
      fitnessGoal,
      program,
      programId,
      fitnessLevel,
      membershipStatus,
      membershipId,
      trainerId,
      trainer,
      joiningDate,
      expiryDate,
    } = req.body;

    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Only update fields that are provided
    const allowedFields = {
      fullName,
      email,
      phone,
      age,
      gender,
      fitnessGoal,
      program,
      programId,
      fitnessLevel,
      membershipStatus,
      membershipId,
      trainerId,
      trainer,
      joiningDate,
      expiryDate,
    };

    Object.entries(allowedFields).forEach(([key, value]) => {
      if (value !== undefined) {
        user[key] = value;
      }
    });

    await user.save();

    // Return populated references
    const updatedUser = await User.findById(user._id)
      .populate("membershipId")
      .populate("programId")
      .populate("trainerId");

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// DELETE USER
// ======================================
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndDelete(user._id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET USER STATISTICS
// ======================================
exports.getUserStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({
      role: "user",
    });

    const activeUsers = await User.countDocuments({
      role: "user",
      membershipStatus: "Active",
    });

    const pendingUsers = await User.countDocuments({
      role: "user",
      membershipStatus: "Pending",
    });

    const cancelledUsers = await User.countDocuments({
      role: "user",
      membershipStatus: "Cancelled",
    });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        pendingUsers,
        cancelledUsers,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET MY PROFILE
// ======================================
exports.getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE MY PROFILE
// ======================================
exports.updateMyProfile = async (req, res, next) => {
  try {
    const { fullName, email, phone, age, gender, fitnessGoal, fitnessLevel } =
      req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const allowedFields = {
      fullName,
      email,
      phone,
      age,
      gender,
      fitnessGoal,
      fitnessLevel,
    };

    Object.entries(allowedFields).forEach(([key, value]) => {
      if (value !== undefined) {
        user[key] = value;
      }
    });

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// CHANGE PASSWORD
// ======================================
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide current and new password",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};
