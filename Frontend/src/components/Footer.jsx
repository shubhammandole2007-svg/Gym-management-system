import React from "react";
import { Link } from "react-router-dom";

import {
  FaDumbbell,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaClock,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaArrowRight,
} from "react-icons/fa";

import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer" id="top">
      {/* FOOTER MAIN */}
      <div className="footer-main">
        {/* BRAND INFORMATION */}
        <div className="footer-column footer-about">
          <Link to="/" className="footer-logo">
            <FaDumbbell className="footer-logo-icon" />
            <div>
              <h2>STRONGER</h2>
              <span>FITNESS</span>
            </div>
          </Link>

          <p>
            Transform your body, strengthen your mind and build a healthier
            lifestyle with Stronger Fitness. Your fitness journey starts here.
          </p>

          <div className="footer-socials">
            <a href="https://www.facebook.com/" aria-label="Facebook">
              <FaFacebookF />
            </a>

            <a href="https://www.instagram.com/" aria-label="Instagram">
              <FaInstagram />
            </a>

            <a href="https://x.com/" aria-label="Twitter">
              <FaTwitter />
            </a>

            <a href="https://www.youtube.com/" aria-label="YouTube">
              <FaYoutube />
            </a>
          </div>
        </div>

        {/* QUICK LINKS */}
        <div className="footer-column">
          <h3>QUICK LINKS</h3>

          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/about">About Us</Link>
            </li>
            <li>
              <Link to="/programs">Our Programs</Link>
            </li>
            <li>
              <Link to="/trainers">Our Trainers</Link>
            </li>
            <li>
              <Link to="/pricing">Membership Plans</Link>
            </li>
            <li>
              <Link to="/contact">Contact Us</Link>
            </li>
          </ul>
        </div>

        {/* PROGRAMS */}
        <div className="footer-column">
          <h3>OUR PROGRAMS</h3>

          <ul>
            <li>
              <Link to="/programs">Strength Training</Link>
            </li>
            <li>
              <Link to="/programs">HIIT Training</Link>
            </li>
            <li>
              <Link to="/programs">Yoga & Meditation</Link>
            </li>
            <li>
              <Link to="/programs">Cardio Training</Link>
            </li>
            <li>
              <Link to="/programs">Weight Loss</Link>
            </li>
            <li>
              <Link to="/programs">Personal Training</Link>
            </li>
          </ul>
        </div>

        {/* CONTACT INFORMATION */}
        <div className="footer-column footer-contact">
          <h3>CONTACT US</h3>

          <div className="contact-item">
            <FaMapMarkerAlt />
            <p>123 Fitness Street, Your City, India</p>
          </div>

          <div className="contact-item">
            <FaPhoneAlt />
            <p>+91 98765 43210</p>
          </div>

          <div className="contact-item">
            <FaEnvelope />
            <p>info@strongerfitness.com</p>
          </div>

          <div className="contact-item">
            <FaClock />
            <p>Monday - Sunday: 24 Hours</p>
          </div>
        </div>
      </div>

      {/* FOOTER BOTTOM */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Stronger Fitness. All Rights Reserved.
        </p>

        <div className="footer-bottom-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
        </div>

        <a href="#top" className="back-to-top">
          BACK TO TOP <FaArrowRight />
        </a>
      </div>
    </footer>
  );
};

export default Footer;
