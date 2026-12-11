const mongoose = require("mongoose");
const Booking = require("../models/booking.model");
const Program = require("../models/programs.model");

// ======================================
// USER ENROLLS IN A PROGRAM
// POST /api/bookings
// ======================================

exports.createBooking = async (req, res,next) => {
  try {
    const { programId, notes, bookingDate, startTime, endTime } = req.body;

    const userId = req.user?.id;

    // CHECK AUTHENTICATION
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login to enroll in a program",
      });
    }

    // VALIDATE PROGRAM ID
    if (!programId || !mongoose.Types.ObjectId.isValid(programId)) {
      return res.status(400).json({
        success: false,
        message: "Valid Program ID is required",
      });
    }

    // VALIDATE TIME SLOT
    if (!startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Please select a start time and end time",
      });
    }

    // VALIDATE TIME FORMAT
    const timeRegex = /^(0?[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/;

    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return res.status(400).json({
        success: false,
        message: "Invalid time format. Use HH:MM AM/PM",
      });
    }

    // CHECK PROGRAM
    const program = await Program.findById(programId);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    if (program.isActive === false) {
      return res.status(400).json({
        success: false,
        message: "This program is currently unavailable",
      });
    }

    // CHECK DUPLICATE ACTIVE BOOKING
    const existingBooking = await Booking.findOne({
      userId,
      programId,
      status: { $in: ["Pending", "Approved"] },
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: "You have already booked this program",
      });
    }

    // CHECK PROGRAM CAPACITY
    if (
      program.capacity !== undefined &&
      program.capacity !== null &&
      program.capacity > 0
    ) {
      const currentBookings = await Booking.countDocuments({
        programId,
        status: { $in: ["Pending", "Approved"] },
      });

      if (currentBookings >= program.capacity) {
        return res.status(400).json({
          success: false,
          message: "This program has reached its capacity",
        });
      }
    }

    // CREATE BOOKING
    const booking = await Booking.create({
      userId,
      programId,

      title: program.title,
      category: program.category,
      level: program.level,
      duration: program.duration,
      description: program.description,
      image: program.image,

      bookingDate: bookingDate ? new Date(bookingDate) : new Date(),

      // USER SELECTED TIME
      startTime: startTime,
      endTime: endTime,

      amount: program.price || 0,
      notes: notes || "",

      status: "Pending",
      paymentStatus: "Pending",
    });

    // POPULATE BOOKING
    const populatedBooking = await Booking.findById(booking._id)
      .populate("userId", "name fullName email phone")
      .populate("programId");

    return res.status(201).json({
      success: true,
      message: "Program booking request submitted successfully",
      data: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// ADMIN GETS ALL BOOKINGS
// GET /api/bookings
// ======================================
exports.getAllBookings = async (req, res,next) => {
  try {
    const bookings = await Booking.find()
      .populate("userId", "name fullName email phone")
      .populate("programId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// USER GETS OWN BOOKINGS
// GET /api/bookings/my-bookings
// ======================================
exports.getMyBookings = async (req, res,next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    const bookings = await Booking.find({ userId })
      .populate("userId", "name fullName email phone")
      .populate("programId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET SINGLE BOOKING
// GET /api/bookings/:id
// ======================================
exports.getBookingById = async (req, res,next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id)
      .populate("userId", "name fullName email phone")
      .populate("programId");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Safely check booking ownership
    const bookingUserId =
      booking.userId?._id?.toString() || booking.userId?.toString();

    const currentUserId = req.user?.id?.toString();

    if (req.user?.role !== "admin" && bookingUserId !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this booking",
      });
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE BOOKING
// ADMIN: APPROVE / REJECT / COMPLETE
// USER: UPDATE NOTES
// PUT /api/bookings/:id
// ======================================
exports.updateBooking = async (req, res,next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (req.user?.role === "admin") {
      const allowedStatuses = [
        "Pending",
        "Confirmed",
        "Completed",
        "Cancelled",
      ];

      if (req.body.status && !allowedStatuses.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking status",
        });
      }

      if (req.body.status !== undefined) {
        booking.status = req.body.status;
      }

      if (req.body.paymentStatus !== undefined) {
        booking.paymentStatus = req.body.paymentStatus;
      }

      if (req.body.amount !== undefined) {
        booking.amount = req.body.amount;
      }
    } else {
      if (booking.userId?.toString() !== req.user?.id?.toString()) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to update this booking",
        });
      }

      if (req.body.notes !== undefined) {
        booking.notes = req.body.notes;
      }
    }

    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate("userId", "name fullName email phone")
      .populate("programId");

    return res.status(200).json({
      success: true,
      message: "Booking updated successfully",
      data: updatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// CANCEL BOOKING
// PATCH /api/bookings/:id/cancel
// ======================================
exports.cancelBooking = async (req, res,next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (
      req.user?.role !== "admin" &&
      booking.userId?.toString() !== req.user?.id?.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this booking",
      });
    }

    if (["Completed", "Cancelled", "Rejected"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: "Booking cannot be cancelled",
      });
    }

    booking.status = "Cancelled";
    booking.cancelledAt = new Date();

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// ADMIN DELETES BOOKING
// DELETE /api/bookings/:id
// ======================================
exports.deleteBooking = async (req, res,next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    await booking.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Booking deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
