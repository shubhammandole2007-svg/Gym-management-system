const Membership = require("../models/membership.model");

// CREATE MEMBERSHIP
exports.createMembership = async (req, res,next) => {
  try {
    const {
      name,
      description,
      price,
      duration,
      durationType,
      features,
      status,
      popular,
    } = req.body;

    if (!name || !description || price === undefined || !duration) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check duplicate membership
    const existingMembership = await Membership.findOne({ name });

    if (existingMembership) {
      return res.status(400).json({
        success: false,
        message: "Membership plan already exists",
      });
    }

    const membership = await Membership.create({
      name,
      description,
      price,
      duration,
      durationType,
      features,
      status,
      popular,
    });

    res.status(201).json({
      success: true,
      message: "Membership created successfully",
      membership,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL MEMBERSHIPS
exports.getAllMemberships = async (req, res,next) => {
  try {
    const memberships = await Membership.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: memberships.length,
      memberships,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE MEMBERSHIP
exports.getMembershipById = async (req, res,next) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid membership ID",
      });
    }

    const membership = await Membership.findById(id);

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found",
      });
    }

    res.status(200).json({
      success: true,
      membership,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE MEMBERSHIP
exports.updateMembership = async (req, res,next) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid membership ID",
      });
    }

    const membership = await Membership.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Membership updated successfully",
      membership,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE MEMBERSHIP
exports.deleteMembership = async (req, res,next) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid membership ID",
      });
    }

    const membership = await Membership.findByIdAndDelete(id);

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Membership deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
