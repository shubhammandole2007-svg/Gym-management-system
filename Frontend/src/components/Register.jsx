import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaDumbbell,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";

import authService from "../services/authService";

import "./Register.css";

const Register = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    gender: "",
    password: "",
    confirmPassword: "",
    membership: "",
  });

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // HANDLE REGISTRATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // CHECK REQUIRED FIELDS
    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.gender ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.membership
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    // CHECK PASSWORD LENGTH
    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // CHECK PASSWORD MATCH
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // CHECK TERMS
    if (!agreeTerms) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    try {
      setLoading(true);

      // CONNECT TO BACKEND API
      const userData = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        password: formData.password,

        // Map selected membership to an API-supported program
        program: "STRENGTH TRAINING",
        fitnessLevel: "Beginner",
      };

      const response = await authService.register(userData);

      setSuccess(response.message || "Registration successful!");

      // CLEAR FORM
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        gender: "",
        password: "",
        confirmPassword: "",
        membership: "",
      });

      setAgreeTerms(false);

      // REDIRECT TO LOGIN
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      {/* BACKGROUND */}
      <div className="register-background"></div>
      <div className="register-overlay"></div>

      {/* MAIN CONTAINER */}
      <div className="register-container">
        {/* LEFT SIDE */}
        <section className="register-left">
          <Link to="/" className="register-logo">
            <FaDumbbell />

            <span>
              STRONGER
              <small>FITNESS</small>
            </span>
          </Link>

          <div className="register-left-content">
            <span className="register-label">START YOUR FITNESS JOURNEY</span>

            <h1>
              BUILD YOUR
              <br />
              <span>STRENGTH.</span>
              <br />
              CHANGE YOUR LIFE.
            </h1>

            <p>
              Join Stronger Fitness and become part of a community that pushes
              limits, builds confidence and celebrates every achievement.
            </p>

            <div className="register-benefits">
              <div>
                <FaCheckCircle />
                <span>Professional Personal Trainers</span>
              </div>

              <div>
                <FaCheckCircle />
                <span>Customized Workout Programs</span>
              </div>

              <div>
                <FaCheckCircle />
                <span>Flexible Membership Plans</span>
              </div>

              <div>
                <FaCheckCircle />
                <span>Supportive Fitness Community</span>
              </div>
            </div>
          </div>

          <div className="register-left-bottom">
            <span>YOUR GOALS.</span>
            <span>YOUR JOURNEY. YOUR SUCCESS.</span>
          </div>
        </section>

        {/* RIGHT SIDE */}
        <section className="register-right">
          <div className="register-form-wrapper">
            {/* MOBILE LOGO */}
            <Link to="/" className="register-mobile-logo">
              <FaDumbbell /> STRONGER FITNESS
            </Link>

            {/* HEADING */}
            <div className="register-heading">
              <span className="register-label">BECOME A MEMBER</span>

              <h2>
                CREATE YOUR
                <br />
                <span>ACCOUNT.</span>
              </h2>

              <p>Fill in your details and start your fitness journey.</p>
            </div>

            {/* REGISTRATION FORM */}
            <form onSubmit={handleSubmit}>
              {/* FULL NAME */}
              <div className="register-input-group">
                <label htmlFor="register-name">FULL NAME</label>

                <div className="register-input-box">
                  <FaUser />

                  <input
                    id="register-name"
                    type="text"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              {/* EMAIL AND PHONE */}
              <div className="register-input-row">
                <div className="register-input-group">
                  <label htmlFor="register-email">EMAIL ADDRESS</label>

                  <div className="register-input-box">
                    <FaEnvelope />

                    <input
                      id="register-email"
                      type="email"
                      name="email"
                      placeholder="Your email"
                      value={formData.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="register-input-group">
                  <label htmlFor="register-phone">PHONE NUMBER</label>

                  <div className="register-input-box">
                    <FaPhone />

                    <input
                      id="register-phone"
                      type="tel"
                      name="phone"
                      placeholder="Your phone"
                      value={formData.phone}
                      onChange={handleChange}
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* GENDER */}
              <div className="register-input-group">
                <label htmlFor="register-gender">GENDER</label>

                <select
                  id="register-gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select your gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* MEMBERSHIP */}
              <div className="register-input-group">
                <label htmlFor="register-membership">
                  SELECT MEMBERSHIP PLAN
                </label>

                <select
                  id="register-membership"
                  name="membership"
                  value={formData.membership}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a membership plan</option>

                  <option value="Basic">Basic Membership</option>

                  <option value="Standard">Standard Membership</option>

                  <option value="Premium">Premium Membership</option>
                </select>
              </div>

              {/* PASSWORD */}
              <div className="register-input-group">
                <label htmlFor="register-password">PASSWORD</label>

                <div className="register-input-box">
                  <FaLock />

                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                <small className="register-hint">
                  Password must contain at least 8 characters.
                </small>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="register-input-group">
                <label htmlFor="register-confirm-password">
                  CONFIRM PASSWORD
                </label>

                <div className="register-input-box">
                  <FaLock />

                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* TERMS */}
              <div className="register-terms">
                <label>
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                  />

                  <span>
                    I agree to the <Link to="/terms">Terms & Conditions</Link>{" "}
                    and <Link to="/privacy">Privacy Policy</Link>.
                  </span>
                </label>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div className="register-error" role="alert">
                  {error}
                </div>
              )}

              {/* SUCCESS MESSAGE */}
              {success && (
                <div className="register-success" role="status">
                  <FaCheckCircle />
                  <span>{success}</span>
                </div>
              )}

              {/* REGISTER BUTTON */}
              <button
                type="submit"
                className="register-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  "CREATING ACCOUNT..."
                ) : (
                  <>
                    CREATE ACCOUNT <FaArrowRight />
                  </>
                )}
              </button>
            </form>

            {/* LOGIN LINK */}
            <div className="register-login-link">
              <p>
                Already have an account?
                <Link to="/login"> LOGIN HERE</Link>
              </p>
            </div>

            {/* HOME LINK */}
            <Link to="/" className="register-home-link">
              <FaArrowRight /> BACK TO HOME
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Register;
