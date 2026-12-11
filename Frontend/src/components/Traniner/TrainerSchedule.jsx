import React, { useEffect, useState, useCallback } from "react";
import {
  FaCalendarAlt,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaClock,
  FaUser,
  FaCheckCircle,
  FaDumbbell,
  FaSave,
} from "react-icons/fa";

import trainerScheduleService from "../../services/trainer/trainerScheduleService";
import "./TrainerSchedule.css";

// DEFAULT FORM
const initialForm = {
  userId: "",
  title: "",
  date: "",
  startTime: "",
  endTime: "",
  sessionType: "Personal Training",
  status: "Upcoming",
  notes: "",
};

// ERROR HANDLER
const getErrorMessage = (err) =>
  err.response?.data?.message ||
  err.response?.data?.error ||
  err.message ||
  "Something went wrong. Please try again.";

// FORMAT DATE FOR INPUT
const toInputDate = (date) => {
  if (!date) return "";

  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return [
    parsed.getUTCFullYear(),
    String(parsed.getUTCMonth() + 1).padStart(2, "0"),
    String(parsed.getUTCDate()).padStart(2, "0"),
  ].join("-");
};

// GET MEMBER NAME
const getMemberName = (member) => {
  if (!member) return "Unknown Member";

  if (typeof member === "string") return "Member";

  return member.fullName || member.name || member.email || "Unknown Member";
};

// NORMALIZE WORKOUT STATUS
const normalizeStatus = (status) => {
  const value = (status || "Upcoming").trim().toLowerCase();

  if (value === "scheduled" || value === "upcoming") {
    return "Upcoming";
  }

  if (value === "completed") {
    return "Completed";
  }

  if (value === "cancelled") {
    return "Cancelled";
  }

  return "Upcoming";
};

// MAP BACKEND WORKOUT TO FRONTEND
const mapSchedule = (schedule) => {
  const member =
    schedule.userId && typeof schedule.userId === "object"
      ? schedule.userId
      : null;

  return {
    id: schedule._id || schedule.id,
    userId: member?._id || schedule.userId || "",
    memberName: getMemberName(member),
    title: schedule.title || "",
    date: toInputDate(schedule.workoutDate || schedule.date),
    startTime: schedule.startTime || "",
    endTime: schedule.endTime || "",
    sessionType: schedule.sessionType || "Personal Training",
    status: normalizeStatus(schedule.status),
    notes: schedule.notes || "",
  };
};

