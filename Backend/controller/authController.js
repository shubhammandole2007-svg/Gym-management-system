const User = require("../models/user.model");
const Trainer = require("../models/trainers.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// REGISTER USER
exports.register = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      age,
      gender,
      fitnessGoal,
      program,
      fitnessLevel,
    } = req.body;

    if (!fullName || !email || !phone || !password || !program) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const user = await User.create({
      fullName,
      email,
      phone,
      password,
      age,
      gender,
      fitnessGoal,
      program,
      fitnessLevel,
    });

    const token = generateToken(user._id, user.role);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        program: user.program,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN USER / ADMIN
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id, user.role);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        program: user.program,
        role: user.role,
        membershipStatus: user.membershipStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ===================================
// TRAINER LOGIN
// ===================================
exports.trainerLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // VALIDATION
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    // FIND TRAINER
    const trainer = await Trainer.findOne({
      username: username.trim().toLowerCase(),
    }).select("+password");

    if (!trainer) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    // CHECK ACCOUNT STATUS
    if (!trainer.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your trainer account is deactivated",
      });
    }

    // CHECK PASSWORD
    const isMatch = await bcrypt.compare(password, trainer.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    // GENERATE TRAINER JWT
    const token = generateToken(trainer._id, "Trainer");

    // SET COOKIE
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // RESPONSE
    return res.status(200).json({
      success: true,
      message: "Trainer login successful",
      trainer: {
        id: trainer._id,
        name: trainer.name,
        username: trainer.username,
        role: "Trainer",
        specialty: trainer.specialty,
        isActive: trainer.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

// LOGOUT USER / ADMIN / TRAINER
exports.logout = async (req, res, next) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};

// GET LOGGED-IN USER PROFILE
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/* ===================================
   FORGOT PASSWORD - SEND OTP
=================================== */

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const successMessage =
      "If an account exists with this email, an OTP has been sent.";

    const user = await User.findOne({
      email: normalizedEmail,
    }).select(
      "+resetPasswordOtp +resetPasswordOtpExpires +resetPasswordOtpAttempts",
    );

    // Do not reveal whether the email is registered
    if (!user) {
      return res.status(200).json({
        success: true,
        message: successMessage,
      });
    }

    // Generate a random 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP before storing it
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    user.resetPasswordOtp = hashedOtp;
    user.resetPasswordOtpExpires = new Date(Date.now() + 5 * 60 * 1000);
    user.resetPasswordOtpAttempts = 0;

    await user.save();

    // Gmail transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    try {
      await transporter.sendMail({
        from: `"STRONGER FITNESS" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: "STRONGER FITNESS - Password Reset OTP",

        html: `
          <div style="
            font-family: Arial, sans-serif;
            padding: 25px;
            max-width: 500px;
            margin: auto;
            border: 1px solid #eeeeee;
            border-radius: 10px;
          ">

            <h2 style="color: #ff4d24;">
              STRONGER FITNESS
            </h2>

            <h3>Password Reset Verification</h3>

            <p>Hello ${user.fullName || "Member"},</p>

            <p>
              We received a request to reset your password.
              Use the OTP below to continue.
            </p>

            <h1 style="
              color: #ff4d24;
              letter-spacing: 8px;
              background: #f5f5f5;
              padding: 15px;
              text-align: center;
              border-radius: 8px;
            ">
              ${otp}
            </h1>

            <p>
              This OTP expires in <b>5 minutes</b>.
            </p>

            <p>
              You have a maximum of 5 attempts to enter the correct OTP.
            </p>

            <p>
              Never share this OTP with anyone.
            </p>

            <p>
              If you did not request a password reset,
              please ignore this email.
            </p>

            <p>
              Thank you,<br/>
              <b>STRONGER FITNESS TEAM</b>
            </p>

          </div>
        `,
      });
    } catch (emailError) {
      // Clear OTP if email delivery fails
      user.resetPasswordOtp = null;
      user.resetPasswordOtpExpires = null;
      user.resetPasswordOtpAttempts = 0;

      await user.save();

      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: successMessage,
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    next(error);
  }
};

/* ===================================
   RESET PASSWORD - VERIFY OTP
=================================== */

exports.resetPassword = async (req, res, next) => {
  try {
    const { email, otp, password } = req.body;

    // Validate required fields
    if (!email || !otp || !password) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP and new password are required.",
      });
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid request data.",
      });
    }

    // Validate OTP format
    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit OTP.",
      });
    }

    // Validate new password
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      "+resetPasswordOtp +resetPasswordOtpExpires +resetPasswordOtpAttempts",
    );

    if (!user || !user.resetPasswordOtp) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP. Please request a new OTP.",
      });
    }

    // Check OTP expiration
    if (
      !user.resetPasswordOtpExpires ||
      user.resetPasswordOtpExpires <= new Date()
    ) {
      user.resetPasswordOtp = null;
      user.resetPasswordOtpExpires = null;
      user.resetPasswordOtpAttempts = 0;

      await user.save();

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    // Check maximum attempts
    if (user.resetPasswordOtpAttempts >= 5) {
      user.resetPasswordOtp = null;
      user.resetPasswordOtpExpires = null;
      user.resetPasswordOtpAttempts = 0;

      await user.save();

      return res.status(400).json({
        success: false,
        message: "Too many incorrect attempts. Please request a new OTP.",
      });
    }

    // Hash the entered OTP
    const hashedOtp = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    // Compare hashes safely
    const storedOtp = user.resetPasswordOtp;

    const isOtpValid =
      /^[a-f0-9]{64}$/i.test(storedOtp) &&
      crypto.timingSafeEqual(
        Buffer.from(hashedOtp, "hex"),
        Buffer.from(storedOtp, "hex"),
      );

    if (!isOtpValid) {
      user.resetPasswordOtpAttempts += 1;

      const attemptsRemaining = 5 - user.resetPasswordOtpAttempts;

      if (attemptsRemaining <= 0) {
        user.resetPasswordOtp = null;
        user.resetPasswordOtpExpires = null;
        user.resetPasswordOtpAttempts = 0;

        await user.save();

        return res.status(400).json({
          success: false,
          message: "Too many incorrect attempts. Please request a new OTP.",
        });
      }

      await user.save();

      return res.status(400).json({
        success: false,
        message: `Incorrect OTP. ${attemptsRemaining} attempts remaining.`,
      });
    }

    // Update password
    // Your user model automatically hashes it before saving
    user.password = password;

    // Clear OTP so it cannot be reused
    user.resetPasswordOtp = null;
    user.resetPasswordOtpExpires = null;
    user.resetPasswordOtpAttempts = 0;

    await user.save();

    // Clear existing login cookie
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message:
        "Password reset successfully. Please login with your new password.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    next(error);
  }
};
