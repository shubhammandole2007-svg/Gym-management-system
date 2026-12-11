import React, { useEffect, useState } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaTimes,
  FaDumbbell,
  FaClock,
  FaRupeeSign,
} from "react-icons/fa";

import membershipService from "../../services/membershipService";
import "./AdminMembership.css";
import AdminNavbar from "./AdminNavbar";

const initialForm = {
  name: "",
  description: "",
  price: "",
  duration: "",
  features: "",
  status: "Active",
};

const AdminMembership = () => {
  const [memberships, setMemberships] = useState([]);
  const [formData, setFormData] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH MEMBERSHIPS
  const fetchMemberships = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await membershipService.getAllMemberships();

      setMemberships(response.memberships || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch memberships.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemberships();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // OPEN ADD FORM
  const handleAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = (membership) => {
    setEditingId(membership._id);

    setFormData({
      name: membership.name || "",
      description: membership.description || "",
      price: membership.price || "",
      duration: membership.duration || "",
      features: Array.isArray(membership.features)
        ? membership.features.join(", ")
        : "",
      status: membership.status || "Active",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // SUBMIT FORM
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      !formData.price ||
      !formData.duration
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(formData.price) <= 0) {
      setError("Price must be greater than zero.");
      return;
    }

    const membershipData = {
      ...formData,
      price: Number(formData.price),
      features: formData.features
        .split(",")
        .map((feature) => feature.trim())
        .filter(Boolean),
    };

    try {
      setLoading(true);

      if (editingId) {
        await membershipService.updateMembership(editingId, membershipData);

        setSuccess("Membership updated successfully!");
      } else {
        await membershipService.createMembership(membershipData);

        setSuccess("Membership created successfully!");
      }

      setFormData(initialForm);
      setEditingId(null);
      setShowForm(false);

      await fetchMemberships();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save membership.");
    } finally {
      setLoading(false);
    }
  };

  // DELETE MEMBERSHIP
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this membership?",
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await membershipService.deleteMembership(id);

      setSuccess("Membership deleted successfully!");

      await fetchMemberships();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete membership.");
    }
  };

  // FILTER MEMBERSHIPS
  const filteredMemberships = memberships.filter((membership) =>
    membership.name?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="admin-membership">
      {/* HEADER */}
      <div className="membership-header">
        <div>
          <span className="membership-label">STRONGER FITNESS</span>

          <h1>Membership Management</h1>

          <p>Manage gym membership plans, pricing and benefits.</p>
        </div>

        <button className="membership-add-btn" onClick={handleAdd}>
          <FaPlus /> ADD MEMBERSHIP
        </button>
      </div>

      {/* MESSAGES */}
      {error && <div className="membership-error">{error}</div>}

      {success && <div className="membership-success">{success}</div>}

      {/* STATISTICS */}
      <div className="membership-stats">
        <div className="membership-stat-card">
          <FaDumbbell />
          <div>
            <h3>{memberships.length}</h3>
            <p>Total Membership Plans</p>
          </div>
        </div>

        <div className="membership-stat-card">
          <FaClock />
          <div>
            <h3>
              {memberships.filter((item) => item.status === "Active").length}
            </h3>
            <p>Active Plans</p>
          </div>
        </div>

        <div className="membership-stat-card">
          <FaRupeeSign />
          <div>
            <h3>
              {memberships.length > 0
                ? `₹${Math.min(
                    ...memberships.map((item) => Number(item.price)),
                  )}`
                : "₹0"}
            </h3>
            <p>Starting Price</p>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="membership-toolbar">
        <div className="membership-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search membership plans..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* MEMBERSHIP TABLE */}
      <div className="membership-table-container">
        <table className="membership-table">
          <thead>
            <tr>
              <th>MEMBERSHIP</th>
              <th>PRICE</th>
              <th>DURATION</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan="5" className="membership-empty">
                  Loading memberships...
                </td>
              </tr>
            )}

            {!loading && filteredMemberships.length === 0 && (
              <tr>
                <td colSpan="5" className="membership-empty">
                  No membership plans found.
                </td>
              </tr>
            )}

            {!loading &&
              filteredMemberships.map((membership) => (
                <tr key={membership._id}>
                  <td>
                    <div className="membership-name">
                      <div className="membership-icon">
                        <FaDumbbell />
                      </div>

                      <div>
                        <h4>{membership.name}</h4>
                        <p>{membership.description}</p>
                      </div>
                    </div>
                  </td>

                  <td className="membership-price">₹{membership.price}</td>

                  <td>{membership.duration}</td>

                  <td>
                    <span
                      className={`membership-status ${
                        membership.status === "Active" ? "active" : "inactive"
                      }`}
                    >
                      {membership.status || "Active"}
                    </span>
                  </td>

                  <td>
                    <div className="membership-actions">
                      <button
                        className="membership-edit-btn"
                        onClick={() => handleEdit(membership)}
                        title="Edit membership"
                      >
                        <FaEdit />
                      </button>

                      <button
                        className="membership-delete-btn"
                        onClick={() => handleDelete(membership._id)}
                        title="Delete membership"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div className="membership-modal-overlay">
          <div className="membership-modal">
            <div className="membership-modal-header">
              <div>
                <span className="membership-label">MEMBERSHIP DETAILS</span>

                <h2>{editingId ? "UPDATE MEMBERSHIP" : "ADD MEMBERSHIP"}</h2>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="membership-modal-close"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="membership-form-group">
                <label>Membership Name *</label>
                <select
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                >
                  <option value="Basic">Basic</option>
                  <option value="Standard">Standard</option>
                  <option value="Premium">Premium</option>
                </select>
                {/* <input
                  type="text"
                  name="name"
                  placeholder="e.g. Premium Membership"
                  value={formData.name}
                  onChange={handleChange}
                  required
                /> */}
              </div>

              <div className="membership-form-group">
                <label>Description *</label>

                <textarea
                  name="description"
                  placeholder="Enter membership description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="membership-form-row">
                <div className="membership-form-group">
                  <label>Price (₹) *</label>

                  <input
                    type="number"
                    name="price"
                    min="1"
                    placeholder="Enter price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="membership-form-group">
                  <label>Duration *</label>

                  <input
                    type="text"
                    name="duration"
                    placeholder="e.g. 1 Month"
                    value={formData.duration}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="membership-form-group">
                <label>Features</label>

                <textarea
                  name="features"
                  placeholder="Personal Trainer, Gym Access, Cardio"
                  value={formData.features}
                  onChange={handleChange}
                />

                <small>Separate each feature with a comma.</small>
              </div>

              <div className="membership-form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="membership-modal-actions">
                <button
                  type="button"
                  className="membership-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="membership-save-btn"
                  disabled={loading}
                >
                  {loading
                    ? "PLEASE WAIT..."
                    : editingId
                      ? "UPDATE MEMBERSHIP"
                      : "CREATE MEMBERSHIP"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMembership;
