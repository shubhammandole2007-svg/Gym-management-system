const User = require("../models/user.model");
const Membership = require("../models/membership.model");
const Trainer = require("../models/trainers.model");

// ======================================
// ADMIN DASHBOARD
// ======================================
exports.getAdminDashboard = async (req, res, next) => {
  try {
    // ==================================
    // MEMBER AND TRAINER COUNTS
    // ==================================

    const [totalMembers, totalTrainers, activeMemberships] = await Promise.all([
      User.countDocuments({ role: "user" }),

      Trainer.countDocuments(),

      User.countDocuments({
        role: "user",
        membershipStatus: "Active",
      }),
    ]);

    // ==================================
    // MEMBERSHIP DISTRIBUTION
    // ==================================

    const members = await User.find({
      role: "user",
    }).populate("membershipId", "name planName");

    const membershipDistribution = {
      basic: 0,
      standard: 0,
      premium: 0,
    };

    members.forEach((member) => {
      const planName = (
        member.membershipId?.name ||
        member.membershipId?.planName ||
        ""
      ).toLowerCase();

      if (planName.includes("basic")) {
        membershipDistribution.basic++;
      } else if (planName.includes("standard")) {
        membershipDistribution.standard++;
      } else if (planName.includes("premium")) {
        membershipDistribution.premium++;
      }
    });

    // ==================================
    // RECENT MEMBERS
    // ==================================

    const recentMembers = await User.find({
      role: "user",
    })
      .select("-password")
      .populate("membershipId", "name planName")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // ==================================
    // RESPONSE
    // ==================================

    return res.status(200).json({
      success: true,
      message: "Admin dashboard fetched successfully",

      data: {
        stats: {
          totalMembers,
          totalTrainers,
          activeMemberships,
        },

        membershipDistribution,

        recentMembers,
      },
    });
  } catch (error) {
    next(error);
  }
};
