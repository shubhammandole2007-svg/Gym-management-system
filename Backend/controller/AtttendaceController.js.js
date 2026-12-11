const mongoose = require("mongoose");
const Attendance = require("../models/Attendance.model");
const User = require("../models/user.model");

// ======================================
// HELPER: NORMALIZE DATE
// ======================================
const normalizeDate = (date) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  return new Date(
    Date.UTC(
      parsedDate.getUTCFullYear(),
      parsedDate.getUTCMonth(),
      parsedDate.getUTCDate(),
    ),
  );
};

// ======================================
// HELPER: DATE RANGE
// ======================================
const buildDateFilter = (startDate, endDate) => {
  const filter = {};

  if (startDate || endDate) {
    filter.attendanceDate = {};

    if (startDate) {
      const start = normalizeDate(startDate);
      if (!start) throw new Error("Invalid start date");

      filter.attendanceDate.$gte = start;
    }

    if (endDate) {
      const end = normalizeDate(endDate);
      if (!end) throw new Error("Invalid end date");

      end.setUTCDate(end.getUTCDate() + 1);
      filter.attendanceDate.$lt = end;
    }
  }

  return filter;
};

// ======================================
// MARK ATTENDANCE (ADMIN)
// ======================================
exports.markAttendance = async (req, res, next) => {
  try {
    const { userId, attendanceDate, status, checkIn, checkOut, notes } =
      req.body;

    if (!userId || !attendanceDate || !status) {
      return res.status(400).json({
        success: false,
        message: "User ID, attendance date and status are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!["Present", "Absent", "Late"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
      });
    }

    const date = normalizeDate(attendanceDate);

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance date",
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

    const existing = await Attendance.findOne({
      userId,
      attendanceDate: date,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Attendance already marked for this date",
      });
    }

    const attendance = await Attendance.create({
      userId,
      attendanceDate: date,
      status,
      checkIn: status === "Absent" ? null : checkIn || new Date(),
      checkOut: status === "Absent" ? null : checkOut || null,
      markedBy: req.user.id,
      notes: notes || "",
    });

    return res.status(201).json({
      success: true,
      message: "Attendance marked successfully",
      attendance,
    });
  } catch (error) {
    console.error("Mark Attendance Error:", error);
    next(error);
  }
};

// ======================================
// GET ALL ATTENDANCE (ADMIN)
// ======================================
exports.getAllAttendance = async (req, res,next) => {
  try {
    const { search, status, date, startDate, endDate, userId } = req.query;

    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (userId) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user ID",
        });
      }

      filter.userId = userId;
    }

    if (date) {
      const selectedDate = normalizeDate(date);

      if (!selectedDate) {
        return res.status(400).json({
          success: false,
          message: "Invalid date",
        });
      }

      const nextDate = new Date(selectedDate);
      nextDate.setUTCDate(nextDate.getUTCDate() + 1);

      filter.attendanceDate = {
        $gte: selectedDate,
        $lt: nextDate,
      };
    } else {
      try {
        Object.assign(filter, buildDateFilter(startDate, endDate));
      } catch (error) {
        next(error);
      }
    }

    let attendance = await Attendance.find(filter)
      .populate("userId", "fullName name email phone")
      .populate("markedBy", "fullName")
      .sort({
        attendanceDate: -1,
        createdAt: -1,
      });

    if (search) {
      const searchText = search.toLowerCase();

      attendance = attendance.filter((record) => {
        const name = record.userId?.fullName || record.userId?.name || "";

        const email = record.userId?.email || "";

        return (
          name.toLowerCase().includes(searchText) ||
          email.toLowerCase().includes(searchText)
        );
      });
    }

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
// GET MY ATTENDANCE (MEMBER)
// ======================================
exports.getMyAttendance = async (req, res,next) => {
  try {
    const attendance = await Attendance.find({
      userId: req.user.id,
    })
      .populate("markedBy", "fullName")
      .sort({ attendanceDate: -1 });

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
// GET ATTENDANCE BY ID
// ======================================
exports.getAttendanceById = async (req, res,next) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate("userId", "fullName name email phone")
      .populate("markedBy", "fullName");

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    return res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE ATTENDANCE
// ======================================
exports.updateAttendance = async (req, res,next) => {
  try {
    const { status, checkIn, checkOut, notes } = req.body;

    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    if (
      status !== undefined &&
      !["Present", "Absent", "Late"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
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

      if (status && !attendance.checkIn) {
        attendance.checkIn = new Date();
      }
    }

    if (notes !== undefined) {
      attendance.notes = notes;
    }

    attendance.markedBy = req.user.id;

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

// ======================================
// GET ATTENDANCE STATISTICS (ADMIN)
// ======================================
exports.getAttendanceStats = async (req, res,next) => {
  try {
    const { startDate, endDate, userId } = req.query;

    const match = {};

    if (userId) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user ID",
        });
      }

      match.userId = new mongoose.Types.ObjectId(userId);
    }

    try {
      Object.assign(match, buildDateFilter(startDate, endDate));
    } catch (error) {
      next(error);
    }

    const stats = await Attendance.aggregate([
      {
        $match: match,
      },
      {
        $group: {
          _id: null,

          total: {
            $sum: 1,
          },

          present: {
            $sum: {
              $cond: [{ $eq: ["$status", "Present"] }, 1, 0],
            },
          },

          absent: {
            $sum: {
              $cond: [{ $eq: ["$status", "Absent"] }, 1, 0],
            },
          },

          late: {
            $sum: {
              $cond: [{ $eq: ["$status", "Late"] }, 1, 0],
            },
          },

          uniqueMembers: {
            $addToSet: "$userId",
          },
        },
      },
      {
        $project: {
          _id: 0,
          total: 1,
          present: 1,
          absent: 1,
          late: 1,
          uniqueMembers: {
            $size: "$uniqueMembers",
          },
        },
      },
    ]);

    const result = stats[0] || {
      total: 0,
      present: 0,
      absent: 0,
      late: 0,
      uniqueMembers: 0,
    };

    return res.status(200).json({
      success: true,
      stats: result,
    });
  } catch (error) {
    next(error);
  }
};
