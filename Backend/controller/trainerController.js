const Trainer = require("../models/trainers.model");
const bcrypt = require("bcryptjs");
// CREATE TRAINER
// CREATE TRAINER WITH LOGIN CREDENTIALS
exports.createTrainer = async (req, res,next) => {
  try {
    const {
      name,
      role,
      experience,
      specialty,
      image,
      description,
      instagram,
      facebook,
      username,
      password,
    } = req.body;

    // VALIDATION
    if (
      !name ||
      !role ||
      !experience ||
      !specialty ||
      !image ||
      !description ||
      !username ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please fill all required fields including username and password",
      });
    }

    // PASSWORD VALIDATION
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    // CHECK USERNAME
    const existingTrainer = await Trainer.findOne({
      username: username.trim().toLowerCase(),
    });

    if (existingTrainer) {
      return res.status(409).json({
        success: false,
        message: "Username already exists",
      });
    }

    // HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 12);

    // CREATE TRAINER
    const trainer = await Trainer.create({
      name,
      role,
      experience,
      specialty,
      image,
      description,
      instagram,
      facebook,

      username: username.trim().toLowerCase(),
      password: hashedPassword,
      loginRole: "Trainer",
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: "Trainer created successfully. Login credentials generated.",
      trainer: {
        _id: trainer._id,
        name: trainer.name,
        username: trainer.username,
        loginRole: trainer.loginRole,
        isActive: trainer.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};
// GET ALL TRAINERS
exports.getAllTrainers = async (req, res,next) => {
  try {
    const { search, specialty } = req.query;

    let filter = {};

    // SEARCH BY NAME
    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    // FILTER BY SPECIALTY
    if (specialty) {
      filter.specialty = {
        $regex: specialty,
        $options: "i",
      };
    }

    // PUBLIC USERS SEE ONLY ACTIVE TRAINERS
    if (!req.user || req.user.role !== "Admin") {
      filter.isActive = true;
    }

    const trainers = await Trainer.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: trainers.length,
      trainers,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE TRAINER
exports.getTrainerById = async (req, res,next) => {
  try {
    const trainer = await Trainer.findById(req.params.id);

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer not found",
      });
    }

    // HIDE INACTIVE TRAINERS FROM NON-ADMINS
    if (!trainer.isActive && req.user?.role !== "Admin") {
      return res.status(404).json({
        success: false,
        message: "Trainer not found",
      });
    }

    res.status(200).json({
      success: true,
      trainer,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE TRAINER
exports.updateTrainer = async (req, res,next) => {
  try {
    const allowedFields = [
      "name",
      "role",
      "experience",
      "specialty",
      "image",
      "description",
      "instagram",
      "facebook",
      "isActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const trainer = await Trainer.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Trainer updated successfully",
      trainer,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE TRAINER
exports.deleteTrainer = async (req, res,next) => {
  try {
    const trainer = await Trainer.findById(req.params.id);

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer not found",
      });
    }

    await trainer.deleteOne();

    res.status(200).json({
      success: true,
      message: "Trainer deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// ACTIVATE / DEACTIVATE TRAINER
exports.toggleTrainerStatus = async (req, res,next) => {
  try {
    const trainer = await Trainer.findById(req.params.id);

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer not found",
      });
    }

    trainer.isActive = !trainer.isActive;

    await trainer.save();

    res.status(200).json({
      success: true,
      message: trainer.isActive
        ? "Trainer activated successfully"
        : "Trainer deactivated successfully",
      trainer,
    });
  } catch (error) {
    next(error);
  }
};
