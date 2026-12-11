const User = require("../models/user.model");
const Workout = require("../models/workout.model");

exports.getTrainerDashboard = async (req, res, next) => {
  try {
    const trainerId = req.user?._id;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    // 1. Find members assigned to logged-in trainer
    const members = await User.find({
      trainerId: trainerId,
    })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    // 2. Find all workouts assigned to logged-in trainer
    const workouts = await Workout.find({
      trainerId: trainerId,
    })
      .populate("userId", "fullName email phone profileImage")
      .populate("trainerId", "fullName email profileImage")
      .sort({ workoutDate: -1, startTime: 1 })
      .lean();

    // 3. Member statistics
    const totalMembers = members.length;

    const activeMembers = members.filter(
      (member) => member.membershipStatus?.toLowerCase() === "active",
    ).length;

    const inactiveMembers = totalMembers - activeMembers;

    // 4. Workout/session statistics
    const totalSessions = workouts.length;

    const completedSessionsList = workouts.filter(
      (workout) => workout.status?.toLowerCase() === "completed",
    );

    const completedSessions = completedSessionsList.length;

    // 5. Completed session percentage
    const completedSessionPercentage =
      totalSessions > 0
        ? Number(((completedSessions / totalSessions) * 100).toFixed(2))
        : 0;

    // 6. Return dashboard response
    return res.status(200).json({
      success: true,
      message: "Trainer dashboard fetched successfully",

      stats: {
        totalMembers,
        activeMembers,
        inactiveMembers,
        totalSessions,
        completedSessions,
        completedSessionPercentage,
      },

      members: members.map((member) => ({
        _id: member._id,
        name: member.fullName || "Unknown Member",
        email: member.email,
        phone: member.phone,
        goal: member.fitnessGoal || "Not Specified",
        program: member.program || "Not Assigned",
        image: member.profileImage || member.avatar || "",
        status: member.membershipStatus || "Inactive",
      })),
      workouts,
      completedSessionsList,
    });
  } catch (error) {
    console.error("Trainer Dashboard Error:", error);
    next(error);
  }
};
