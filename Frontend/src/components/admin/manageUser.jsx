import React, { useEffect, useCallback, useState } from "react";
import {
  FaUsers,
  FaUserCheck,
  FaClock,
  FaTimesCircle,
  FaSearch,
  FaTrash,
  FaSync,
  FaDumbbell,
  FaCrown,
  FaUserTie,
} from "react-icons/fa";

import userService from "../../services/user/userService";
import membershipService from "../../services/membershipService";
import programService from "../../services/programService";
import trainerService from "../../services/trainer/trainerService";

import "./ManageUsers.css";
import { Link } from "react-router-dom";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [trainers, setTrainers] = useState([]);

  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    pendingUsers: 0,
    cancelledUsers: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);
  const [assignType, setAssignType] = useState("");

  const [selectedMembership, setSelectedMembership] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("");
  const [selectedTrainer, setSelectedTrainer] = useState("");

  const [saving, setSaving] = useState(false);

  // Fetch users and statistics
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [userData, statsData] = await Promise.all([
        userService.getAllUsers(search, status),
        userService.getUserStats(),
      ]);

      setUsers(userData.users || []);
      setStats(
        statsData.stats || {
          totalUsers: 0,
          activeUsers: 0,
          pendingUsers: 0,
          cancelledUsers: 0,
        },
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  // Fetch memberships, programs and trainers
  const fetchOptions = async () => {
    try {
      const [membershipData, programData, trainerData] = await Promise.all([
        membershipService.getAllMemberships(),
        programService.getAllPrograms(),
        trainerService.getAllTrainers(),
      ]);

      const membershipList =
        membershipData.data || membershipData.memberships || membershipData;

      const programList =
        programData.data?.programs ||
        programData.programs ||
        programData.data ||
        programData;

      const trainerList =
        trainerData.data?.trainers ||
        trainerData.trainers ||
        trainerData.data ||
        trainerData;

      setMemberships(
        Array.isArray(membershipList)
          ? membershipList.filter((m) => m.status === "Active")
          : [],
      );

      setPrograms(
        Array.isArray(programList)
          ? programList.filter((p) => p.isActive !== false)
          : [],
      );

      setTrainers(
        Array.isArray(trainerList)
          ? trainerList.filter((t) => t.isActive !== false)
          : [],
      );
    } catch (err) {
      setError("Unable to load memberships, programs or trainers.");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchOptions();
  }, []);

  // Open assignment modal
  const openAssignModal = (user, type) => {
    setSelectedUser(user);
    setAssignType(type);

    setSelectedMembership(user.membershipId?._id || user.membershipId || "");

    setSelectedProgram(user.programId?._id || user.programId || "");

    setSelectedTrainer(user.trainerId?._id || user.trainerId || "");
  };

  // Close modal
  const closeModal = () => {
    if (saving) return;

    setSelectedUser(null);
    setAssignType("");
  };

  // Assign membership, workout or trainer

  const handleAssign = async (e) => {
    e.preventDefault();

    if (!selectedUser) return;

    try {
      setSaving(true);
      setError("");

      const updateData = {};

      if (assignType === "membership") {
        const membership = memberships.find(
          (m) => m._id === selectedMembership,
        );

        if (!membership) {
          setError("Please select a valid membership.");
          return;
        }

        // Extract number from duration, e.g. "12 Months" => 12
        const duration = parseInt(membership.duration, 10);

        if (isNaN(duration) || duration <= 0) {
          setError("Invalid membership duration.");
          return;
        }

        const joiningDate = new Date();
        const expiryDate = new Date(joiningDate);

        if (membership.durationType === "Days") {
          expiryDate.setDate(expiryDate.getDate() + duration);
        } else if (membership.durationType === "Years") {
          expiryDate.setFullYear(expiryDate.getFullYear() + duration);
        } else if (membership.durationType === "Months") {
          expiryDate.setMonth(expiryDate.getMonth() + duration);
        } else {
          setError("Invalid membership duration type.");
          return;
        }

        updateData.membershipId = selectedMembership;
        updateData.joiningDate = joiningDate;
        updateData.expiryDate = expiryDate;
        updateData.membershipStatus = "Active";
      }

      if (assignType === "program") {
        updateData.programId = selectedProgram;
      }

      if (assignType === "trainer") {
        updateData.trainerId = selectedTrainer;
      }
      console.log("Updating user with data:", updateData);

      await userService.updateUser(selectedUser._id, updateData);

      await fetchUsers();

      setSelectedUser(null);
      setAssignType("");
      setError("");

      alert("Assignment saved successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save assignment.");
    } finally {
      setSaving(false);
    }
  };

  // Delete user
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this member?")) {
      return;
    }

    try {
      await userService.deleteUser(id);
      await fetchUsers();

      alert("User deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete user.");
    }
  };

  // Get trainer display name
  const getTrainerName = (user) => {
    return (
      user.trainerId?.fullName ||
      user.trainerId?.name ||
      user.trainer ||
      "Not Assigned"
    );
  };

  return (
    <div className="manage-users-page">
      {/* HEADER */}
      <div className="manage-users-header">
        <div>
          <span className="manage-users-subtitle">ADMINISTRATION</span>

          <h1>Manage Users</h1>

          <p>Manage members, memberships, workouts and trainers.</p>
        </div>
        <button
          className="users-refresh-btn"
          onClick={fetchUsers}
          disabled={loading}
        >
          <FaSync /> Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="users-stats-grid">
        <div className="users-stat-card">
          <FaUsers />
          <div>
            <h3>{stats.totalUsers}</h3>
            <p>Total Members</p>
          </div>
        </div>

        <div className="users-stat-card">
          <FaUserCheck />
          <div>
            <h3>{stats.activeUsers}</h3>
            <p>Active Members</p>
          </div>
        </div>

        <div className="users-stat-card">
          <FaClock />
          <div>
            <h3>{stats.pendingUsers}</h3>
            <p>Pending Members</p>
          </div>
        </div>

        <div className="users-stat-card">
          <FaTimesCircle />
          <div>
            <h3>{stats.cancelledUsers}</h3>
            <p>Cancelled Members</p>
          </div>
        </div>
      </div>

      {/* USERS TABLE */}
      <div className="users-table-container">
        <div className="users-table-header">
          <div>
            <h2>Gym Members</h2>
            <p>Assign memberships, workout programs and trainers.</p>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="users-filters">
            <div className="users-search">
              <FaSearch />

              <input
                placeholder="Search members..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {error && <div className="users-error">{error}</div>}

        {/* TABLE */}
        <div className="users-table-scroll">
          <table className="users-table">
            <thead>
              <tr>
                <th>MEMBER</th>
                <th>PHONE</th>
                <th>MEMBERSHIP</th>
                <th>WORKOUT</th>
                <th>TRAINER</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading members...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="7">No members found.</td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id}>
                    {/* MEMBER */}
                    <td>
                      <div className="user-table-profile">
                        <div className="user-table-avatar">
                          {user.fullName?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{user.fullName}</strong>
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* PHONE */}
                    <td>{user.phone || "N/A"}</td>

                    {/* MEMBERSHIP */}
                    <td>{user.membershipId?.name || "Not Assigned"}</td>

                    {/* WORKOUT */}
                    <td>
                      {user.program || user.programId?.title || "Not Assigned"}
                    </td>

                    {/* TRAINER */}
                    <td>{getTrainerName(user)}</td>

                    {/* STATUS */}
                    <td>
                      <span
                        className={`user-status ${
                          user.membershipStatus?.toLowerCase() || "pending"
                        }`}
                      >
                        {user.membershipStatus || "Pending"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td>
                      <div className="user-action-buttons">
                        <button
                          title="Assign Membership"
                          className="assign-membership-btn"
                          onClick={() => openAssignModal(user, "membership")}
                        >
                          <FaCrown />
                        </button>

                        <button
                          title="Assign Workout"
                          className="assign-workout-btn"
                          onClick={() => openAssignModal(user, "program")}
                        >
                          <FaDumbbell />
                        </button>

                        <button
                          title="Assign Trainer"
                          className="assign-trainer-btn"
                          onClick={() => openAssignModal(user, "trainer")}
                        >
                          <FaUserTie />
                        </button>

                        <button
                          className="user-delete-btn"
                          onClick={() => handleDelete(user._id)}
                          title="Delete member"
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

        <div className="users-table-footer">Showing {users.length} members</div>
      </div>

      {/* ASSIGNMENT MODAL */}
      {selectedUser && (
        <div className="assign-modal-overlay" onClick={closeModal}>
          <div className="assign-modal" onClick={(e) => e.stopPropagation()}>
            <div className="assign-modal-header">
              <h2>
                Assign{" "}
                {assignType === "membership"
                  ? "Membership"
                  : assignType === "program"
                    ? "Workout Program"
                    : "Trainer"}
              </h2>

              <button type="button" onClick={closeModal} disabled={saving}>
                ×
              </button>
            </div>

            <form onSubmit={handleAssign}>
              <p>
                Member: <strong>{selectedUser.fullName}</strong>
              </p>

              {/* MEMBERSHIP */}
              {assignType === "membership" && (
                <div className="assign-form-group">
                  <label>Select Membership</label>

                  <select
                    value={selectedMembership}
                    onChange={(e) => setSelectedMembership(e.target.value)}
                    required
                  >
                    <option value="">Choose Membership</option>

                    {memberships.map((membership) => (
                      <option key={membership._id} value={membership._id}>
                        {membership.name} - ₹{membership.price} (
                        {membership.duration} {membership.durationType})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* WORKOUT */}
              {assignType === "program" && (
                <div className="assign-form-group">
                  <label>Select Workout Program</label>

                  <select
                    value={selectedProgram}
                    onChange={(e) => setSelectedProgram(e.target.value)}
                    required
                  >
                    <option value="">Choose Workout</option>

                    {programs.map((program) => (
                      <option key={program._id} value={program._id}>
                        {program.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* TRAINER */}
              {assignType === "trainer" && (
                <div className="assign-form-group">
                  <label>Select Trainer</label>

                  <select
                    value={selectedTrainer}
                    onChange={(e) => setSelectedTrainer(e.target.value)}
                    required
                  >
                    <option value="">Choose Trainer</option>

                    {trainers.map((trainer) => (
                      <option key={trainer._id} value={trainer._id}>
                        {trainer.fullName || trainer.name || trainer.email}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {error && <div className="users-error">{error}</div>}

              {/* MODAL BUTTONS */}
              <div className="assign-modal-actions">
                <button
                  type="button"
                  onClick={closeModal}
                  className="assign-cancel-btn"
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="assign-save-btn"
                >
                  {saving ? "Saving..." : "Save Assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
