const UserProgram = require("../models/userPrograms.model");

// ======================================
// USER ENROLLS IN A PROGRAM
// ======================================
exports.enrollProgram = async (req, res,next) => {
  try {
    const { programId } = req.body;
    const userId = req.user.id;

    if (!programId) {
      return res.status(400).json({
        success: false,
        message: "Program ID is required",
      });
    }

    // Check if program exists
    const Program = require("../models/programs.model");

    const program = await Program.findById(programId);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    // Check existing enrollment
    const existingEnrollment = await UserProgram.findOne({
      user: userId,
      program: programId,
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "You have already enrolled in this program",
      });
    }

    const enrollment = await UserProgram.create({
      user: userId,
      program: programId,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Program enrollment request submitted successfully",
      enrollment,
    });
  } catch (error) {
     next(error);
  }
};

// ======================================
// GET LOGGED-IN USER PROGRAMS
// ======================================
exports.getMyPrograms = async (req, res,next) => {
  try {
    const userId = req.user.id;

    const programs = await UserProgram.find({
      user: userId,
    })
      .populate("program")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: programs.length,
      programs,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// ADMIN GETS ALL ENROLLMENTS
// ======================================
exports.getAllEnrollments = async (req, res,next) => {
  try {
    const enrollments = await UserProgram.find()
      .populate("user", "name email")
      .populate("program")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// ADMIN APPROVES OR REJECTS ENROLLMENT
// ======================================
exports.updateEnrollmentStatus = async (req, res,next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["pending", "approved", "rejected", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment status",
      });
    }

    const enrollment = await UserProgram.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      },
    )
      .populate("user", "name email")
      .populate("program");

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Enrollment ${status} successfully`,
      enrollment,
    });
  } catch (error) {
   next(error);
  }
};

// ======================================
// USER CANCELS ENROLLMENT
// ======================================
exports.cancelEnrollment = async (req, res,next) => {
  try {
    const userId = req.user.id;

    const enrollment = await UserProgram.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    await UserProgram.findByIdAndDelete(enrollment._id);

    res.status(200).json({
      success: true,
      message: "Program enrollment cancelled successfully",
    });
  } catch (error) {
    next(error);
  }
};
