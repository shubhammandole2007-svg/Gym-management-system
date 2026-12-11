const User = require("../models/user.model");

// GET ALL TRAINER MEMBERS
exports.getTrainerMembers = async (req, res,next) => {
  try {
    const trainerId = req.user?._id;

    console.log("Logged-in Trainer ID:", trainerId);

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    const { search, status } = req.query;

    // Base MongoDB query
    const query = {
      trainerId: trainerId,
      role: "user",
    };

    // Search members by name or email
    if (search) {
      query.$or = [
        {
          fullName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          email: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    // Filter members by membership status
    if (status && status !== "All") {
      query.membershipStatus = {
        $regex: `^${status}$`,
        $options: "i",
      };
    }

    // Fetch assigned members
    const members = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    console.log("Members Found:", members.length);

    // Fetch all assigned members for statistics
    const allMembers = await User.find({
      trainerId: trainerId,
      role: "user",
    })
      .select("membershipStatus")
      .lean();

    // Calculate statistics
    const totalMembers = allMembers.length;

    const activeMembers = allMembers.filter(
      (member) => member.membershipStatus?.toLowerCase() === "active",
    ).length;

    const inactiveMembers = totalMembers - activeMembers;

    return res.status(200).json({
      success: true,
      message: "Trainer members fetched successfully",

      stats: {
        totalMembers,
        activeMembers,
        inactiveMembers,
      },

      members: members.map((member) => ({
        _id: member._id,
        fullName: member.fullName || "Unknown Member",
        email: member.email || "",
        phone: member.phone || "",
        membershipPlan: member.membershipPlan || "Not Assigned",
        membershipStatus: member.membershipStatus || "Inactive",
        age: member.age ?? "",
        gender: member.gender || "",
        profileImage: member.profileImage || member.avatar || "",
        fitnessGoal: member.fitnessGoal || "Not Specified",
        program: member.program || "Not Assigned",
      })),
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE MEMBER DETAILS
exports.getTrainerMemberById = async (req, res,next) => {
  try {
    const trainerId = req.user?._id;
    const { memberId } = req.params;

    console.log("Logged-in Trainer ID:", trainerId);
    console.log("Requested Member ID:", memberId);

    if (!trainerId) {
      return res.status(401).json({
        success: false,
        message: "Trainer authentication required",
      });
    }

    // Find member assigned to logged-in trainer
    const member = await User.findOne({
      _id: memberId,
      trainerId: trainerId,
      role: "user",
    })
      .select("-password")
      .lean();

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Member details fetched successfully",

      member: {
        _id: member._id,
        fullName: member.fullName || "Unknown Member",
        email: member.email || "",
        phone: member.phone || "",
        membershipPlan: member.membershipPlan || "Not Assigned",
        membershipStatus: member.membershipStatus || "Inactive",
        age: member.age ?? "",
        gender: member.gender || "",
        profileImage: member.profileImage || member.avatar || "",
        fitnessGoal: member.fitnessGoal || "Not Specified",
        program: member.program || "Not Assigned",
      },
    });
  } catch (error) {
   next(error);
  }
};
