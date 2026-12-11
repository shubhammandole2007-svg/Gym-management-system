import React, { useEffect, useState } from "react";
import {
  FaDumbbell,
  FaCalendarAlt,
  FaClock,
  FaTrash,
  FaCheckCircle,
  FaUsers,
} from "react-icons/fa";

import userService from "../../services/user/userService";
import workoutService from "../../services/workoutService";

import "./manageWorkouts.css";

const ManageWorkouts = () => {
  const [users, setUsers] = useState([]);
  const [workouts, setWorkouts] = useState([]);

  const [form, setForm] = useState({
    userId: "",
    title: "",
    workoutDate: "",
    startTime: "",
    endTime: "",
    durationMinutes: 60,
    caloriesBurned: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH MEMBERS
  const fetchUsers = async () => {
    try {
      const response = await userService.getAllUsers("", "All");
      setUsers(response.users || []);
    } catch (err) {
      setError("Unable to load members.");
    }
  };

  // FETCH WORKOUTS
  const fetchWorkouts = async () => {
    try {
      const response = await workoutService.getAllWorkouts();
      setWorkouts(response.workouts || []);
    } catch (err) {
      setError("Unable to load workouts.");
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchWorkouts();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // CREATE WORKOUT SESSION
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await workoutService.createWorkout({
        ...form,
        durationMinutes: Number(form.durationMinutes),
        caloriesBurned: Number(form.caloriesBurned),
      });

      setSuccess("Workout session created successfully!");

      setForm({
        userId: "",
        title: "",
        workoutDate: "",
        startTime: "",
        endTime: "",
        durationMinutes: 60,
        caloriesBurned: 0,
      });

      await fetchWorkouts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create workout session.",
      );
    } finally {
      setLoading(false);
    }
  };

  // UPDATE STATUS
  const handleStatus = async (id, status) => {
    try {
      await workoutService.updateWorkoutStatus(id, status);
      await fetchWorkouts();
      setSuccess("Workout status updated!");
    } catch (err) {
      setError("Unable to update workout status.");
    }
  };

  // DELETE WORKOUT
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this workout session?")) return;

    try {
      await workoutService.deleteWorkout(id);
      await fetchWorkouts();
      setSuccess("Workout deleted successfully!");
    } catch (err) {
      setError("Unable to delete workout.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN");
  };

  return (
    <div className="manage-workouts-page">
      <div className="manage-workouts-header">
        <div>
          <span>ADMINISTRATION</span>
          <h1>Manage Workout Sessions</h1>
          <p>Create and manage member workout schedules.</p>
        </div>
      </div>

      {error && <div className="workout-message error">{error}</div>}
      {success && <div className="workout-message success">{success}</div>}

      {/* CREATE WORKOUT FORM */}
      <div className="workout-form-card">
        <h2>
          <FaDumbbell /> Schedule New Workout
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="workout-form-grid">
            <div className="workout-form-group">
              <label>Select Member</label>

              <select
                name="userId"
                value={form.userId}
                onChange={handleChange}
                required
              >
                <option value="">Choose Member</option>

                {users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.fullName} - {user.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="workout-form-group">
              <label>Workout Name</label>

              <select
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              >
                <option value="">Choose Workout</option>
                <option value="Chest Workout">Chest Workout</option>
                <option value="Back Workout">Back Workout</option>
                <option value="Leg Workout">Leg Workout</option>
                <option value="Shoulder Workout">Shoulder Workout</option>
                <option value="Arm Workout">Arm Workout</option>
                <option value="Full Body Workout">Full Body Workout</option>
                <option value="Cardio Workout">Cardio Workout</option>
                <option value="Abs Workout">Abs Workout</option>
              </select>
            </div>

            <div className="workout-form-group">
              <label>Workout Date</label>

              <input
                type="date"
                name="workoutDate"
                value={form.workoutDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="workout-form-group">
              <label>Start Time</label>

              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="workout-form-group">
              <label>End Time</label>

              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="workout-form-group">
              <label>Duration (Minutes)</label>

              <input
                type="number"
                name="durationMinutes"
                min="1"
                value={form.durationMinutes}
                onChange={handleChange}
                required
              />
            </div>

            <div className="workout-form-group">
              <label>Estimated Calories</label>

              <input
                type="number"
                name="caloriesBurned"
                min="0"
                value={form.caloriesBurned}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="create-workout-btn"
            disabled={loading}
          >
            <FaCalendarAlt />
            {loading ? "Creating..." : "Create Workout Session"}
          </button>
        </form>
      </div>

      {/* WORKOUT LIST */}
      <div className="workout-list-card">
        <h2>
          <FaUsers /> Scheduled Workouts
        </h2>

        <div className="workout-table-scroll">
          <table className="workout-admin-table">
            <thead>
              <tr>
                <th>MEMBER</th>
                <th>WORKOUT</th>
                <th>DATE</th>
                <th>TIME</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {workouts.length === 0 ? (
                <tr>
                  <td colSpan="6">No workout sessions found.</td>
                </tr>
              ) : (
                workouts.map((workout) => (
                  <tr key={workout._id}>
                    <td>{workout.userId?.fullName || "Member"}</td>

                    <td>{workout.title}</td>

                    <td>{formatDate(workout.workoutDate)}</td>

                    <td>
                      {workout.startTime} - {workout.endTime}
                    </td>

                    <td>
                      <span
                        className={`workout-status ${workout.status?.toLowerCase()}`}
                      >
                        {workout.status}
                      </span>
                    </td>

                    <td>
                      <div className="workout-actions">
                        {workout.status === "Upcoming" && (
                          <button
                            title="Mark Completed"
                            onClick={() =>
                              handleStatus(workout._id, "Completed")
                            }
                          >
                            <FaCheckCircle />
                          </button>
                        )}

                        <button
                          title="Delete Workout"
                          onClick={() => handleDelete(workout._id)}
                          className="delete-workout-btn"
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
    </div>
  );
};

export default ManageWorkouts;
