const User = require("../models/user.model");
const Program = require("../models/programs.model");
const Trainer = require("../models/trainers.model");
const Membership = require("../models/membership.model");

// ======================================
// GET HOMEPAGE DATA
// ======================================
exports.getHomeData = async (req, res,next) => {
  try {
    // Fetch active fitness programs
    const programs = await Program.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    // Fetch trainers
    const trainers = await Trainer.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    // Fetch homepage statistics
    const [totalMembers, totalTrainers, totalPrograms] = await Promise.all([
      User.countDocuments({ role: /^user$/i }),
      Trainer.countDocuments(),
      Program.countDocuments(),
    ]);

    const membership = await Membership.find();

    // Homepage statistics
    const stats = {
      totalMembers,
      totalTrainers,
      totalPrograms,
      membership,
      gymAccess: "24/7",
    };

    res.status(200).json({
      success: true,
      message: "Homepage data fetched successfully",

      stats,
      programs,
      membership,
      trainers,
    });
  } catch (error) {
    next(error);
  }
};
