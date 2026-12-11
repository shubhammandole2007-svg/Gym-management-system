import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaDumbbell,
  FaEnvelope,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";

import authService from "../services/authService";
import "./PasswordReset.css";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await authService.forgotPassword(normalizedEmail);

      if (!response.success) {
        throw new Error(response.message || "Something went wrong.");
      }

      setSuccess(
        "If an account exists with this email, a 6-digit OTP has been sent.",
      );

      // Navigate to OTP reset page after sending request
      navigate("/reset-password", {
        state: { email: normalizedEmail },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to send OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="password-page">
      <div className="password-overlay"></div>

      <div className="password-card">
        {/* LOGO */}
        <Link to="/" className="password-logo">
          <FaDumbbell />

          <span>
            STRONGER
            <small>FITNESS</small>
          </span>
        </Link>

        {/* ICON */}
        <div className="password-main-icon">
          <FaEnvelope />
        </div>

        {/* HEADING */}
        <div className="password-heading">
          <span className="password-label">ACCOUNT RECOVERY</span>

          <h1>
            FORGOT <span>PASSWORD?</span>
          </h1>

          <p>
            Don't worry! It happens. Enter your registered email address and
            we'll send you a 6-digit verification OTP.
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div className="password-input-group">
            <label htmlFor="forgot-email">EMAIL ADDRESS</label>

            <div className="password-input-box">
              <FaEnvelope />

              <input
                id="forgot-email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="password-message error-message" role="alert">
              {error}
            </div>
          )}

          {/* SUCCESS */}
          {success && (
            <div className="password-message success-message" role="status">
              <FaCheckCircle />
              <span>{success}</span>
            </div>
          )}

          {/* BUTTON */}
          <button
            type="submit"
            className="password-submit-btn"
            disabled={loading}
          >
            {loading ? "SENDING OTP..." : "SEND OTP"}

            {!loading && <FaArrowRight />}
          </button>
        </form>

        {/* BACK TO LOGIN */}
        <div className="password-back-link">
          <Link to="/login">
            <FaArrowRight />
            BACK TO LOGIN
          </Link>
        </div>

        {/* FOOTER */}
        <div className="password-footer">
          BUILD YOUR BODY. BUILD YOUR CONFIDENCE.
        </div>
      </div>
    </main>
  );
};

export default ForgotPassword;
