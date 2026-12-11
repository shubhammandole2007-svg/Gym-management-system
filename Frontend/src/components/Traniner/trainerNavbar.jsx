import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  FaDumbbell,
  FaHome,
  FaUsers,
  FaCalendarAlt,
  FaClipboardList,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaUserCircle,
  FaClipboardCheck,
} from "react-icons/fa";

import authService from "../../services/authService";

import "./TrainerNavbar.css";

const TrainerNavbar = () => {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const trainer =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {};

  // TRAINER NAVIGATION ITEMS
  const menuItems = [
    {
      name: "Dashboard",
      path: "/trainer",
      icon: <FaHome />,
    },
    {
      name: "My Members",
      path: "/trainer/members",
      icon: <FaUsers />,
    },
    {
      name: "Workouts",
      path: "/trainer/workouts",
      icon: <FaDumbbell />,
    },
    {
      name: "Schedule",
      path: "/trainer/schedule",
      icon: <FaCalendarAlt />,
    },
    {
      name: "Attendance",
      path: "/trainer/attendance",
      icon: <FaClipboardCheck />,
    },
    {
      name: "Diet Management",
      path: "/trainer/diet-manage",
      icon: <FaClipboardList />,
    },
  ];

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      await authService.logout();
    } catch (error) {
      console.error("Trainer logout error:", error);
    } finally {
      localStorage.removeItem("user");
      sessionStorage.removeItem("user");
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");

      setMenuOpen(false);
      setLogoutLoading(false);

      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="trainer-navbar">
      {/* LOGO */}
      <Link
        to="/trainer/dashboard"
        className="trainer-navbar-logo"
        onClick={closeMenu}
      >
        <div className="trainer-logo-icon">
          <FaDumbbell />
        </div>

        <div className="trainer-logo-text">
          <h2>STRONGER</h2>
          <span>TRAINER PANEL</span>
        </div>
      </Link>

      {/* NAVIGATION */}
      <nav
        className={`trainer-navbar-links ${
          menuOpen ? "trainer-navbar-links-open" : ""
        }`}
      >
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `trainer-nav-link ${isActive ? "active" : ""}`
            }
            onClick={closeMenu}
          >
            <span className="trainer-nav-icon">{item.icon}</span>

            {item.name}
          </NavLink>
        ))}

        {/* MOBILE PROFILE */}
        <div className="trainer-mobile-profile">
          {trainer.profileImage ? (
            <img src={trainer.profileImage} alt="Trainer" />
          ) : (
            <FaUserCircle />
          )}

          <div>
            <h4>{trainer.fullName || trainer.name || "Trainer"}</h4>
            <span>Fitness Trainer</span>
          </div>
        </div>

        {/* MOBILE LOGOUT */}
        <button
          className="trainer-mobile-logout"
          onClick={handleLogout}
          disabled={logoutLoading}
        >
          <FaSignOutAlt />
          {logoutLoading ? "Logging out..." : "Logout"}
        </button>
      </nav>

      {/* RIGHT SIDE */}
      <div className="trainer-navbar-right">
        {/* PROFILE */}
        <div className="trainer-navbar-profile">
          <div className="trainer-profile-icon">
            {trainer.profileImage ? (
              <img src={trainer.profileImage} alt="Trainer" />
            ) : (
              <FaUser />
            )}
          </div>

          <div className="trainer-profile-details">
            <span>WELCOME BACK</span>
            <h4>{trainer.fullName || trainer.name || "Trainer"}</h4>
          </div>
        </div>

        {/* LOGOUT */}
        <button
          className="trainer-logout-btn"
          onClick={handleLogout}
          disabled={logoutLoading}
        >
          <FaSignOutAlt />
          <span>{logoutLoading ? "Logging out..." : "Logout"}</span>
        </button>

        {/* MOBILE MENU */}
        <button
          className="trainer-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </header>
  );
};

export default TrainerNavbar;
