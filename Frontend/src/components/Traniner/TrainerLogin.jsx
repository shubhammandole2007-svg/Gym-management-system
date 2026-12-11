import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import "./TrainerLogin.css";

const TrainerLogin = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await authService.trainerLogin(username, password);

      if (response.success) {
        navigate("/trainer");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="trainer-login-page">
      <div className="trainer-login-card">
        {/* LOGO */}
        <div className="trainer-login-logo">
          <div className="trainer-logo-icon">
            <i className="fas fa-dumbbell"></i>
          </div>

          <h2>
            FIT<span>ZONE</span>
          </h2>

          <p>TRAINER PORTAL</p>
        </div>

        {/* HEADING */}
        <div className="trainer-login-heading">
          <h1>Welcome Back!</h1>
          <p>Login to access your trainer dashboard</p>
        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleLogin}>
          {/* USERNAME */}
          <div className="trainer-input-group">
            <label>Username</label>

            <div className="trainer-input-wrapper">
              <i className="fas fa-user"></i>

              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="trainer-input-group">
            <label>Password</label>

            <div className="trainer-input-wrapper">
              <i className="fas fa-lock"></i>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <i
                className={`fas ${
                  showPassword ? "fa-eye-slash" : "fa-eye"
                } password-toggle`}
                onClick={() => setShowPassword(!showPassword)}
              ></i>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="trainer-login-error">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            className="trainer-login-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "LOGIN AS TRAINER"}

            {!loading && <i className="fas fa-arrow-right"></i>}
          </button>
        </form>

        {/* FOOTER */}
        <div className="trainer-login-footer">
          <p>
            <i className="fas fa-shield-alt"></i>
            Secure Trainer Access
          </p>

          <span>© 2026 FITZONE. All Rights Reserved.</span>
        </div>
      </div>
    </div>
  );
};

export default TrainerLogin;
