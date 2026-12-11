// ==========================================
// GLOBAL CSS
// ==========================================
import "./App.css";

// ==========================================
// REACT & ROUTER IMPORTS
// ==========================================
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// ==========================================
// PUBLIC COMPONENTS
// ==========================================
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// ==========================================
// PUBLIC PAGES
// ==========================================
import Home from "./components/Home";
import About from "./components/About";
import Programs from "./components/Programs";
import Trainers from "./components/Trainers";
import Pricing from "./components/Pricing";
import Contact from "./components/Contact";
import Login from "./components/Login";
import Register from "./components/Register";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";

// ==========================================
// ADMIN DASHBOARD & COMPONENTS
// ==========================================
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminPrograms from "./components/admin/AdminPrograms";
import AdminTrainers from "./components/admin/AdminTrainers";
import AdminMembership from "./components/admin/Adminmembership";
import ManageBooking from "./components/admin/manageBooking";
import ManageUsers from "./components/admin/manageUser";
import ManageWorkouts from "./components/admin/manageWorouts";
import Attendance from "./components/admin/attedance";
import AdminDietPlans from "./components/admin/adminDietPlan";

// ==========================================
// USER DASHBOARD & COMPONENTS
// ==========================================
import UserDashboard from "./components/User/UserDashboard";
import UserPrograms from "./components/User/UserProgram";
import MyBookings from "./components/User/MyBookings";
import MyProfile from "./components/User/MyProfile";
import BMI from "./components/User/bmi";
import UserDietPlan from "./components/User/userDietPlan";

// ==========================================
// TRAINER DASHBOARD & COMPONENTS
// ==========================================
import TrainerDashboard from "./components/Traniner/TrainerDashboard";
import TrainerMembers from "./components/Traniner/TrainerMembers";
import TrainerLogin from "./components/Traniner/TrainerLogin";
import TrainerWorkouts from "./components/Traniner/TranierWorkouts";
import TrainerSchedule from "./components/Traniner/TrainerSchedule";
import TrainerDietManagement from "./components/Traniner/TrainerDietManagement";

// ==========================================
// LAYOUT COMPONENTS
// ==========================================
import AdminLayout from "../Layout/AdminLayout/";
import UserLayout from "../Layout/UserLayout";
import TrainerLayout from "../Layout/TrainerLayout";

// ==========================================
// PROTECTED ROUTES
// ==========================================
import AdminProtectedRoute from "./components/AdminProtectedRoute";

// ==========================================
// ERROR / NOT FOUND PAGE
// ==========================================
import NotFound from "./components/NotFound";
import TrainerAttendance from "./components/Traniner/TrainerAttendance";

// ==========================================
// MAIN APP COMPONENT
// ==========================================
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ==================================
            PUBLIC ROUTES
        ================================== */}

        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
              <Footer />
            </>
          }
        />

        <Route
          path="/about"
          element={
            <>
              <Navbar />
              <About />
              <Footer />
            </>
          }
        />

        <Route
          path="/programs"
          element={
            <>
              <Navbar />
              <Programs />
              <Footer />
            </>
          }
        />

        <Route
          path="/trainers"
          element={
            <>
              <Navbar />
              <Trainers />
              <Footer />
            </>
          }
        />

        <Route
          path="/pricing"
          element={
            <>
              <Navbar />
              <Pricing />
              <Footer />
            </>
          }
        />

        <Route
          path="/contact"
          element={
            <>
              <Navbar />
              <Contact />
              <Footer />
            </>
          }
        />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ==================================
            ADMIN ROUTES
        ================================== */}

        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />

            <Route path="manage-users" element={<ManageUsers />} />

            <Route path="manage-programs" element={<AdminPrograms />} />

            <Route path="manage-workouts" element={<ManageWorkouts />} />

            <Route path="trainers" element={<AdminTrainers />} />

            <Route path="attendance" element={<Attendance />} />

            <Route path="membership" element={<AdminMembership />} />

            <Route path="manage-bookings" element={<ManageBooking />} />

            <Route path="diet-plans" element={<AdminDietPlans />} />
          </Route>
        </Route>

        {/* ==================================
            TRAINER ROUTES
        ================================== */}

        <Route path="/trainer" element={<TrainerLayout />}>
          <Route index element={<TrainerDashboard />} />

          <Route path="members" element={<TrainerMembers />} />

          <Route path="login" element={<TrainerLogin />} />

          <Route path="workouts" element={<TrainerWorkouts />} />

          <Route path="schedule" element={<TrainerSchedule />} />

          <Route path="/trainer/attendance" element={<TrainerAttendance />} />

          <Route path="diet-manage" element={<TrainerDietManagement />} />
        </Route>

        {/* ==================================
            USER ROUTES
        ================================== */}

        <Route path="/user" element={<UserLayout />}>
          <Route path="dashboard" element={<UserDashboard />} />

          <Route path="user-programs" element={<UserPrograms />} />

          <Route path="diet-plan" element={<UserDietPlan />} />

          <Route path="bookings" element={<MyBookings />} />

          <Route path="bmi" element={<BMI />} />

          <Route path="profile" element={<MyProfile />} />
        </Route>

        {/* ==================================
            404 - PAGE NOT FOUND
        ================================== */}

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