const TrainerSchedule = () => {
  const [schedules, setSchedules] = useState([]);
  const [members, setMembers] = useState([]);

  const [formData, setFormData] = useState({ ...initialForm });
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH MEMBERS AND WORKOUTS
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [membersResponse, schedulesResponse] = await Promise.all([
        trainerScheduleService.getTrainerAssignedMembers(),
        trainerScheduleService.getTrainerSchedules(),
      ]);

      const membersData = membersResponse?.members || [];
      const schedulesData = schedulesResponse?.schedules || [];

      setMembers(membersData);
      setSchedules(schedulesData.map(mapSchedule));
    } catch (err) {
      console.error("Schedule Fetch Error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // FORMAT DISPLAY DATE
  const formatDate = (date) => {
    if (!date) return "Date not specified";

    const [year, month, day] = date.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // SEARCH AND FILTER
  const filteredSchedules = schedules.filter((schedule) => {
    const searchText = search.toLowerCase();

    const matchesSearch = [
      schedule.memberName,
      schedule.title,
      schedule.sessionType,
    ].some((value) => (value || "").toLowerCase().includes(searchText));

    const matchesStatus =
      filterStatus === "All" || schedule.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // STATISTICS
  const totalSchedules = schedules.length;

  const upcomingCount = schedules.filter(
    (schedule) => schedule.status === "Upcoming",
  ).length;

  const completedCount = schedules.filter(
    (schedule) => schedule.status === "Completed",
  ).length;

  const cancelledCount = schedules.filter(
    (schedule) => schedule.status === "Cancelled",
  ).length;

  // FORM INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // OPEN CREATE MODAL
  const handleAddSchedule = () => {
    setFormData({ ...initialForm });
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const handleEditSchedule = (schedule) => {
    setFormData({
      userId: schedule.userId,
      title: schedule.title,
      date: schedule.date,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      sessionType: schedule.sessionType,
      status: normalizeStatus(schedule.status),
      notes: schedule.notes,
    });

    setEditingId(schedule.id);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setFormData({ ...initialForm });
    setError("");
  };

  // CREATE OR UPDATE WORKOUT
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.userId || !formData.title.trim()) {
      setError("Please select a member and enter a session title.");
      return;
    }

    if (!formData.date || !formData.startTime || !formData.endTime) {
      setError("Please select date and session timings.");
      return;
    }

    if (formData.endTime <= formData.startTime) {
      setError("End time must be later than start time.");
      return;
    }

    const scheduleData = {
      userId: formData.userId,
      title: formData.title.trim(),
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      sessionType: formData.sessionType,
      status: normalizeStatus(formData.status),
      notes: formData.notes.trim(),
    };

    try {
      setSaving(true);

      if (editingId) {
        await trainerScheduleService.updateTrainerSchedule(
          editingId,
          scheduleData,
        );

        setSuccess("Workout updated successfully!");
      } else {
        await trainerScheduleService.createTrainerSchedule(scheduleData);

        setSuccess("Workout created successfully!");
      }

      setShowModal(false);
      setEditingId(null);
      setFormData({ ...initialForm });

      await fetchData();
    } catch (err) {
      console.error("Workout Save Error:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // DELETE WORKOUT
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this workout?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await trainerScheduleService.deleteTrainerSchedule(id);

      setSchedules((prev) => prev.filter((schedule) => schedule.id !== id));

      setSuccess("Workout deleted successfully!");
    } catch (err) {
      console.error("Workout Delete Error:", err);
      setError(getErrorMessage(err));
    }
  };

  // UPDATE WORKOUT STATUS
  const handleStatusChange = async (id, status) => {
    const previousSchedules = schedules;
    const normalizedStatus = normalizeStatus(status);

    try {
      setError("");
      setSuccess("");

      setSchedules((prev) =>
        prev.map((schedule) =>
          schedule.id === id
            ? { ...schedule, status: normalizedStatus }
            : schedule,
        ),
      );

      await trainerScheduleService.updateTrainerScheduleStatus(
        id,
        normalizedStatus,
      );

      setSuccess(`Workout marked as ${normalizedStatus.toLowerCase()}.`);
    } catch (err) {
      console.error("Status Update Error:", err);
      setSchedules(previousSchedules);
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="trainer-schedule">
      {/* HEADER */}
      <div className="ts-header">
        <div>
          <span className="ts-label">TRAINER PANEL</span>

          <h1>
            SCHEDULE <span>MANAGEMENT</span>
          </h1>

          <p>Organize your training sessions and manage member appointments.</p>
        </div>

        <button className="ts-add-btn" onClick={handleAddSchedule}>
          <FaPlus /> ADD NEW SESSION
        </button>
      </div>

      {/* ALERTS */}
      {error && <div className="ts-alert error">{error}</div>}

      {success && (
        <div className="ts-alert success">
          <FaCheckCircle /> {success}
        </div>
      )}

      {/* STATISTICS */}
      <div className="ts-stats">
        <div className="ts-stat-card">
          <div className="ts-stat-icon">
            <FaCalendarAlt />
          </div>

          <div>
            <h3>{totalSchedules}</h3>
            <p>TOTAL SESSIONS</p>
          </div>
        </div>

        <div className="ts-stat-card">
          <div className="ts-stat-icon">
            <FaClock />
          </div>

          <div>
            <h3>{upcomingCount}</h3>
            <p>UPCOMING</p>
          </div>
        </div>

        <div className="ts-stat-card">
          <div className="ts-stat-icon">
            <FaCheckCircle />
          </div>

          <div>
            <h3>{completedCount}</h3>
            <p>COMPLETED</p>
          </div>
        </div>

        <div className="ts-stat-card">
          <div className="ts-stat-icon">
            <FaTimes />
          </div>

          <div>
            <h3>{cancelledCount}</h3>
            <p>CANCELLED</p>
          </div>
        </div>
      </div>

      {/* WORKOUT LIST */}
      <div className="ts-list-container">
        <div className="ts-list-header">
          <div>
            <h2>TRAINING SESSIONS</h2>
            <p>View and manage your training appointments.</p>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="ts-filters">
            <div className="ts-search">
              <FaSearch />

              <input
                type="text"
                placeholder="Search sessions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="ts-filter-select"
            >
              <option value="All">All Status</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="ts-empty">
            <FaClock />
            <h3>Loading Sessions...</h3>
            <p>Please wait while your workouts are loading.</p>
          </div>
        ) : filteredSchedules.length === 0 ? (
          /* EMPTY STATE */
          <div className="ts-empty">
            <FaCalendarAlt />
            <h3>No Training Sessions Found</h3>
            <p>Create a session to start managing your schedule.</p>

            {!search && filterStatus === "All" && (
              <button className="ts-add-btn" onClick={handleAddSchedule}>
                <FaPlus /> CREATE SESSION
              </button>
            )}
          </div>
        ) : (
          /* WORKOUT CARDS */
          <div className="ts-grid">
            {filteredSchedules.map((schedule) => (
              <div className="ts-card" key={schedule.id}>
                <div className="ts-card-top">
                  <div className="ts-card-icon">
                    <FaDumbbell />
                  </div>

                  <span
                    className={`ts-status ${schedule.status.toLowerCase()}`}
                  >
                    {schedule.status}
                  </span>
                </div>

                <h3>{schedule.title}</h3>

                <div className="ts-member">
                  <FaUser />
                  <span>{schedule.memberName}</span>
                </div>

                <div className="ts-card-info">
                  <div>
                    <FaCalendarAlt />
                    <span>{formatDate(schedule.date)}</span>
                  </div>

                  <div>
                    <FaClock />
                    <span>
                      {schedule.startTime} - {schedule.endTime}
                    </span>
                  </div>

                  <div>
                    <FaDumbbell />
                    <span>{schedule.sessionType}</span>
                  </div>
                </div>

                {schedule.notes && (
                  <div className="ts-notes">
                    <p>{schedule.notes}</p>
                  </div>
                )}

                {/* STATUS UPDATE */}
                <div className="ts-status-control">
                  <label>UPDATE STATUS</label>

                  <select
                    value={schedule.status}
                    onChange={(e) =>
                      handleStatusChange(schedule.id, e.target.value)
                    }
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {/* CARD ACTIONS */}
                <div className="ts-card-actions">
                  <button
                    className="ts-edit-btn"
                    onClick={() => handleEditSchedule(schedule)}
                  >
                    <FaEdit /> EDIT
                  </button>

                  <button
                    className="ts-delete-btn"
                    onClick={() => handleDelete(schedule.id)}
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="ts-modal-overlay">
          <div className="ts-modal">
            <div className="ts-modal-header">
              <div>
                <span className="ts-label">SESSION PLANNER</span>

                <h2>{editingId ? "EDIT SESSION" : "CREATE NEW SESSION"}</h2>
              </div>

              <button
                type="button"
                className="ts-close"
                onClick={closeModal}
                disabled={saving}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="ts-form-grid">
                {/* MEMBER */}
                <div className="ts-form-group">
                  <label>MEMBER NAME *</label>

                  <select
                    name="userId"
                    value={formData.userId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Member</option>

                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.fullName || member.name || member.email}
                      </option>
                    ))}
                  </select>

                  {members.length === 0 && (
                    <small>No assigned members found.</small>
                  )}
                </div>

                {/* TITLE */}
                <div className="ts-form-group">
                  <label>SESSION TITLE *</label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Personal Training"
                    required
                  />
                </div>

                {/* DATE */}
                <div className="ts-form-group">
                  <label>SESSION DATE *</label>

                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* SESSION TYPE */}
                <div className="ts-form-group">
                  <label>SESSION TYPE</label>

                  <select
                    name="sessionType"
                    value={formData.sessionType}
                    onChange={handleChange}
                  >
                    <option>Personal Training</option>
                    <option>Weight Training</option>
                    <option>Cardio Training</option>
                    <option>Strength Training</option>
                    <option>Yoga</option>
                    <option>Group Training</option>
                    <option>Fitness Assessment</option>
                  </select>
                </div>

                {/* START TIME */}
                <div className="ts-form-group">
                  <label>START TIME *</label>

                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* END TIME */}
                <div className="ts-form-group">
                  <label>END TIME *</label>

                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* STATUS */}
                <div className="ts-form-group">
                  <label>SESSION STATUS</label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {/* NOTES */}
                <div className="ts-form-group full-width">
                  <label>SESSION NOTES</label>

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Add session instructions or notes..."
                    rows="4"
                  />
                </div>
              </div>

              {error && <div className="ts-alert error">{error}</div>}

              {/* MODAL BUTTONS */}
              <div className="ts-modal-actions">
                <button
                  type="button"
                  className="ts-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  CANCEL
                </button>

                <button type="submit" className="ts-save-btn" disabled={saving}>
                  <FaSave />

                  {saving
                    ? "SAVING..."
                    : editingId
                      ? "UPDATE SESSION"
                      : "SAVE SESSION"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerSchedule;
