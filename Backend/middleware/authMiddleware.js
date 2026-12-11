const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const Trainer = require("../models/trainers.model");

const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id || !decoded.role) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload.",
      });
    }

    let account;

    // Find account according to role
    if (decoded.role.toLowerCase() === "trainer") {
      account = await Trainer.findById(decoded.id);
    } else {
      account = await User.findById(decoded.id);
    }

    if (!account) {
      return res.status(401).json({
        success: false,
        message: "Account not found. Please login again.",
      });
    }

    req.user = account;
    req.user.role = decoded.role;

    next();
  } catch (error) {
    console.error("Authentication Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

// ADMIN AUTHORIZATION
const admin = (req, res, next) => {
  if (req.user?.role?.toLowerCase() === "admin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Admin only.",
  });
};

// ROLE AUTHORIZATION
const authorize = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user?.role?.toLowerCase();

    const allowedRoles = roles.map((role) => role.toLowerCase());

    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this route.",
      });
    }

    next();
  };
};

module.exports = {
  protect,
  admin,
  authorize,
};
