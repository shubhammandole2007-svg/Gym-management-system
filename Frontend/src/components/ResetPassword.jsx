import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  FaDumbbell,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaCheckCircle,
  FaEnvelope,
  FaShieldAlt,
} from "react-icons/fa";

import authService from "../services/authService";
import "./PasswordReset.css";

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Get email passed from ForgotPassword.jsx
  const [email, setEmail] = useState(location.state?.email || "");

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ===================================
  // RESET PASSWORD
  // ===================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await authService.resetPassword(
        normalizedEmail,
        otp,
        password,
      );

      if (!response.success) {
        throw new Error(response.message || "Password reset failed.");
      }

      setSuccess(
        response.message || "Password reset successfully. Please login.",
      );

      setOtp("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to reset password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ===================================
  // RESEND OTP
  // ===================================

  const handleResendOtp = async () => {
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await authService.forgotPassword(normalizedEmail);

      if (!response.success) {
        throw new Error(response.message || "Unable to resend OTP.");
      }

      setOtp("");

      setSuccess(
        "If an account exists with this email, a new OTP has been sent.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to resend OTP. Please try again.",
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
          <FaShieldAlt />
        </div>

        {/* HEADING */}
        <div className="password-heading">
          <span className="password-label">ACCOUNT SECURITY</span>

          <h1>
            VERIFY <span>OTP</span>
          </h1>

          <p>
            Enter the 6-digit verification code sent to your registered email
            address and create your new password.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* EMAIL */}
          <div className="password-input-group">
            <label htmlFor="reset-email">EMAIL ADDRESS</label>

            <div className="password-input-box">
              <FaEnvelope />

              <input
                id="reset-email"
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

          {/* OTP */}
          <div className="password-input-group">
            <label htmlFor="reset-otp">6-DIGIT OTP</label>

            <div className="password-input-box">
              <FaShieldAlt />

              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 6);

                  setOtp(value);
                  setError("");
                  setSuccess("");
                }}
                maxLength={6}
                autoComplete="one-time-code"
                required
              />
            </div>

            <small
              style={{
                color: "#aaa",
                display: "block",
                marginTop: "8px",
              }}
            >
              OTP expires in 5 minutes.
            </small>
          </div>

          {/* NEW PASSWORD */}
          <div className="password-input-group">
            <label htmlFor="new-password">NEW PASSWORD</label>

            <div className="password-input-box">
              <FaLock />

              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                autoComplete="new-password"
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="password-input-group">
            <label htmlFor="confirm-password">CONFIRM PASSWORD</label>

            <div className="password-input-box">
              <FaLock />

              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                autoComplete="new-password"
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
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

          {/* RESET BUTTON */}
          {!success && (
            <button
              type="submit"
              className="password-submit-btn"
              disabled={loading}
            >
              {loading ? "VERIFYING OTP..." : "RESET PASSWORD"}

              {!loading && <FaArrowRight />}
            </button>
          )}
        </form>

        {/* RESEND OTP */}
        {!success && (
          <div className="password-back-link" style={{ marginTop: "20px" }}>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading}
              style={{
                background: "none",
                border: "none",
                color: "#ff4d24",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "bold",
                fontSize: "13px",
              }}
            >
              RESEND OTP
            </button>
          </div>
        )}

        {/* LOGIN LINK */}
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

export default ResetPassword;
