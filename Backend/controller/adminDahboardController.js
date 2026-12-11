const User = require("../models/user.model");
const Membership = require("../models/membership.model");
const Payment = require("../models/Payment.model");
const Trainer = require("../models/trainers.model");

// ======================================
// ADMIN DASHBOARD
// ======================================
exports.getAdminDashboard = async (req, res, next) => {
  try {
    const now = new Date();

    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);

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
    // CURRENT MONTH REVENUE
    // ==================================

    const monthlyRevenueResult = await Payment.aggregate([
      {
        $match: {
          createdAt: {
            $gte: currentMonthStart,
            $lt: nextMonthStart,
          },
          status: {
            $in: ["Paid", "Completed", "Success"],
          },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const monthlyRevenue = monthlyRevenueResult[0]?.totalRevenue || 0;

    // ==================================
    // LAST 12 MONTHS REVENUE
    // ==================================

    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const revenueRecords = await Payment.aggregate([
      {
        $match: {
          createdAt: {
            $gte: twelveMonthsAgo,
            $lt: nextMonthStart,
          },
          status: {
            $in: ["Paid", "Completed", "Success"],
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlyRevenueData = [];

    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const record = revenueRecords.find(
        (item) => item._id.year === year && item._id.month === month,
      );

      monthlyRevenueData.push({
        month: monthNames[date.getMonth()],
        year,
        revenue: record?.revenue || 0,
      });
    }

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
          monthlyRevenue,
        },

        membershipDistribution,

        monthlyRevenue: monthlyRevenueData,

        recentMembers,
      },
    });
  } catch (error) {
    next(error);
  }
};
