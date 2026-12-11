const Program = require("../models/programs.model");

// CREATE PROGRAM
exports.createProgram = async (req, res,next) => {
  try {
    const {
      title,
      category,
      level,
      duration,
      description,
      image,
      price,
      trainer,
      capacity,
    } = req.body;

    // VALIDATION
    if (!title || !category || !level || !duration || !description) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // CREATE PROGRAM
    const program = await Program.create({
      title,
      category,
      level,
      duration,
      description,
      image,
      price,
      trainer: trainer || null,
      capacity,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Program created successfully",
      program,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL PROGRAMS
exports.getAllPrograms = async (req, res,next) => {
  try {
    const { category, level, search } = req.query;

    let filter = {};

    // CATEGORY FILTER
    if (category) {
      filter.category = category;
    }

    // LEVEL FILTER
    if (level) {
      filter.level = level;
    }

    // SEARCH FILTER
    if (search) {
      filter.title = {
        $regex: search,
        $options: "i",
      };
    }

    // PUBLIC USERS ONLY SEE ACTIVE PROGRAMS
    if (!req.user || req.user.role !== "Admin") {
      filter.isActive = true;
    }

    const programs = await Program.find(filter)
      .populate("trainer", "fullName email")
      .populate("createdBy", "fullName email")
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

// GET SINGLE PROGRAM
exports.getProgramById = async (req, res,next) => {
  try {
    const program = await Program.findById(req.params.id)
      .populate("trainer", "fullName email")
      .populate("createdBy", "fullName email");

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    if (!program.isActive && req.user?.role !== "Admin") {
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

// UPDATE PROGRAM
exports.updateProgram = async (req, res,next) => {
  try {
    const allowedFields = [
      "title",
      "category",
      "level",
      "duration",
      "description",
      "image",
      "price",
      "trainer",
      "capacity",
      "isActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const program = await Program.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Program updated successfully",
      program,
    });
  } catch (error) {
    console.error("Update Program Error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Failed to update program",
    });
  }
};

// DELETE PROGRAM
exports.deleteProgram = async (req, res,next) => {
  try {
    const program = await Program.findById(req.params.id);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    await program.deleteOne();

    res.status(200).json({
      success: true,
      message: "Program deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// ACTIVATE / DEACTIVATE PROGRAM
exports.toggleProgramStatus = async (req, res,next) => {
  try {
    const program = await Program.findById(req.params.id);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    program.isActive = !program.isActive;

    await program.save();

    res.status(200).json({
      success: true,
      message: program.isActive
        ? "Program activated successfully"
        : "Program deactivated successfully",
      program,
    });
  } catch (error) {
    next(error);
  }
};
