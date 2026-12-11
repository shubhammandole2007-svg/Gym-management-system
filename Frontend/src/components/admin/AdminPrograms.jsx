import React, { useEffect, useState } from "react";

import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaTimes,
  FaDumbbell,
  FaClock,
  FaCheckCircle,
  FaPowerOff,
} from "react-icons/fa";

import programService from "../../services/programService";

import "./AdminPrograms.css";
import AdminNavbar from "./AdminNavbar";

const initialForm = {
  title: "",
  category: "",
  level: "",
  duration: "",
  description: "",
  image: "",
};

const categories = [
  "Strength",
  "Cardio",
  "Yoga",
  "Weight Loss",
  "Personal Training",
];

const levels = ["Beginner", "Intermediate", "Advanced", "All Levels"];

const AdminPrograms = () => {
  const [programs, setPrograms] = useState([]);

  const [formData, setFormData] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);

  const [showModal, setShowModal] = useState(false);

  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");

  const [activeCategory, setActiveCategory] = useState("All");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // FETCH PROGRAMS
  const fetchPrograms = async () => {
    try {
      setLoading(true);

      // Fetch all programs, including inactive ones.
      // This requires an authenticated Admin request.
      const response = await programService.getAllPrograms();

      setPrograms(response.programs || []);
    } catch (err) {
      setError(err.message || "Unable to fetch programs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // OPEN ADD MODAL
  const handleAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const handleEdit = (program) => {
    setEditingId(program._id);

    setFormData({
      title: program.title || "",
      category: program.category || "",
      level: program.level || "",
      duration: program.duration || "",
      description: program.description || "",
      image: program.image || "",
      price: program.price || "0",
      capacity: program.capacity || "0",
    });

    setError("");
    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData(initialForm);
    setError("");
  };

  // CREATE OR UPDATE PROGRAM
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSubmitting(true);

      if (editingId) {
        await programService.updateProgram(editingId, formData);

        setSuccess("Program updated successfully!");
      } else {
        await programService.createProgram(formData);

        setSuccess("Program created successfully!");
      }

      closeModal();

      await fetchPrograms();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  // DELETE PROGRAM
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this program?",
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await programService.deleteProgram(id);

      setPrograms((prev) => prev.filter((program) => program._id !== id));

      setSuccess("Program deleted successfully!");
    } catch (err) {
      setError(err.message || "Failed to delete program");
    }
  };

  // TOGGLE PROGRAM STATUS
  const handleToggleStatus = async (id) => {
    try {
      setError("");

      const response = await programService.toggleProgramStatus(id);

      setPrograms((prev) =>
        prev.map((program) =>
          program._id === id ? response.program : program,
        ),
      );

      setSuccess(response.message);
    } catch (err) {
      setError(err.message || "Failed to update status");
    }
  };

  // SEARCH AND CATEGORY FILTER
  const filteredPrograms = programs.filter((program) => {
    const matchesSearch = program.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === "All" || program.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="admin-programs">
      {/* HEADER */}
      <div className="admin-programs-header">
        <div>
          <span className="admin-programs-label">FITNESS MANAGEMENT</span>

          <h1>PROGRAM MANAGEMENT</h1>

          <p>Create, update and manage your gym fitness programs.</p>
        </div>

        <button className="admin-add-program-btn" onClick={handleAdd}>
          <FaPlus /> ADD NEW PROGRAM
        </button>
      </div>

      {/* MESSAGES */}
      {error && <div className="admin-message error">{error}</div>}

      {success && (
        <div className="admin-message success">
          <FaCheckCircle /> {success}
        </div>
      )}

      {/* STATISTICS */}
      <div className="admin-program-stats">
        <div className="admin-stat-card">
          <FaDumbbell />
          <div>
            <h2>{programs.length}</h2>
            <p>Total Programs</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <FaCheckCircle />
          <div>
            <h2>{programs.filter((p) => p.isActive).length}</h2>
            <p>Active Programs</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <FaPowerOff />
          <div>
            <h2>{programs.filter((p) => !p.isActive).length}</h2>
            <p>Inactive Programs</p>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="admin-program-toolbar">
        <div className="admin-program-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search programs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={activeCategory}
          onChange={(e) => setActiveCategory(e.target.value)}
        >
          <option value="All">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* PROGRAM TABLE */}
      <div className="admin-program-table-wrapper">
        {loading ? (
          <p className="admin-loading">Loading programs...</p>
        ) : filteredPrograms.length === 0 ? (
          <p className="admin-empty">No programs found.</p>
        ) : (
          <table className="admin-program-table">
            <thead>
              <tr>
                <th>PROGRAM</th>
                <th>CATEGORY</th>
                <th>LEVEL</th>
                <th>DURATION</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredPrograms.map((program) => (
                <tr key={program._id}>
                  <td>
                    <div className="admin-program-info">
                      <img src={program.image} alt={program.title} />

                      <div>
                        <h4>{program.title}</h4>

                        <p>{program.description}</p>
                      </div>
                    </div>
                  </td>

                  <td>{program.category}</td>

                  <td>{program.level}</td>

                  <td>
                    <FaClock /> {program.duration}
                  </td>

                  <td>
                    <span
                      className={
                        program.isActive
                          ? "program-status active"
                          : "program-status inactive"
                      }
                    >
                      {program.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <div className="admin-program-actions">
                      <button
                        className="edit-btn"
                        title="Edit program"
                        onClick={() => handleEdit(program)}
                      >
                        <FaEdit />
                      </button>

                      <button
                        className="status-btn"
                        title="Change status"
                        onClick={() => handleToggleStatus(program._id)}
                      >
                        <FaPowerOff />
                      </button>

                      <button
                        className="delete-btn"
                        title="Delete program"
                        onClick={() => handleDelete(program._id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="admin-program-modal-overlay">
          <div className="admin-program-modal">
            <div className="admin-modal-header">
              <div>
                <span>PROGRAM MANAGEMENT</span>

                <h2>{editingId ? "UPDATE PROGRAM" : "ADD NEW PROGRAM"}</h2>
              </div>

              <button onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-form-group">
                <label>PROGRAM TITLE</label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter program title"
                  required
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>CATEGORY</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>

                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-form-group">
                  <label>FITNESS LEVEL</label>

                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select level</option>

                    {levels.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-form-group">
                <label>DURATION</label>

                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="Example: 60 Minutes"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Price</label>

                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Example:1000₹"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Capicity</label>

                <input
                  type="text"
                  name="capicity"
                  value={formData.capacity}
                  onChange={handleChange}
                  placeholder="Example: 30 members"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>DESCRIPTION</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter program description"
                  rows="4"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>IMAGE URL</label>

                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="Enter image URL"
                  required
                />
              </div>

              {error && <div className="admin-message error">{error}</div>}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-cancel-btn"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="admin-save-btn"
                  disabled={submitting}
                >
                  {submitting
                    ? "PLEASE WAIT..."
                    : editingId
                      ? "UPDATE PROGRAM"
                      : "CREATE PROGRAM"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPrograms;
