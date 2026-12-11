import React, { useState, useEffect, useCallback } from "react";
import {
  FaDumbbell,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaFire,
  FaClock,
  FaUser,
  FaCalendarAlt,
  FaCheckCircle,
  FaSave,
} from "react-icons/fa";

import trainerWorkoutService from "../../services/trainer/trainerWorkoutService";
import "./TrainerWorkouts.css";

const initialForm = {
  memberId: "",
  workoutName: "",
  workoutDate: "",
  startTime: "",
  endTime: "",
  duration: "",
  caloriesBurned: "0",
};

const statuses = ["Upcoming", "Completed", "Cancelled"];

// Format date for date input without timezone shifting
const formatDateForInput = (dateValue) => {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const TrainerWorkouts = () => {
  const [workouts, setWorkouts] = useState([]);
  const [members, setMembers] = useState([]);

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({ ...initialForm });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ========================================
  // GET TRAINER WORKOUTS AND ASSIGNED MEMBERS
  // ========================================

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [workoutResponse, memberResponse] = await Promise.all([
        trainerWorkoutService.getTrainerWorkouts(),
        trainerWorkoutService.getTrainerAssignedMembers(),
      ]);

      setWorkouts(workoutResponse?.workouts || []);

      setMembers(memberResponse?.members || []);
    } catch (err) {
      console.error("Fetch Trainer Data Error:", err);

      setError(
        err.response?.data?.message || "Failed to fetch trainer workouts.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ========================================
  // GET MEMBER NAME
  // ========================================

  const getMemberName = (workout) => {
    if (workout.userId && typeof workout.userId === "object") {
      return workout.userId.fullName || "Unknown Member";
    }

    const member = members.find(
      (item) => String(item._id) === String(workout.userId),
    );

    return member?.fullName || "Unknown Member";
  };

  // ========================================
  // SEARCH WORKOUTS
  // ========================================

  const filteredWorkouts = workouts.filter((workout) => {
    const searchValue = search.toLowerCase();

    return [
      getMemberName(workout),
      workout.title,
      workout.status,
      workout.startTime,
      workout.endTime,
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(searchValue),
    );
  });

  // ========================================
  // WORKOUT STATISTICS
  // ========================================

  const totalWorkouts = workouts.length;

  const assignedMembers = new Set(
    workouts
      .map((workout) => {
        const userId =
          typeof workout.userId === "object"
            ? workout.userId?._id
            : workout.userId;

        return String(userId || "");
      })
      .filter(Boolean),
  ).size;

  const totalCalories = workouts.reduce(
    (total, workout) => total + Number(workout.caloriesBurned || 0),
    0,
  );

  const totalDuration = workouts.reduce(
    (total, workout) => total + Number(workout.durationMinutes || 0),
    0,
  );

  // ========================================
  // HANDLE INPUT CHANGE
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // ========================================
  // RESET FORM
  // ========================================

  const resetForm = () => {
    setFormData({ ...initialForm });
  };

  // ========================================
  // OPEN ADD WORKOUT MODAL
  // ========================================

  const handleAddWorkout = () => {
    resetForm();

    setEditingId(null);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // ========================================
  // OPEN EDIT WORKOUT MODAL
  // ========================================

  const handleEditWorkout = (workout) => {
    const userId =
      typeof workout.userId === "object" ? workout.userId?._id : workout.userId;

    setFormData({
      memberId: userId || "",
      workoutName: workout.title || "",
      workoutDate: formatDateForInput(workout.workoutDate),
      startTime: workout.startTime || "",
      endTime: workout.endTime || "",
      duration: String(workout.durationMinutes || ""),
      caloriesBurned: String(workout.caloriesBurned || 0),
    });

    setEditingId(workout._id);

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // ========================================
  // CLOSE MODAL
  // ========================================

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);

    resetForm();
    setError("");
  };

  // ========================================
  // VALIDATE FORM
  // ========================================

  const validateForm = () => {
    if (!formData.memberId) {
      return "Please select a member.";
    }

    if (!formData.workoutName.trim()) {
      return "Please enter workout title.";
    }

    if (!formData.workoutDate) {
      return "Please select workout date.";
    }

    if (!formData.startTime || !formData.endTime) {
      return "Please select start time and end time.";
    }

    if (formData.startTime >= formData.endTime) {
      return "End time must be later than start time.";
    }

    if (
      !formData.duration ||
      !Number.isFinite(Number(formData.duration)) ||
      Number(formData.duration) <= 0
    ) {
      return "Please enter a valid workout duration.";
    }

    if (
      !Number.isFinite(Number(formData.caloriesBurned)) ||
      Number(formData.caloriesBurned) < 0
    ) {
      return "Please enter valid calories.";
    }

    return "";
  };

  // ========================================
  // CREATE / UPDATE WORKOUT
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    // Exact fields expected by backend controller
    const workoutData = {
      userId: formData.memberId,
      title: formData.workoutName.trim(),
      workoutDate: formData.workoutDate,
      startTime: formData.startTime,
      endTime: formData.endTime,
      durationMinutes: Number(formData.duration),
      caloriesBurned: Number(formData.caloriesBurned || 0),
    };

    try {
      setSaving(true);

      if (editingId) {
        await trainerWorkoutService.updateTrainerWorkout(
          editingId,
          workoutData,
        );

        setSuccess("Workout updated successfully!");
      } else {
        await trainerWorkoutService.createTrainerWorkout(workoutData);

        setSuccess("Workout created successfully!");
      }

      closeModal();

      await fetchData();
    } catch (err) {
      console.error("Save Workout Error:", err.response?.data || err);

      setError(err.response?.data?.message || "Failed to save workout.");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // UPDATE WORKOUT STATUS
  // ========================================

  const handleStatusChange = async (workoutId, status) => {
    try {
      setError("");
      setSuccess("");

      await trainerWorkoutService.updateTrainerWorkoutStatus(workoutId, status);

      setSuccess("Workout status updated successfully!");

      await fetchData();
    } catch (err) {
      console.error("Update Status Error:", err);

      setError(
        err.response?.data?.message || "Failed to update workout status.",
      );
    }
  };

  // ========================================
  // DELETE WORKOUT
  // ========================================

  const handleDeleteWorkout = async (workoutId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this workout?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await trainerWorkoutService.deleteTrainerWorkout(workoutId);

      setSuccess("Workout deleted successfully!");

      await fetchData();
    } catch (err) {
      console.error("Delete Workout Error:", err);

      setError(err.response?.data?.message || "Failed to delete workout.");
    }
  };

  // ========================================
  // FORMAT DISPLAY DATE
  // ========================================

  const formatDisplayDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ========================================
  // STATUS CLASS
  // ========================================

  const getStatusClass = (status) => {
    switch (status) {
      case "Completed":
        return "completed";

      case "Cancelled":
        return "cancelled";

      default:
        return "upcoming";
    }
  };

  // ========================================
  // RETURN JSX
  // ========================================

  return (
    <div className="trainer-workouts">
      {/* HEADER */}

      <div className="tw-header">
        <div>
          <span className="tw-label">TRAINER PANEL</span>

          <h1>
            WORKOUT <span>MANAGEMENT</span>
          </h1>

          <p>Create and manage scheduled workouts for your gym members.</p>
        </div>

        <button className="tw-add-btn" onClick={handleAddWorkout} type="button">
          <FaPlus /> CREATE WORKOUT
        </button>
      </div>

      {/* ALERTS */}

      {error && <div className="tw-alert error">{error}</div>}

      {success && (
        <div className="tw-alert success">
          <FaCheckCircle /> {success}
        </div>
      )}

      {/* STATISTICS */}

      <div className="tw-stats">
        <div className="tw-stat-card">
          <div className="tw-stat-icon">
            <FaDumbbell />
          </div>

          <div>
            <h3>{totalWorkouts}</h3>
            <p>TOTAL WORKOUTS</p>
          </div>
        </div>

        <div className="tw-stat-card">
          <div className="tw-stat-icon">
            <FaUser />
          </div>

          <div>
            <h3>{assignedMembers}</h3>
            <p>MEMBERS ASSIGNED</p>
          </div>
        </div>

        <div className="tw-stat-card">
          <div className="tw-stat-icon">
            <FaFire />
          </div>

          <div>
            <h3>{totalCalories.toLocaleString()}</h3>
            <p>TOTAL CALORIES</p>
          </div>
        </div>

        <div className="tw-stat-card">
          <div className="tw-stat-icon">
            <FaClock />
          </div>

          <div>
            <h3>{totalDuration} min</h3>
            <p>TOTAL DURATION</p>
          </div>
        </div>
      </div>

      {/* WORKOUT LIST */}

      <div className="tw-list-container">
        <div className="tw-list-header">
          <div>
            <h2>ALL WORKOUT SCHEDULES</h2>
            <p>Manage your members' workout schedules.</p>
          </div>

          <div className="tw-search">
            <FaSearch />

            <input
              type="text"
              placeholder="Search workout or member..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="tw-empty">
            <FaDumbbell />
            <h3>Loading workouts...</h3>
            <p>Please wait while we fetch your workout schedules.</p>
          </div>
        ) : filteredWorkouts.length === 0 ? (
          /* EMPTY STATE */

          <div className="tw-empty">
            <FaDumbbell />

            <h3>No Workout Plans Found</h3>

            <p>
              {search
                ? "No workouts match your search."
                : "Create your first workout schedule."}
            </p>

            {!search && (
              <button
                className="tw-add-btn"
                onClick={handleAddWorkout}
                type="button"
              >
                <FaPlus /> CREATE FIRST WORKOUT
              </button>
            )}
          </div>
        ) : (
          /* WORKOUT CARDS */

          <div className="tw-grid">
            {filteredWorkouts.map((workout) => (
              <div className="tw-card" key={workout._id}>
                <div className="tw-card-top">
                  <div className="tw-card-icon">
                    <FaDumbbell />
                  </div>

                  <span
                    className={`tw-difficulty ${getStatusClass(workout.status)}`}
                  >
                    {workout.status || "Upcoming"}
                  </span>
                </div>

                <h3>{workout.title}</h3>

                {/* MEMBER */}

                <div className="tw-member">
                  <FaUser />
                  {getMemberName(workout)}
                </div>

                {/* WORKOUT DETAILS */}

                <div className="tw-card-info">
                  <span>
                    <FaCalendarAlt />
                    {formatDisplayDate(workout.workoutDate)}
                  </span>

                  <span>
                    <FaClock />
                    {workout.startTime} - {workout.endTime}
                  </span>

                  <span>
                    <FaClock />
                    {workout.durationMinutes} Minutes
                  </span>

                  <span>
                    <FaFire />
                    {workout.caloriesBurned || 0} Calories
                  </span>
                </div>

                {/* STATUS */}

                <div className="tw-form-group">
                  <label>WORKOUT STATUS</label>

                  <select
                    value={workout.status || "Upcoming"}
                    onChange={(e) =>
                      handleStatusChange(workout._id, e.target.value)
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ACTIONS */}

                <div className="tw-card-actions">
                  <button
                    className="tw-edit-btn"
                    type="button"
                    onClick={() => handleEditWorkout(workout)}
                  >
                    <FaEdit /> EDIT
                  </button>

                  <button
                    className="tw-delete-btn"
                    type="button"
                    onClick={() => handleDeleteWorkout(workout._id)}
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
        <div className="tw-modal-overlay">
          <div className="tw-modal">
            {/* MODAL HEADER */}

            <div className="tw-modal-header">
              <div>
                <span className="tw-label">WORKOUT SCHEDULER</span>

                <h2>{editingId ? "EDIT WORKOUT" : "CREATE WORKOUT"}</h2>
              </div>

              <button className="tw-close" type="button" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            {/* FORM */}

            <form onSubmit={handleSubmit}>
              <div className="tw-form-grid">
                {/* MEMBER */}

                <div className="tw-form-group">
                  <label>SELECT MEMBER *</label>

                  <select
                    name="memberId"
                    value={formData.memberId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select assigned member</option>

                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.fullName}
                      </option>
                    ))}
                  </select>

                  {members.length === 0 && (
                    <small>No assigned members found.</small>
                  )}
                </div>

                {/* WORKOUT TITLE */}

                <div className="tw-form-group">
                  <label>WORKOUT TITLE *</label>

                  <input
                    type="text"
                    name="workoutName"
                    value={formData.workoutName}
                    onChange={handleChange}
                    placeholder="e.g. Morning Fitness"
                    required
                  />
                </div>

                {/* WORKOUT DATE */}

                <div className="tw-form-group">
                  <label>WORKOUT DATE *</label>

                  <input
                    type="date"
                    name="workoutDate"
                    value={formData.workoutDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* START TIME */}

                <div className="tw-form-group">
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

                <div className="tw-form-group">
                  <label>END TIME *</label>

                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* DURATION */}

                <div className="tw-form-group">
                  <label>DURATION (MINUTES) *</label>

                  <input
                    type="number"
                    name="duration"
                    min="1"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 60"
                    required
                  />
                </div>

                {/* CALORIES */}

                <div className="tw-form-group">
                  <label>CALORIES BURNED</label>

                  <input
                    type="number"
                    name="caloriesBurned"
                    min="0"
                    value={formData.caloriesBurned}
                    onChange={handleChange}
                    placeholder="e.g. 300"
                  />
                </div>
              </div>

              {/* FORM ERROR */}

              {error && <div className="tw-alert error">{error}</div>}

              {/* MODAL ACTIONS */}

              <div className="tw-modal-actions">
                <button
                  type="button"
                  className="tw-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="tw-save-btn"
                  disabled={saving || members.length === 0}
                >
                  <FaSave />

                  {saving
                    ? "SAVING..."
                    : editingId
                      ? "UPDATE WORKOUT"
                      : "SAVE WORKOUT"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerWorkouts;
