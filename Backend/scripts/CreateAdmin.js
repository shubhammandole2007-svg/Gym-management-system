const mongoose = require("mongoose");
const User = require("../models/user.model");
require("dotenv").config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "admin@gmail.com";

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log("Admin already exists!");

      await mongoose.disconnect();
      return;
    }

    const admin = await User.create({
      fullName: "Gym Admin",
      email: "mandoleshubham2001@gmail.com",
      phone: "9313277904",
      password: "Admin@123",

      program: "STRENGTH TRAINING",

      age: 25,
      gender: "Male",
      fitnessGoal: "General Fitness",
      fitnessLevel: "Advanced",

      membershipStatus: "Active",
      role: "admin",
    });

    console.log("Admin created successfully!");
    console.log("Name:", admin.fullName);
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);

    await mongoose.disconnect();
  } catch (error) {
    console.error("Admin creation error:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
};

createAdmin();
