import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { FaBars, FaTimes, FaDumbbell } from "react-icons/fa";

import "./Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const location = useLocation();

  // CLOSE MOBILE MENU WHEN ROUTE CHANGES
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // PREVENT BACKGROUND SCROLL
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // NAVIGATION LINKS
  const navLinks = [
    { name: "HOME", path: "/" },
    { name: "ABOUT", path: "/about" },
    { name: "PROGRAMS", path: "/programs" },
    { name: "TRAINERS", path: "/trainers" },
    { name: "PRICING", path: "/pricing" },
    { name: "CONTACT", path: "/contact" },
  ];

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* LOGO */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <div className="logo-icon">
            <FaDumbbell />
          </div>

          <div className="logo-text">
            <h2>STRONGER</h2>
            <span>FITNESS</span>
          </div>
        </Link>

        {/* NAVIGATION */}
        <nav
          className={`navbar-links ${menuOpen ? "active" : ""}`}
          id="main-navigation"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
              onClick={closeMenu}
            >
              {link.name}
            </NavLink>
          ))}

          {/* MOBILE AUTH BUTTONS */}
          <Link to="/register" className="mobile-join-btn" onClick={closeMenu}>
            Register Now
          </Link>

          <Link to="/login" className="mobile-login-btn" onClick={closeMenu}>
            LOGIN
          </Link>
        </nav>

        {/* DESKTOP AUTH BUTTONS */}
        <div className="navbar-actions">
          <Link to="/login" className="login-btn">
            LOGIN
          </Link>

          <Link to="/register" className="join-btn">
            Register Now
          </Link>
        </div>

        {/* MOBILE MENU TOGGLE */}
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
