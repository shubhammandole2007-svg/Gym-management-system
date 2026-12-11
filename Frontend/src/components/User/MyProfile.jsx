import React, { useEffect, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import userService from "../../services/user/userService";
import "./MyProfile.css";

import { TbLockPassword } from "react-icons/tb";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  age: "",
  gender: "",
  fitnessGoal: "",
  fitnessLevel: "",
};

const initialPasswordData = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const initialShowPasswords = {
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
};

const MyProfile = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const [passwordData, setPasswordData] = useState(initialPasswordData);
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [showPasswords, setShowPasswords] = useState(initialShowPasswords);

  // ======================================
  // FETCH PROFILE
  // ======================================
  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await userService.getMyProfile();
      const profile = response.user;

      setUser(profile);

      setFormData({
        fullName: profile.fullName || "",
        email: profile.email || "",
        phone: profile.phone || "",
        age: profile.age ?? "",
        gender: profile.gender || "",
        fitnessGoal: profile.fitnessGoal || "",
        fitnessLevel: profile.fitnessLevel || "",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to load profile.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // ======================================
  // HANDLE PROFILE INPUT CHANGE
  // ======================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ======================================
  // UPDATE PROFILE
  // ======================================
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage({ type: "", text: "" });

      const response = await userService.updateMyProfile({
        ...formData,
        age: formData.age === "" ? undefined : Number(formData.age),
      });

      setUser(response.user);

      setFormData({
        fullName: response.user.fullName || "",
        email: response.user.email || "",
        phone: response.user.phone || "",
        age: response.user.age ?? "",
        gender: response.user.gender || "",
        fitnessGoal: response.user.fitnessGoal || "",
        fitnessLevel: response.user.fitnessLevel || "",
      });

      setEditing(false);

      setMessage({
        type: "success",
        text: response.message || "Profile updated successfully!",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // CANCEL EDITING
  // ======================================
  const handleCancelEdit = () => {
    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
      age: user.age ?? "",
      gender: user.gender || "",
      fitnessGoal: user.fitnessGoal || "",
      fitnessLevel: user.fitnessLevel || "",
    });

    setEditing(false);
    setMessage({ type: "", text: "" });
  };

  // ======================================
  // HANDLE PASSWORD INPUT
  // ======================================
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ======================================
  // TOGGLE PASSWORD VISIBILITY
  // ======================================
  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // ======================================
  // RESET PASSWORD FORM
  // ======================================
  const resetPasswordForm = () => {
    setPasswordData(initialPasswordData);
    setShowPasswords(initialShowPasswords);
  };

  // ======================================
  // OPEN / CLOSE PASSWORD SECTION
  // ======================================
  const togglePasswordSection = () => {
    if (showPasswordSection) {
      resetPasswordForm();
    }

    setShowPasswordSection((prev) => !prev);
    setMessage({ type: "", text: "" });
  };

  // ======================================
  // CHANGE PASSWORD
  // ======================================
  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setMessage({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setMessage({
        type: "error",
        text: "Password must contain at least 8 characters.",
      });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      setMessage({
        type: "error",
        text: "New password must be different from your current password.",
      });
      return;
    }

    try {
      setChangingPassword(true);
      setMessage({ type: "", text: "" });

      const response = await userService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      resetPasswordForm();
      setShowPasswordSection(false);

      setMessage({
        type: "success",
        text: response.message || "Password changed successfully!",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to change password.",
      });
    } finally {
      setChangingPassword(false);
    }
  };

  // ======================================
  // PASSWORD FIELD COMPONENT
  // ======================================
  const renderPasswordField = (label, fieldName, autoComplete) => {
    const isVisible = showPasswords[fieldName];

    return (
      <div className="profile-form-group" key={fieldName}>
        <label htmlFor={fieldName}>{label}</label>

        <div className="password-input-wrapper">
          <input
            id={fieldName}
            type={isVisible ? "text" : "password"}
            name={fieldName}
            value={passwordData[fieldName]}
            onChange={handlePasswordChange}
            autoComplete={autoComplete}
            minLength={fieldName === "currentPassword" ? undefined : 8}
            required
          />

          <button
            type="button"
            className="password-eye-btn"
            onClick={() => togglePasswordVisibility(fieldName)}
            aria-label={
              isVisible
                ? `Hide ${label.toLowerCase()}`
                : `Show ${label.toLowerCase()}`
            }
            aria-pressed={isVisible}
          >
            {isVisible ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>
      </div>
    );
  };

  // ======================================
  // LOADING
  // ======================================
  if (loading) {
    return (
      <div className="my-profile-loading">
        <div className="profile-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  // ======================================
  // PROFILE ERROR
  // ======================================
  if (!user) {
    return (
      <div className="my-profile-page">
        <div className="profile-error">
          <h2>Unable to Load Profile</h2>
          <button type="button" onClick={fetchProfile}>
            TRY AGAIN
          </button>
        </div>
      </div>
    );
  }

  // ======================================
  // USER INITIALS
  // ======================================
  const initials = (user.fullName || "User")
    .split(" ")
    .filter(Boolean)
    .map((name) => name[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="my-profile-page">
      {/* HEADER */}
      <div className="profile-page-header">
        <div>
          <span className="profile-subtitle">STRONGER FITNESS</span>

          <h1>
            MY <span>PROFILE</span>
          </h1>

          <p>Manage your personal information and fitness details.</p>
        </div>

        <div className="profile-header-icon">
          <i className="fas fa-user-circle"></i>
        </div>
      </div>

      {/* MESSAGE */}
      {message.text && (
        <div className={`profile-message ${message.type}`}>
          <span>{message.text}</span>

          <button
            type="button"
            onClick={() => setMessage({ type: "", text: "" })}
            aria-label="Close message"
          >
            ×
          </button>
        </div>
      )}

      {/* PROFILE SUMMARY */}
      <div className="profile-summary-card">
        <div className="profile-avatar">{initials}</div>

        <div className="profile-summary-info">
          <h2>{user.fullName}</h2>
          <p>{user.email}</p>

          <span className="profile-member-badge">
            <i className="fas fa-dumbbell"></i>
            {user.role || "Member"}
          </span>
        </div>

        <div className="profile-summary-action">
          {!editing && (
            <button
              type="button"
              className="profile-edit-btn"
              onClick={() => setEditing(true)}
            >
              <i className="fas fa-edit"></i>
              EDIT PROFILE
            </button>
          )}
        </div>
      </div>

      {/* PROFILE DETAILS */}
      <div className="profile-main-grid">
        {/* PERSONAL INFORMATION */}
        <div className="profile-details-card">
          <div className="profile-section-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Your personal account details</p>
            </div>

            <i className="fas fa-user"></i>
          </div>

          <form onSubmit={handleUpdateProfile}>
            <div className="profile-form-grid">
              <div className="profile-form-group">
                <label htmlFor="fullName">FULL NAME</label>
                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                />
              </div>

              <div className="profile-form-group">
                <label htmlFor="email">EMAIL ADDRESS</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                />
              </div>

              <div className="profile-form-group">
                <label htmlFor="phone">PHONE NUMBER</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>

              <div className="profile-form-group">
                <label htmlFor="age">AGE</label>
                <input
                  id="age"
                  type="number"
                  name="age"
                  min="1"
                  max="120"
                  value={formData.age}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>

              <div className="profile-form-group">
                <label htmlFor="gender">GENDER</label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  disabled={!editing}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="profile-form-group">
                <label htmlFor="fitnessGoal">FITNESS GOAL</label>
                <select
                  id="fitnessGoal"
                  name="fitnessGoal"
                  value={formData.fitnessGoal}
                  onChange={handleChange}
                  disabled={!editing}
                >
                  <option value="">Select Goal</option>
                  <option value="Weight Loss">Weight Loss</option>
                  <option value="Muscle Gain">Muscle Gain</option>
                  <option value="Strength">Strength</option>
                  <option value="Fitness">General Fitness</option>
                  <option value="Endurance">Endurance</option>
                </select>
              </div>

              <div className="profile-form-group">
                <label htmlFor="fitnessLevel">FITNESS LEVEL</label>
                <select
                  id="fitnessLevel"
                  name="fitnessLevel"
                  value={formData.fitnessLevel}
                  onChange={handleChange}
                  disabled={!editing}
                >
                  <option value="">Select Level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            {editing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancelEdit}
                  disabled={saving}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving}
                >
                  {saving ? "SAVING..." : "SAVE CHANGES"}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* ACCOUNT INFORMATION */}
        <div className="profile-side-card">
          <div className="profile-section-heading">
            <div>
              <h2>Account Information</h2>
              <p>Your membership details</p>
            </div>

            <i className="fas fa-shield-alt"></i>
          </div>

          <div className="profile-account-item">
            <span>ACCOUNT ROLE</span>
            <strong>{user.role || "Member"}</strong>
          </div>

          <div className="profile-account-item">
            <span>MEMBERSHIP STATUS</span>
            <strong className="profile-membership-status">
              {user.membershipStatus || "Not Available"}
            </strong>
          </div>

          <div className="profile-account-item">
            <span>MEMBER SINCE</span>
            <strong>
              {user.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "Not Available"}
            </strong>
          </div>

          <div className="profile-account-item">
            <span>ACCOUNT EMAIL</span>
            <strong className="profile-email-value">{user.email}</strong>
          </div>
        </div>
      </div>

      {/* PASSWORD SECTION */}
      <div className="profile-password-card">
        <div className="profile-password-info">
          <div className="profile-password-icon">
            <TbLockPassword />
          </div>

          <div>
            <h2>Security & Password</h2>
            <p>Keep your account secure by updating your password.</p>
          </div>
        </div>

        <button
          type="button"
          className="profile-password-toggle"
          onClick={togglePasswordSection}
        >
          {showPasswordSection ? "CLOSE" : "CHANGE PASSWORD"}
        </button>
      </div>

      {/* CHANGE PASSWORD FORM */}
      {showPasswordSection && (
        <div className="profile-password-form-card">
          <h2>Change Your Password</h2>

          <form onSubmit={handleChangePassword}>
            <div className="profile-form-grid">
              {renderPasswordField(
                "CURRENT PASSWORD",
                "currentPassword",
                "current-password",
              )}

              {renderPasswordField(
                "NEW PASSWORD",
                "newPassword",
                "new-password",
              )}

              {renderPasswordField(
                "CONFIRM NEW PASSWORD",
                "confirmPassword",
                "new-password",
              )}
            </div>

            <button
              type="submit"
              className="profile-save-btn"
              disabled={changingPassword}
            >
              {changingPassword ? "UPDATING..." : "UPDATE PASSWORD"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default MyProfile;
