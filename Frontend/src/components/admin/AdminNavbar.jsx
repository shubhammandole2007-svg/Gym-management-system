import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  FaDumbbell,
  FaUsers,
  FaCalendarCheck,
  FaClipboardList,
  FaCreditCard,
  FaChartBar,
  FaUserShield,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaTachometerAlt,
  FaIdCard,
} from "react-icons/fa";

import "./AdminNavbar.css";

const AdminNavbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const admin =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {};

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: <FaTachometerAlt />,
    },
    {
      name: "Users",
      path: "/admin/manage-users",
      icon: <FaUsers />,
    },
    {
      name: "Programs",
      path: "/admin/manage-programs",
      icon: <FaClipboardList />,
    },
    {
      name: "Bookings",
      path: "/admin/manage-bookings",
      icon: <FaCalendarCheck />,
    },
    {
      name: "Memberships",
      path: "/admin/membership",
      icon: <FaIdCard />,
    },
    {
      name: "Trainers",
      path: "/admin/trainers",
      icon: <FaIdCard />,
    },
    {
      name: "Workouts",
      path: "/admin/manage-workouts",
      icon: <FaIdCard />,
    },
    {
      name: "Diet Plans",
      path: "/admin/diet-plans",
      icon: <FaClipboardList />,
    },
  ];

  const handleLogout = async () => {
    try {
      localStorage.removeItem("user");
      sessionStorage.removeItem("user");

      setMenuOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="admin-header">
      {/* LOGO */}
      <NavLink to="/admin/dashboard" className="admin-header-logo">
        <div className="admin-logo-icon">
          <FaDumbbell />
        </div>

        <div className="admin-logo-text">
          <h2>STRONGER</h2>
          <span>FITNESS ADMIN</span>
        </div>
      </NavLink>

      {/* MOBILE TOGGLE */}
      <button
        className="admin-menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* NAVIGATION */}
      <nav
        className={`admin-header-navigation ${
          menuOpen ? "admin-header-navigation-open" : ""
        }`}
      >
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin/dashboard"}
            className={({ isActive }) =>
              `admin-header-link ${isActive ? "active" : ""}`
            }
            onClick={closeMenu}
          >
            <span>{item.icon}</span>
            {item.name}
          </NavLink>
        ))}

        {/* MOBILE ADMIN PROFILE */}
        <div className="admin-mobile-profile">
          <FaUserShield />
          <div>
            <h4>{admin.fullName || "Gym Admin"}</h4>
            <span>Administrator</span>
          </div>
        </div>

        {/* MOBILE LOGOUT */}
        <button className="admin-mobile-logout" onClick={handleLogout}>
          <FaSignOutAlt />
          Logout
        </button>
      </nav>

      {/* RIGHT SIDE */}
      <div className="admin-header-right">
        <div className="admin-header-profile">
          <div className="admin-header-avatar">
            <FaUserShield />
          </div>

          <div className="admin-header-profile-info">
            <span>WELCOME BACK</span>
            <h4>{admin.fullName || "Gym Admin"}</h4>
          </div>
        </div>

        <button className="admin-header-logout" onClick={handleLogout}>
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </header>
  );
};

export default AdminNavbar;
