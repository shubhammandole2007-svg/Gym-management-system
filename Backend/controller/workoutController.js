const Workout = require("../models/workout.model");
const User = require("../models/user.model");

// ======================================
// CREATE WORKOUT
// ======================================
exports.createWorkout = async (req, res, next) => {
  try {
    const {
      userId,
      title,
      workoutDate,
      startTime,
      endTime,
      durationMinutes,
      caloriesBurned,
    } = req.body;

    if (!userId || !title || !workoutDate) {
      return res.status(400).json({
        success: false,
        message: "User, workout title and date are required",
      });
    }

    const user = await User.findOne({
      _id: userId,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const workout = await Workout.create({
      userId,
      title,
      workoutDate,
      startTime,
      endTime,
      status: "Upcoming",
      durationMinutes: durationMinutes || 0,
      caloriesBurned: caloriesBurned || 0,
    });

    res.status(201).json({
      success: true,
      message: "Workout scheduled successfully",
      workout,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET ALL WORKOUTS (ADMIN)
// ======================================
exports.getAllWorkouts = async (req, res, next) => {
  try {
    const workouts = await Workout.find()
      .populate("userId", "fullName email phone")
      .sort({ workoutDate: 1 });

    res.status(200).json({
      success: true,
      count: workouts.length,
      workouts,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET WORKOUTS BY USER
// ======================================
exports.getUserWorkouts = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const workouts = await Workout.find({ userId }).sort({ workoutDate: 1 });

    res.status(200).json({
      success: true,
      count: workouts.length,
      workouts,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE WORKOUT
// ======================================
exports.updateWorkout = async (req, res, next) => {
  try {
    const {
      title,
      workoutDate,
      startTime,
      endTime,
      durationMinutes,
      caloriesBurned,
    } = req.body;

    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (workoutDate !== undefined) updateData.workoutDate = workoutDate;
    if (startTime !== undefined) updateData.startTime = startTime;
    if (endTime !== undefined) updateData.endTime = endTime;

    if (durationMinutes !== undefined) {
      updateData.durationMinutes = durationMinutes;
    }

    if (caloriesBurned !== undefined) {
      updateData.caloriesBurned = caloriesBurned;
    }

    const workout = await Workout.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Workout updated successfully",
      workout,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE WORKOUT STATUS
// ======================================
exports.updateWorkoutStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["Upcoming", "Completed", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workout status",
      });
    }

    const workout = await Workout.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Workout status updated successfully",
      workout,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// DELETE WORKOUT
// ======================================
exports.deleteWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.findByIdAndDelete(req.params.id);

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Workout deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
