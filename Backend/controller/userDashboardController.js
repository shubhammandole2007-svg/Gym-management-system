const User = require("../models/user.model");
const Membership = require("../models/membership.model");
const Workout = require("../models/workout.model");
const Attendance = require("../models/Attendance.model");

exports.getUserDashboard = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const now = new Date();

    // ==================================
    // CURRENT MONTH DATE RANGE
    // ==================================

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // ==================================
    // FETCH USER
    // ==================================

    const user = await User.findById(userId)
      .select("-password")
      .populate("membershipId")
      .populate("trainerId")
      .populate("programId");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ==================================
    // MEMBERSHIP DETAILS
    // ==================================

    const membership = user.membershipId;

    const membershipExpiry = user.expiryDate || membership?.expiryDate;

    const membershipDetails = membership
      ? {
          planName: membership.name || membership.planName || "Membership Plan",

          joiningDate: user.joiningDate || membership.startDate,

          expiryDate: membershipExpiry,

          status: user.membershipStatus || membership.status,

          price: membership.price,

          isActive:
            user.membershipStatus === "Active" &&
            (!membershipExpiry || new Date(membershipExpiry) >= now),
        }
      : null;

    // ==================================
    // FETCH USER WORKOUTS
    // ==================================

    const workouts = await Workout.find({
      userId: user._id,
    }).sort({
      workoutDate: -1,
      createdAt: -1,
    });

    // ==================================
    // MONTHLY WORKOUTS
    // ==================================

    const monthlyWorkouts = workouts.filter((workout) => {
      if (!workout.workoutDate) return false;

      const date = new Date(workout.workoutDate);

      return date >= monthStart && date < monthEnd;
    });

    // ==================================
    // WORKOUT STATUS NORMALIZATION
    // ==================================

    const completedWorkouts = monthlyWorkouts.filter(
      (workout) =>
        String(workout.status || "")
          .toLowerCase()
          .trim() === "completed",
    );

    const upcomingWorkouts = workouts.filter(
      (workout) =>
        String(workout.status || "")
          .toLowerCase()
          .trim() === "upcoming",
    );

    // ==================================
    // CALORIES AND WORKOUT DURATION
    // ==================================

    const totalCalories = completedWorkouts.reduce(
      (total, workout) => total + Number(workout.caloriesBurned || 0),
      0,
    );

    const totalWorkoutMinutes = completedWorkouts.reduce(
      (total, workout) => total + Number(workout.durationMinutes || 0),
      0,
    );

    // ==================================
    // MONTHLY ATTENDANCE
    // ==================================

    const attendanceRecords = await Attendance.find({
      userId: user._id,
      attendanceDate: {
        $gte: monthStart,
        $lt: monthEnd,
      },
    }).sort({
      attendanceDate: -1,
    });

    const totalAttendance = attendanceRecords.filter((record) =>
      ["present", "late"].includes(
        String(record.status || "")
          .toLowerCase()
          .trim(),
      ),
    ).length;

    const presentCount = attendanceRecords.filter(
      (record) =>
        String(record.status || "")
          .toLowerCase()
          .trim() === "present",
    ).length;

    const absentCount = attendanceRecords.filter(
      (record) =>
        String(record.status || "")
          .toLowerCase()
          .trim() === "absent",
    ).length;

    const lateCount = attendanceRecords.filter(
      (record) =>
        String(record.status || "")
          .toLowerCase()
          .trim() === "late",
    ).length;

    // ==================================
    // WORKOUT PROGRESS
    // ==================================

    const monthlyGoal = 24;

    const workoutProgress = {
      completed: completedWorkouts.length,

      goal: monthlyGoal,

      remaining: Math.max(monthlyGoal - completedWorkouts.length, 0),

      percentage: Math.min(
        Math.round((completedWorkouts.length / monthlyGoal) * 100),
        100,
      ),
    };

    // ==================================
    // TRAINER DETAILS
    // ==================================

    const trainer = user.trainerId
      ? {
          _id: user.trainerId._id,

          name: user.trainerId.fullName || user.trainerId.name || "Trainer",

          email: user.trainerId.email || "",

          phone: user.trainerId.phone || "",

          specialization:
            user.trainerId.specialization ||
            user.trainerId.expertise ||
            "Fitness Training",
        }
      : null;

    // ==================================
    // WORKOUT SCHEDULE
    // ==================================

    const weeklyWorkouts = workouts.map((workout) => ({
      _id: workout._id,

      title: workout.title,

      date: workout.workoutDate,

      startTime: workout.startTime,

      endTime: workout.endTime,

      status: workout.status || "Upcoming",

      duration: Number(workout.durationMinutes || 0),

      calories: Number(workout.caloriesBurned || 0),
    }));

    // ==================================
    // DASHBOARD RESPONSE
    // ==================================

    return res.status(200).json({
      success: true,

      message: "Dashboard data fetched successfully",

      data: {
        user: {
          _id: user._id,

          name: user.fullName || user.name || "Member",

          email: user.email,

          phone: user.phone,

          goal: user.fitnessGoal || "General Fitness",

          joiningDate: user.joiningDate,

          fitnessLevel: user.fitnessLevel,

          program: user.program || user.programId?.title || "Not Assigned",
        },

        membership: membershipDetails,

        stats: {
          totalWorkouts: workouts.length,

          monthlyWorkouts: monthlyWorkouts.length,

          workoutsCompleted: completedWorkouts.length,

          upcomingWorkouts: upcomingWorkouts.length,

          totalAttendance,

          presentCount,

          absentCount,

          lateCount,

          workoutHours: Number((totalWorkoutMinutes / 60).toFixed(1)),

          caloriesBurned: totalCalories,
        },

        progress: workoutProgress,

        trainer,

        workouts: weeklyWorkouts,
      },
    });
  } catch (error) {
    next(error);
  }
};
