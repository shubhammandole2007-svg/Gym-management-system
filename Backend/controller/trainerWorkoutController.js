const User = require("../models/user.model");
const Workout = require("../models/workout.model");
const mongoose = require("mongoose");

// ========================================
// GET TRAINER ASSIGNED MEMBERS
// ========================================
exports.getTrainerAssignedMembers = async (req, res,next) => {
  try {
    const trainerId = req.user?._id;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    const members = await User.find({
      trainerId: trainerId,
      role: "user",
    })
      .select("fullName email phone profileImage membershipStatus")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Assigned members fetched successfully",
      totalMembers: members.length,
      members,
    });
  } catch (error) {
   next(error);
  }
};

// ========================================
// CREATE TRAINER WORKOUT
// ========================================
exports.createTrainerWorkout = async (req, res,next) => {
  try {
    const trainerId = req.user?._id;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    const {
      userId,
      title,
      workoutDate,
      startTime,
      endTime,
      durationMinutes,
      caloriesBurned,
    } = req.body;

    if (
      !userId ||
      !title ||
      !workoutDate ||
      !startTime ||
      !endTime ||
      durationMinutes === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required workout details",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    // Verify that member belongs to this trainer
    const member = await User.findOne({
      _id: userId,
      trainerId: trainerId,
      role: "user",
    });

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "You can only assign workouts to your members",
      });
    }

    // Validate date and time
    const date = new Date(workoutDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid workout date",
      });
    }

    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      !timeRegex.test(startTime) ||
      !timeRegex.test(endTime) ||
      startTime >= endTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid start and end times",
      });
    }

    const duration = Number(durationMinutes);
    const calories = Number(caloriesBurned ?? 0);

    if (
      !Number.isFinite(duration) ||
      duration <= 0 ||
      !Number.isFinite(calories) ||
      calories < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid duration or calories",
      });
    }

    // Create workout
    const workout = await Workout.create({
      trainerId,
      userId,
      title,
      workoutDate: date,
      startTime,
      endTime,
      durationMinutes: duration,
      caloriesBurned: calories,
      status: "Upcoming",
    });

    const populatedWorkout = await Workout.findById(workout._id)
      .populate("userId", "fullName email phone profileImage")
      .populate("trainerId", "fullName email profileImage")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Workout created successfully",
      workout: populatedWorkout,
    });
  } catch (error) {
   next(error);
  }
};

// ========================================
// GET ALL TRAINER WORKOUTS
// ========================================
exports.getTrainerWorkouts = async (req, res,next) => {
  try {
    const trainerId = req.user?._id;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    const workouts = await Workout.find({
      trainerId: trainerId,
    })
      .populate("userId", "fullName email phone profileImage")
      .sort({ workoutDate: -1, startTime: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Trainer workouts fetched successfully",
      totalWorkouts: workouts.length,
      workouts,
    });
  } catch (error) {
   next(error);
  }
};

// ========================================
// UPDATE TRAINER WORKOUT STATUS
// ========================================
exports.updateTrainerWorkoutStatus = async (req, res,next) => {
  try {
    const trainerId = req.user?._id;
    const { workoutId } = req.params;
    const { status } = req.body;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(workoutId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workout ID",
      });
    }

    const allowedStatuses = ["Upcoming", "Completed", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workout status",
      });
    }

    const workout = await Workout.findOneAndUpdate(
      {
        _id: workoutId,
        trainerId: trainerId,
      },
      {
        $set: {
          status,
        },
      },
      {
         returnDocument: 'after',
        runValidators: true,
      },
    )
      .populate("userId", "fullName email")
      .lean();

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Workout status updated successfully",
      workout,
    });
  } catch (error) {
   next(error);
  }
};

// ========================================
// DELETE TRAINER WORKOUT
// ========================================
exports.deleteTrainerWorkout = async (req, res,next) => {
  try {
    const trainerId = req.user?._id;
    const { workoutId } = req.params;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(workoutId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workout ID",
      });
    }

    const workout = await Workout.findOneAndDelete({
      _id: workoutId,
      trainerId: trainerId,
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found or unauthorized",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Workout deleted successfully",
    });
  } catch (error) {
  next(error);
  }
};
// ========================================
// UPDATE TRAINER WORKOUT
// ========================================
exports.updateTrainerWorkout = async (req, res,next) => {
  try {
    const trainerId = req.user?._id;
    const { workoutId } = req.params;

    const {
      userId,
      title,
      workoutDate,
      startTime,
      endTime,
      durationMinutes,
      caloriesBurned,
    } = req.body;

    // Check trainer authentication
    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    // Validate workout ID
    if (!mongoose.Types.ObjectId.isValid(workoutId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workout ID",
      });
    }

    // Validate required fields
    if (
      !userId ||
      !title ||
      !workoutDate ||
      !startTime ||
      !endTime ||
      durationMinutes === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required workout details",
      });
    }

    // Validate member ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    // Verify that member belongs to this trainer
    const member = await User.findOne({
      _id: userId,
      trainerId,
      role: "user",
    });

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "You can only assign workouts to your members",
      });
    }

    // Validate workout date
    const date = new Date(workoutDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid workout date",
      });
    }

    // Validate time format
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      !timeRegex.test(startTime) ||
      !timeRegex.test(endTime) ||
      startTime >= endTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid start and end times",
      });
    }

    // Validate duration and calories
    const duration = Number(durationMinutes);
    const calories = Number(caloriesBurned ?? 0);

    if (
      !Number.isFinite(duration) ||
      duration <= 0 ||
      !Number.isFinite(calories) ||
      calories < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid duration or calories",
      });
    }

    // Update only this trainer's workout
    const workout = await Workout.findOneAndUpdate(
      {
        _id: workoutId,
        trainerId,
      },
      {
        $set: {
          userId,
          title: title.trim(),
          workoutDate: date,
          startTime,
          endTime,
          durationMinutes: duration,
          caloriesBurned: calories,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("userId", "fullName email phone profileImage")
      .populate("trainerId", "fullName email profileImage")
      .lean();

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Workout updated successfully",
      workout,
    });
  } catch (error) {
    next(error);
  }
};
