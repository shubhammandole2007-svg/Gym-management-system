const User = require("../models/user.model");
const Workout = require("../models/workout.model");
const mongoose = require("mongoose");

const ALLOWED_STATUSES = ["Upcoming", "Completed", "Cancelled"];

// Validate and normalize workout status
const validateStatus = (status) => {
  const normalizedStatus = typeof status === "string" ? status.trim() : "";

  return ALLOWED_STATUSES.includes(normalizedStatus) ? normalizedStatus : null;
};

// ========================================
// GET TRAINER ASSIGNED MEMBERS
// ========================================
exports.getTrainerAssignedMembers = async (req, res, next) => {
  try {
    const trainerId = req.user?._id;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    const members = await User.find({
      trainerId,
      role: "user",
    })
      .select("fullName email phone profileImage membershipStatus")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      totalMembers: members.length,
      members,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// GET ALL TRAINER SCHEDULES
// ========================================
exports.getTrainerSchedules = async (req, res, next) => {
  try {
    const trainerId = req.user?._id;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    const schedules = await Workout.find({ trainerId })
      .populate("userId", "fullName email phone profileImage")
      .sort({ workoutDate: -1, startTime: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      totalSchedules: schedules.length,
      schedules,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// CREATE TRAINER SCHEDULE
// ========================================
exports.createTrainerSchedule = async (req, res, next) => {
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
      date,
      startTime,
      endTime,
      sessionType,
      notes,
      status,
    } = req.body;

    if (!userId || !title?.trim() || !date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required schedule details",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const member = await User.findOne({
      _id: userId,
      trainerId,
      role: "user",
    });

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "You can only schedule sessions for your members",
      });
    }

    const workoutDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(workoutDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid schedule date",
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
        message: "Please provide valid session timings",
      });
    }

    const startMinutes =
      Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3, 5));

    const endMinutes =
      Number(endTime.slice(0, 2)) * 60 + Number(endTime.slice(3, 5));

    const durationMinutes = endMinutes - startMinutes;

    // IMPORTANT: Default is Upcoming, not Scheduled
    const scheduleStatus = status ? validateStatus(status) : "Upcoming";

    if (!scheduleStatus) {
      return res.status(400).json({
        success: false,
        message: "Invalid schedule status",
        allowedStatuses: ALLOWED_STATUSES,
        receivedStatus: status,
      });
    }

    const schedule = await Workout.create({
      trainerId,
      userId,
      title: title.trim(),
      workoutDate,
      startTime,
      endTime,
      durationMinutes,
      sessionType: sessionType || "Personal Training",
      notes: notes || "",
      status: scheduleStatus,
      caloriesBurned: 0,
    });

    const populatedSchedule = await Workout.findById(schedule._id)
      .populate("userId", "fullName email phone profileImage")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Schedule created successfully",
      schedule: populatedSchedule,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// UPDATE TRAINER SCHEDULE
// ========================================
exports.updateTrainerSchedule = async (req, res, next) => {
  try {
    const trainerId = req.user?._id;
    const { scheduleId } = req.params;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(scheduleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid schedule ID",
      });
    }

    const {
      userId,
      title,
      date,
      startTime,
      endTime,
      sessionType,
      notes,
      status,
    } = req.body;

    if (!userId || !title?.trim() || !date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required schedule details",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const member = await User.findOne({
      _id: userId,
      trainerId,
      role: "user",
    });

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "You can only schedule sessions for your members",
      });
    }

    const workoutDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(workoutDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid schedule date",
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
        message: "Please provide valid session timings",
      });
    }

    const startMinutes =
      Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3, 5));

    const endMinutes =
      Number(endTime.slice(0, 2)) * 60 + Number(endTime.slice(3, 5));

    const durationMinutes = endMinutes - startMinutes;

    const scheduleStatus = status ? validateStatus(status) : "Upcoming";

    if (!scheduleStatus) {
      return res.status(400).json({
        success: false,
        message: "Invalid schedule status",
        allowedStatuses: ALLOWED_STATUSES,
        receivedStatus: status,
      });
    }

    const schedule = await Workout.findOneAndUpdate(
      {
        _id: scheduleId,
        trainerId,
      },
      {
        $set: {
          userId,
          title: title.trim(),
          workoutDate,
          startTime,
          endTime,
          durationMinutes,
          sessionType: sessionType || "Personal Training",
          notes: notes || "",
          status: scheduleStatus,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("userId", "fullName email phone profileImage")
      .lean();

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Schedule not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Schedule updated successfully",
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// UPDATE SCHEDULE STATUS
// ========================================
exports.updateTrainerScheduleStatus = async (req, res, next) => {
  try {
    const trainerId = req.user?._id;
    const { scheduleId } = req.params;
    const { status } = req.body;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(scheduleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid schedule ID",
      });
    }

    const scheduleStatus = validateStatus(status);

    if (!scheduleStatus) {
      return res.status(400).json({
        success: false,
        message: "Invalid schedule status",
        allowedStatuses: ALLOWED_STATUSES,
        receivedStatus: status,
      });
    }

    const schedule = await Workout.findOneAndUpdate(
      {
        _id: scheduleId,
        trainerId,
      },
      {
        $set: {
          status: scheduleStatus,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("userId", "fullName email")
      .lean();

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Schedule not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Schedule status updated successfully",
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// DELETE TRAINER SCHEDULE
// ========================================
exports.deleteTrainerSchedule = async (req, res, next) => {
  try {
    const trainerId = req.user?._id;
    const { scheduleId } = req.params;

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(scheduleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid schedule ID",
      });
    }

    const schedule = await Workout.findOneAndDelete({
      _id: scheduleId,
      trainerId,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Schedule not found or unauthorized",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Schedule deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
