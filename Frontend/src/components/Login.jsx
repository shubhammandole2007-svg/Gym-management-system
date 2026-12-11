import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaDumbbell,
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaArrowRight,
  FaGoogle,
  FaFacebookF,
} from "react-icons/fa";

import authService from "../services/authService";

import "./Login.css";

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // ROLE BASED REDIRECT
  const getDashboardPath = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "/admin/dashboard";

      case "user":
      case "member":
        return "/user/dashboard";

      default:
        return null;
    }
  };

  // HANDLE LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      // LOGIN API
      const response = await authService.login(
        formData.email.trim().toLowerCase(),
        formData.password,
      );

      // CHECK RESPONSE
      if (!response?.success || !response?.user) {
        throw new Error(response?.message || "Invalid login response.");
      }

      // GET LOGGED-IN USER
      const loggedInUser = response.user;

      // CHECK ROLE
      const dashboardPath = getDashboardPath(loggedInUser.role);

      if (!dashboardPath) {
        throw new Error("Invalid user role. Please contact administrator.");
      }

      // CLEAR PREVIOUS USER DATA
      localStorage.removeItem("user");
      sessionStorage.removeItem("user");

      // SAVE USER DATA
      const storage = rememberMe ? localStorage : sessionStorage;

      storage.setItem("user", JSON.stringify(loggedInUser));

      // REDIRECT BASED ON ROLE
      navigate(dashboardPath, { replace: true });
    } catch (err) {
      setError(
        err.message ||
          err.response?.data?.message ||
          "Invalid email or password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      {/* BACKGROUND */}
      <div className="login-background"></div>
      <div className="login-overlay"></div>

      <div className="login-container">
        {/* LEFT SIDE */}
        <div className="login-left">
          <Link to="/" className="login-logo">
            <FaDumbbell />

            <span>
              STRONGER
              <small>FITNESS</small>
            </span>
          </Link>

          <div className="login-left-content">
            <span className="login-label">WELCOME TO STRONGER FITNESS</span>

            <h1>
              TRAIN HARD.
              <br />
              <span>STAY STRONG.</span>
              <br />
              NEVER GIVE UP.
            </h1>

            <p>
              Your fitness journey starts here. Log in and continue building a
              stronger, healthier version of yourself.
            </p>

            <Link to="/programs" className="login-explore-btn">
              EXPLORE PROGRAMS <FaArrowRight />
            </Link>
          </div>

          <div className="login-left-bottom">
            <span>BUILD YOUR BODY.</span>
            <span>BUILD YOUR CONFIDENCE.</span>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="login-right">
          <div className="login-form-wrapper">
            <div className="login-form-heading">
              <span className="login-label">MEMBER / ADMIN ACCESS</span>

              <h2>
                WELCOME <span>BACK!</span>
              </h2>

              <p>Enter your details to access your account.</p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* EMAIL */}
              <div className="login-input-group">
                <label htmlFor="login-email">EMAIL ADDRESS</label>

                <div className="login-input-box">
                  <FaEnvelope />

                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="login-input-group">
                <div className="login-password-label">
                  <label htmlFor="login-password">PASSWORD</label>

                  <Link to="/forgot-password">Forgot Password?</Link>
                </div>

                <div className="login-input-box">
                  <FaLock />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* REMEMBER ME */}
              <div className="login-options">
                <label className="remember-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />

                  <span>Remember me</span>
                </label>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div className="login-error" role="alert">
                  {error}
                </div>
              )}

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? "PLEASE WAIT..." : "LOGIN TO ACCOUNT"}

                {!loading && <FaArrowRight />}
              </button>
            </form>
            {/* REGISTER LINK */}
            {/* REGISTER LINK */}
            <div className="login-register">
              <p>
                Don't have an account?
                <Link to="/register"> CREATE ACCOUNT</Link>
              </p>
            </div>

            {/* TRAINER LOGIN LINK */}
            <div className="trainer-login-link">
              <span>Are you a gym trainer?</span>

              <Link to="/trainer/login">
                TRAINER LOGIN <FaArrowRight />
              </Link>
            </div>
            {/* HOME LINK */}
            <Link to="/" className="login-home-link">
              <FaArrowRight /> BACK TO HOME
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Login;
