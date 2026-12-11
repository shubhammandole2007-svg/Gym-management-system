const Program = require("../models/programs.model");

// ======================================
// GET ALL PROGRAMS
// ======================================
exports.getAllPrograms = async (req, res, next) => {
  try {
    const programs = await Program.find().sort({ createdAt: -1 });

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
// GET SINGLE PROGRAM
// ======================================
exports.getProgramById = async (req, res, next) => {
  try {
    const program = await Program.findById(req.params.id);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    res.status(200).json({
      success: true,
      program,
    });
  } catch (error) {
    next(error);
  }
};
