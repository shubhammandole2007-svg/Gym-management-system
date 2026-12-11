import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  FaDumbbell,
  FaHome,
  FaCalendarCheck,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaUserCircle,
  FaHeartbeat,
  FaAppleAlt,
} from "react-icons/fa";

import authService from "../../services/authService";

import "./UserNavbar.css";

const UserNavbar = () => {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const user =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {};

  // NAVIGATION ITEMS
  const menuItems = [
    {
      name: "Home",
      path: "/user/dashboard",
      icon: <FaHome />,
    },
    {
      name: "Programs",
      path: "/user/user-programs",
      icon: <FaDumbbell />,
    },
    {
      name: "My Diet Plan",
      path: "/user/diet-plan",
      icon: <FaAppleAlt />,
    },
    {
      name: "My Bookings",
      path: "/user/bookings",
      icon: <FaCalendarCheck />,
    },
    {
      name: "BMI Calculator",
      path: "/user/bmi",
      icon: <FaHeartbeat />,
    },
    {
      name: "My Profile",
      path: "/user/profile",
      icon: <FaUser />,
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
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("user");
      sessionStorage.removeItem("user");

      setMenuOpen(false);
      setLogoutLoading(false);

      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="user-navbar">
      {/* LOGO */}
      <Link
        to="/user/dashboard"
        className="user-navbar-logo"
        onClick={closeMenu}
      >
        <div className="user-logo-icon">
          <FaDumbbell />
        </div>

        <div className="user-logo-text">
          <h2>STRONGER</h2>
          <span>FITNESS</span>
        </div>
      </Link>

      {/* NAVIGATION */}
      <nav
        className={`user-navbar-links ${
          menuOpen ? "user-navbar-links-open" : ""
        }`}
      >
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `user-nav-link ${isActive ? "active" : ""}`
            }
            onClick={closeMenu}
          >
            <span className="user-nav-icon">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}

        {/* MOBILE PROFILE */}
        <div className="user-mobile-profile">
          <FaUserCircle />

          <div>
            <h4>{user.fullName || "Gym Member"}</h4>
            <span>Member</span>
          </div>
        </div>

        {/* MOBILE LOGOUT */}
        <button
          className="user-mobile-logout"
          onClick={handleLogout}
          disabled={logoutLoading}
        >
          <FaSignOutAlt />
          {logoutLoading ? "Logging out..." : "Logout"}
        </button>
      </nav>

      {/* RIGHT SIDE */}
      <div className="user-navbar-right">
        {/* PROFILE */}
        <div className="user-navbar-profile">
          <div className="user-profile-icon">
            <FaUser />
          </div>

          <div className="user-profile-details">
            <span>WELCOME BACK</span>
            <h4>{user.fullName || "Gym Member"}</h4>
          </div>
        </div>

        {/* LOGOUT */}
        <button
          className="user-logout-btn"
          onClick={handleLogout}
          disabled={logoutLoading}
        >
          <FaSignOutAlt />
          <span>{logoutLoading ? "Logging out..." : "Logout"}</span>
        </button>

        {/* MOBILE MENU */}
        <button
          className="user-menu-toggle"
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

export default UserNavbar;
