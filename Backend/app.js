// ==========================================
// CORE MODULES
// ==========================================
const path = require("path");

// ==========================================
// ENVIRONMENT CONFIGURATION
// ==========================================
require("dotenv").config();

// ==========================================
// EXTERNAL PACKAGE IMPORTS
// ==========================================
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");

// ==========================================
// UTILITY IMPORTS
// ==========================================
const routedir = require("./utils/pathUtils");

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================
const authRoutes = require("./Routes/authRouter");

// ==========================================
// PUBLIC ROUTES
// ==========================================
const homeRoutes = require("./Routes/homeRouter");
const contactRoutes = require("./Routes/contactRouter");

// ==========================================
// PROGRAM & TRAINER ROUTES
// ==========================================
const programRoutes = require("./Routes/programRouter");
const trainerRoutes = require("./Routes/trainerRouter");

// ==========================================
// MEMBERSHIP & BOOKING ROUTES
// ==========================================
const membershipRoutes = require("./Routes/membershipRouter");
const bookingRoutes = require("./Routes/bookingRouter");
const membershipAssignmentRoutes = require("./Routes/membershipAssigmnetRouter");
const paymentRoutes = require("./Routes/PaymentRouter");

// ==========================================
// USER ROUTES
// ==========================================
const userRouter = require("./Routes/userRouter");
const userProgramRoutes = require("./Routes/userProgramRouter");
const userDashboardRoutes = require("./Routes/userDashboardRouter");
const userDietRoutes = require("./Routes/userDietRoutes");
const bmiRoutes = require("./Routes/bmiRouter");

// ==========================================
// ADMIN ROUTES
// ==========================================
const adminDashboardRoutes = require("./Routes/adminDashvoardRouter");
const adminDietRoutes = require("./Routes/adminDietplanRouter");

// ==========================================
// WORKOUT & ATTENDANCE ROUTES
// ==========================================
const workoutRoutes = require("./Routes/workoutRouter");
const attendanceRoutes = require("./Routes/AttendanceRouter");

// ==========================================
// TRAINER MANAGEMENT ROUTES
// ==========================================
const trainerDahboardRouter = require("./Routes/trainerDahboardRouter");
const trainerMemberRoutes = require("./Routes/traiinerMemberRouter");
const trainerWorkoutRouter = require("./Routes/trainerWorkoutRouter");
const trainerScheduleRoutes = require("./Routes/trainerScheduleRouter");
const trainerDietRoutes = require("./Routes/trainerDietRoutes");
const trainerAttendanceRoutes = require("./Routes/trainerAttendanceRouter");

// ==========================================
// MIDDLEWARE IMPORTS
// ==========================================
const errorMiddleware = require("./middleware/errorMiddleware");
// ==========================================
// EXPRESS APP INITIALIZATION
// ==========================================
const app = express();

// ==========================================
// CORS CONFIGURATION
// ==========================================
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ==========================================
// BODY PARSER MIDDLEWARE
// ==========================================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ==========================================
// COOKIE PARSER MIDDLEWARE
// ==========================================
app.use(cookieParser());

// ==========================================
// STATIC FILE CONFIGURATION
// ==========================================
app.use(express.static(path.join(routedir, "public")));

// ==========================================
// AUTHENTICATION API ROUTES
// ==========================================
app.use("/api/auth", authRoutes);

// ==========================================
// PUBLIC API ROUTES
// ==========================================
app.use("/api/home", homeRoutes);
app.use("/api/contact", contactRoutes);

// ==========================================
// PROGRAM & TRAINER API ROUTES
// ==========================================
app.use("/api/programs", programRoutes);
app.use("/api/trainers", trainerRoutes);

// ==========================================
// MEMBERSHIP, BOOKING & PAYMENT API ROUTES
// ==========================================
app.use("/api/memberships", membershipRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/membership-assignment", membershipAssignmentRoutes);
app.use("/api/payments", paymentRoutes);

// ==========================================
// USER API ROUTES
// ==========================================
app.use("/api/users", userRouter);
app.use("/api/user-dashboard", userDashboardRoutes);
app.use("/api/user-programs", userProgramRoutes);
app.use("/api/user", userDietRoutes);
app.use("/api/bmi", bmiRoutes);

// ==========================================
// ADMIN API ROUTES
// ==========================================
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin", adminDietRoutes);

// ==========================================
// WORKOUT & ATTENDANCE API ROUTES
// ==========================================
app.use("/api/workouts", workoutRoutes);
app.use("/api/attendance", attendanceRoutes);

// ==========================================
// TRAINER API ROUTES
// ==========================================
app.use("/api/trainer", trainerDahboardRouter);
app.use("/api/trainer/members", trainerMemberRoutes);
app.use("/api/trainer/schedules", trainerScheduleRoutes);
app.use("/api/trainer/workouts", trainerWorkoutRouter);
app.use("/api/trainer/diet", trainerDietRoutes);
app.use("/api/trainer/attendance", trainerAttendanceRoutes);

// ==========================================
// GLOBAL ERROR HANDLING
// ==========================================
app.use(errorMiddleware.errorMiddleware);

// ==========================================
// DATABASE CONNECTION & SERVER START
// ==========================================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB atlas connected successfully");

    app.listen(process.env.PORT || 3000, () => {
      console.log(`Server running on port ${process.env.PORT || 3000}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });
