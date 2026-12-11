import React, { useState, useEffect } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaTimes,
  FaDumbbell,
  FaCheckCircle,
  FaUserTie,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

import trainerService from "../../services/trainer/trainerService";
import "./AdminTrainers.css";

const initialFormData = {
  name: "",
  role: "",
  experience: "",
  specialty: "",
  image: "",
  description: "",
  instagram: "",
  facebook: "",
  username: "",
  password: "",
};
const AdminTrainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH ALL TRAINERS
  const fetchTrainers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await trainerService.getAllTrainers();

      setTrainers(data.trainers || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch trainers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  // SEARCH TRAINERS
  const filteredTrainers = trainers.filter((trainer) => {
    const searchValue = search.toLowerCase();

    return (
      trainer.name?.toLowerCase().includes(searchValue) ||
      trainer.specialty?.toLowerCase().includes(searchValue) ||
      trainer.role?.toLowerCase().includes(searchValue)
    );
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

  // OPEN ADD MODAL
  const handleAddTrainer = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowPassword(false);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const handleEditTrainer = (trainer) => {
    setFormData({
      name: trainer.name || "",
      role: trainer.role || "",
      experience: trainer.experience || "",
      specialty: trainer.specialty || "",
      image: trainer.image || "",
      description: trainer.description || "",
      instagram: trainer.instagram || "",
      facebook: trainer.facebook || "",
      username: trainer.username || "",
      password: "",
    });

    setEditingId(trainer._id);
    setShowPassword(false);
    setError("");
    setSuccess("");
    setShowModal(true);
  };
  // CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData(initialFormData);
    setError("");
  };

  // CREATE / UPDATE TRAINER
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSaving(true);

      if (editingId) {
        const { username, password, ...updateData } = formData;

        const data = await trainerService.updateTrainer(editingId, updateData);

        setSuccess(data.message || "Trainer updated successfully.");
      } else {
        const data = await trainerService.createTrainer(formData);

        setSuccess(data.message || "Trainer created successfully.");
      }

      closeModal();
      await fetchTrainers();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE TRAINER
  const handleDeleteTrainer = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this trainer?",
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      const data = await trainerService.deleteTrainer(id);

      setSuccess(data.message || "Trainer deleted successfully.");

      setTrainers((prev) => prev.filter((trainer) => trainer._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete trainer.");
    }
  };

  // TOGGLE TRAINER STATUS
  const handleToggleStatus = async (id) => {
    try {
      setError("");
      setSuccess("");

      const data = await trainerService.toggleTrainerStatus(id);

      setTrainers((prev) =>
        prev.map((trainer) => (trainer._id === id ? data.trainer : trainer)),
      );

      setSuccess(data.message || "Trainer status updated.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update trainer status.",
      );
    }
  };

  return (
    <div className="admin-trainers">
      {/* PAGE HEADER */}
      <div className="admin-trainers-header">
        <div>
          <span className="admin-trainers-label">GYM MANAGEMENT</span>

          <h1>TRAINER MANAGEMENT</h1>

          <p>Manage your fitness trainers, specialties and profiles.</p>
        </div>

        <button className="trainer-add-btn" onClick={handleAddTrainer}>
          <FaPlus /> ADD NEW TRAINER
        </button>
      </div>

      {/* ALERT MESSAGES */}
      {error && <div className="trainer-alert error">{error}</div>}

      {success && (
        <div className="trainer-alert success">
          <FaCheckCircle /> {success}
        </div>
      )}

      {/* STATISTICS */}
      <div className="trainer-stats">
        <div className="trainer-stat-card">
          <div className="trainer-stat-icon">
            <FaUserTie />
          </div>

          <div>
            <h3>{trainers.length}</h3>
            <p>TOTAL TRAINERS</p>
          </div>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon active-icon">
            <FaCheckCircle />
          </div>

          <div>
            <h3>{trainers.filter((t) => t.isActive).length}</h3>
            <p>ACTIVE TRAINERS</p>
          </div>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon inactive-icon">
            <FaDumbbell />
          </div>

          <div>
            <h3>{trainers.filter((t) => !t.isActive).length}</h3>
            <p>INACTIVE TRAINERS</p>
          </div>
        </div>
      </div>

      {/* TRAINER LIST */}
      <div className="trainer-list-container">
        <div className="trainer-list-header">
          <div>
            <h2>ALL TRAINERS</h2>
            <p>Manage your gym's fitness professionals.</p>
          </div>

          <div className="trainer-search">
            <FaSearch />

            <input
              type="text"
              placeholder="Search trainers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* TABLE */}
        <div className="trainer-table-wrapper">
          <table className="trainer-table">
            <thead>
              <tr>
                <th>TRAINER</th>
                <th>ROLE</th>
                <th>EXPERIENCE</th>
                <th>SPECIALTY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="trainer-empty">
                    Loading trainers...
                  </td>
                </tr>
              ) : filteredTrainers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="trainer-empty">
                    No trainers found.
                  </td>
                </tr>
              ) : (
                filteredTrainers.map((trainer) => (
                  <tr key={trainer._id}>
                    <td>
                      <div className="trainer-profile">
                        <img
                          src={
                            trainer.image || "https://via.placeholder.com/60"
                          }
                          alt={trainer.name}
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://via.placeholder.com/60";
                          }}
                        />

                        <div>
                          <h4>{trainer.name}</h4>
                          <span>@{trainer.username || "No username"}</span>
                        </div>
                      </div>
                    </td>

                    <td>{trainer.role}</td>

                    <td>{trainer.experience}</td>

                    <td>{trainer.specialty}</td>

                    <td>
                      <span
                        className={`trainer-status ${
                          trainer.isActive ? "active" : "inactive"
                        }`}
                      >
                        {trainer.isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>

                    <td>
                      <div className="trainer-actions">
                        <button
                          type="button"
                          className="trainer-edit-btn"
                          title="Edit trainer"
                          onClick={() => handleEditTrainer(trainer)}
                        >
                          <FaEdit />
                        </button>

                        <button
                          type="button"
                          className="trainer-status-btn"
                          title={
                            trainer.isActive
                              ? "Deactivate trainer"
                              : "Activate trainer"
                          }
                          onClick={() => handleToggleStatus(trainer._id)}
                        >
                          <FaCheckCircle />
                        </button>

                        <button
                          type="button"
                          className="trainer-delete-btn"
                          title="Delete trainer"
                          onClick={() => handleDeleteTrainer(trainer._id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT TRAINER MODAL */}
      {showModal && (
        <div className="trainer-modal-overlay">
          <div className="trainer-modal">
            <div className="trainer-modal-header">
              <div>
                <span className="admin-trainers-label">TRAINER DETAILS</span>

                <h2>{editingId ? "EDIT TRAINER" : "ADD NEW TRAINER"}</h2>
              </div>

              <button
                type="button"
                className="trainer-modal-close"
                onClick={closeModal}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="trainer-form-grid">
                {/* NAME */}
                <div className="trainer-form-group">
                  <label>FULL NAME *</label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter trainer name"
                    required
                  />
                </div>

                {/* TRAINER LOGIN CREDENTIALS */}

                {!editingId && (
                  <>
                    <div className="trainer-form-group">
                      <label>LOGIN USERNAME *</label>

                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Create trainer username"
                        autoComplete="off"
                        required
                        minLength={3}
                      />

                      <small>Trainer will use this username to log in.</small>
                    </div>

                    <div className="trainer-form-group">
                      <label>LOGIN PASSWORD *</label>

                      <div className="trainer-password-wrapper">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Create login password"
                          autoComplete="new-password"
                          required
                          minLength={8}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="trainer-password-toggle"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>

                      <small>
                        Password must contain at least 8 characters.
                      </small>
                    </div>
                  </>
                )}

                {/* ROLE */}
                <div className="trainer-form-group">
                  <label>TRAINER ROLE *</label>

                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    placeholder="e.g. HEAD FITNESS TRAINER"
                    required
                  />
                </div>

                {/* EXPERIENCE */}
                <div className="trainer-form-group">
                  <label>EXPERIENCE *</label>

                  <input
                    type="text"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="e.g. 10 Years Experience"
                    required
                  />
                </div>

                {/* SPECIALTY */}
                <div className="trainer-form-group">
                  <label>SPECIALTY *</label>

                  <input
                    type="text"
                    name="specialty"
                    value={formData.specialty}
                    onChange={handleChange}
                    placeholder="e.g. Strength & Muscle Building"
                    required
                  />
                </div>

                {/* IMAGE */}
                <div className="trainer-form-group full-width">
                  <label>PROFILE IMAGE URL *</label>

                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="Enter image URL"
                    required
                  />
                </div>

                {/* DESCRIPTION */}
                <div className="trainer-form-group full-width">
                  <label>DESCRIPTION *</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Write trainer description..."
                    rows="4"
                    required
                  />
                </div>

                {/* INSTAGRAM */}
                <div className="trainer-form-group">
                  <label>INSTAGRAM URL</label>

                  <input
                    type="url"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleChange}
                    placeholder="https://www.instagram.com/"
                  />
                </div>

                {/* FACEBOOK */}
                <div className="trainer-form-group">
                  <label>FACEBOOK URL</label>

                  <input
                    type="url"
                    name="facebook"
                    value={formData.facebook}
                    onChange={handleChange}
                    placeholder="https://www.facebook.com/"
                  />
                </div>
              </div>

              {error && <div className="trainer-alert error">{error}</div>}

              <div className="trainer-modal-actions">
                <button
                  type="button"
                  className="trainer-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="trainer-submit-btn"
                  disabled={saving}
                >
                  {saving
                    ? "PLEASE WAIT..."
                    : editingId
                      ? "UPDATE TRAINER"
                      : "CREATE TRAINER"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTrainers;
