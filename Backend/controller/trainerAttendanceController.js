
const mongoose = require("mongoose");
const Attendance = require("../models/Attendance.model");
const User = require("../models/user.model");

// ======================================
// GET TRAINER'S ASSIGNED MEMBERS
// ======================================
exports.getMyMembers = async (req, res, next) => {
  try {
    const trainerId = req.user.id || req.user._id;

    const members = await User.find({
      trainerId,
      role: "user",
    })
      .select("fullName name email phone membershipStatus")
      .populate("membershipId", "name");

    return res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// MARK ATTENDANCE BY TRAINER
// ======================================
exports.markMemberAttendance = async (req, res, next) => {
  try {
    const trainerId = req.user.id || req.user._id;

    const { userId, attendanceDate, status, checkIn, checkOut, notes } =
      req.body;

    if (!userId || !attendanceDate || !status) {
      return res.status(400).json({
        success: false,
        message: "Member, attendance date and status are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    if (!["Present", "Absent", "Late"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
      });
    }

    // Verify that this member belongs to this trainer
    const member = await User.findOne({
      _id: userId,
      trainerId,
      role: "user",
    });

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to mark attendance for this member",
      });
    }

    const parsedDate = new Date(attendanceDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance date",
      });
    }

    const date = new Date(
      Date.UTC(
        parsedDate.getUTCFullYear(),
        parsedDate.getUTCMonth(),
        parsedDate.getUTCDate()
      )
    );

    // Prevent duplicate attendance
    const existing = await Attendance.findOne({
      userId,
      attendanceDate: date,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Attendance already marked for this member",
      });
    }

    const attendance = await Attendance.create({
      userId,
      attendanceDate: date,
      status,
      checkIn:
        status === "Absent" ? null : checkIn || new Date(),
      checkOut:
        status === "Absent" ? null : checkOut || null,
      markedBy: trainerId,
      notes: notes || "",
    });

    return res.status(201).json({
      success: true,
      message: "Member attendance marked successfully",
      attendance,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET ATTENDANCE OF TRAINER'S MEMBERS
// ======================================
exports.getMyMembersAttendance = async (req, res, next) => {
  try {
    const trainerId = req.user.id || req.user._id;

    const members = await User.find({
      trainerId,
      role: "user",
    }).select("_id");

    const memberIds = members.map((member) => member._id);

    const attendance = await Attendance.find({
      userId: { $in: memberIds },
    })
      .populate("userId", "fullName name email phone")
      .populate("markedBy", "fullName")
      .sort({
        attendanceDate: -1,
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: attendance.length,
      attendance,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE MEMBER ATTENDANCE BY TRAINER
// ======================================
exports.updateMemberAttendance = async (req, res, next) => {
  try {
    const trainerId = req.user.id || req.user._id;

    const { status, checkIn, checkOut, notes } = req.body;

    if (status !== undefined &&
        !["Present", "Absent", "Late"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
      });
    }

    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    // Verify ownership of the member
    const member = await User.findOne({
      _id: attendance.userId,
      trainerId,
      role: "user",
    });

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this attendance record",
      });
    }

    if (status !== undefined) {
      attendance.status = status;
    }

    if (attendance.status === "Absent") {
      attendance.checkIn = null;
      attendance.checkOut = null;
    } else {
      if (checkIn !== undefined) {
        const parsed = checkIn ? new Date(checkIn) : null;

        if (parsed && Number.isNaN(parsed.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid check-in date",
          });
        }

        attendance.checkIn = parsed;
      }

      if (checkOut !== undefined) {
        const parsed = checkOut ? new Date(checkOut) : null;

        if (parsed && Number.isNaN(parsed.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid check-out date",
          });
        }

        attendance.checkOut = parsed;
      }
    }

    if (notes !== undefined) {
      attendance.notes = notes;
    }

    attendance.markedBy = trainerId;

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      attendance,
    });
  } catch (error) {
    next(error);
  }
};
