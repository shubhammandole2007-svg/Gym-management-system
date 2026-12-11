import React, { useEffect, useState, useCallback } from "react";

import {
  FaDumbbell,
  FaFire,
  FaCalendarCheck,
  FaClock,
  FaTrophy,
  FaCheckCircle,
  FaUserTie,
  FaBullseye,
  FaRunning,
  FaEnvelope,
  FaPhone,
  FaExclamationCircle,
  FaRedo,
  FaCrown,
  FaSync,
  FaHeartbeat,
} from "react-icons/fa";

import "./UserDashboard.css";
import userDashboardService from "../../services/user/userDashboardService";

const UserDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH DASHBOARD
  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await userDashboardService.getUserDashboard();

      // Supports Axios response and direct API response
      const result =
        response?.data?.data ||
        response?.data ||
        response?.data?.data?.data ||
        null;

      setDashboard(result);
    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // FORMAT TIME
  const formatTime = (time) => {
    if (!time) return "Time not specified";
    return time;
  };

  // LOADING
  if (loading) {
    return (
      <div className="user-dashboard-loading">
        <div className="dashboard-spinner"></div>
        <h3>Loading Your Dashboard</h3>
        <p>Preparing your fitness overview...</p>
      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div className="dashboard-error-container">
        <FaExclamationCircle />
        <h2>Unable to Load Dashboard</h2>
        <p>{error}</p>

        <button onClick={fetchDashboard}>
          <FaRedo /> Try Again
        </button>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="dashboard-error-container">
        <h2>No Dashboard Data</h2>
        <p>Please try again later.</p>

        <button onClick={fetchDashboard}>Refresh</button>
      </div>
    );
  }

  // DASHBOARD DATA
  const user = dashboard.user || {};

  const membership = dashboard.membership || null;

  const trainer = dashboard.trainer || null;

  const stats = dashboard.stats || {};

  const progress = dashboard.progress || {};

  const workouts = Array.isArray(dashboard.workouts) ? dashboard.workouts : [];

  const activities = Array.isArray(dashboard.activities)
    ? dashboard.activities
    : [];

  // MEMBERSHIP STATUS
  const membershipActive =
    membership?.status === "Active" &&
    (!membership?.expiryDate || new Date(membership.expiryDate) >= new Date());

  // STATISTICS
  const statCards = [
    {
      title: "WORKOUTS COMPLETED",
      value: stats.workoutsCompleted ?? 0,
      subtitle: "This month",
      icon: <FaDumbbell />,
    },
    {
      title: "TOTAL ATTENDANCE",
      value: `${stats.totalAttendance ?? 0} Days`,
      subtitle: "This month",
      icon: <FaCalendarCheck />,
    },
    {
      title: "WORKOUT HOURS",
      value: `${stats.workoutHours ?? 0} Hrs`,
      subtitle: "This month",
      icon: <FaClock />,
    },
    {
      title: "CALORIES BURNED",
      value: Number(stats.caloriesBurned ?? 0).toLocaleString("en-IN"),
      subtitle: "Estimated calories",
      icon: <FaFire />,
    },
  ];

  const progressPercentage = Math.min(
    Math.max(Number(progress.percentage) || 0, 0),
    100,
  );

  const getWorkoutStatus = (status) => (status || "Upcoming").toLowerCase();

  return (
    <main className="user-dashboard">
      {/* HEADER */}
      <section className="user-welcome">
        <div className="user-welcome-content">
          <span className="user-label">STRONGER FITNESS MEMBER AREA</span>

          <h1>
            Welcome Back,
            <span> {user.name || user.fullName || "Member"}!</span>
          </h1>

          <p>
            Every workout brings you closer to your goals. Stay consistent, stay
            strong and keep pushing!
          </p>

          <div className="user-goal">
            <FaBullseye />

            <span>Your Fitness Goal:</span>

            <strong>{user.goal || "General Fitness"}</strong>
          </div>

          <div className="user-goal">
            <FaHeartbeat />

            <span>Fitness Level:</span>

            <strong>{user.fitnessLevel || "Beginner"}</strong>
          </div>
        </div>

        <div className="user-welcome-icon">
          <FaDumbbell />
        </div>
      </section>

      {/* MEMBERSHIP */}
      <section className="user-membership-card">
        <div className="membership-card-top">
          <div>
            <span className="user-label">YOUR MEMBERSHIP</span>

            <h2>{membership?.planName || "NO MEMBERSHIP"} PLAN</h2>
          </div>

          <span
            className={`membership-active ${
              membershipActive ? "" : "membership-expired"
            }`}
          >
            <FaCheckCircle />

            {membershipActive ? "Active" : "Inactive"}
          </span>
        </div>

        <div className="membership-card-details">
          <div>
            <span>MEMBER NAME</span>

            <strong>{user.name || "N/A"}</strong>
          </div>

          <div>
            <span>JOINING DATE</span>

            <strong>
              {formatDate(membership?.joiningDate || user.joiningDate)}
            </strong>
          </div>

          <div>
            <span>EXPIRY DATE</span>
            <strong>{formatDate(membership?.expiryDate)}</strong>
          </div>

          <div>
            <span>MEMBERSHIP PRICE</span>

            <strong>
              {membership?.price != null ? `₹${membership.price}` : "N/A"}
            </strong>
          </div>
        </div>

        <div className="membership-card-bottom">
          <span>MEMBERSHIP STATUS: {membership?.status || "Not Assigned"}</span>

          <FaCrown />
        </div>
      </section>

      {/* ASSIGNED PROGRAM */}
      <section className="user-panel">
        <div className="user-section-heading">
          <div>
            <h2>Your Workout Program</h2>
            <p>Your currently assigned fitness program.</p>
          </div>

          <FaDumbbell className="user-heading-icon" />
        </div>

        <div className="trainer-details">
          <div>
            <FaDumbbell />

            <span>{user.program || "No Workout Program Assigned"}</span>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="user-stats">
        {statCards.map((stat) => (
          <div className="user-stat-card" key={stat.title}>
            <div className="user-stat-top">
              <span>{stat.title}</span>

              <div className="user-stat-icon">{stat.icon}</div>
            </div>

            <h2>{stat.value}</h2>

            <p>{stat.subtitle}</p>
          </div>
        ))}
      </section>

      {/* PROGRESS AND TRAINER */}
      <section className="user-main-grid">
        {/* PROGRESS */}
        <div className="user-panel">
          <div className="user-section-heading">
            <div>
              <h2>Workout Progress</h2>
              <p>Track your monthly fitness journey.</p>
            </div>

            <FaTrophy className="user-heading-icon" />
          </div>

          <div className="progress-info">
            <div>
              <span>Monthly Workout Goal</span>

              <strong>
                {progress.completed ?? 0} / {progress.goal ?? 24} Workouts
              </strong>
            </div>

            <span className="progress-percent">{progressPercentage}%</span>
          </div>

          <div className="progress-bar">
            <div
              style={{
                width: `${progressPercentage}%`,
              }}
            />
          </div>

          <div className="progress-footer">
            <span>{progress.remaining ?? 0} workouts remaining</span>

            <span>Goal: {progress.goal ?? 24} workouts</span>
          </div>

          <div className="fitness-achievement">
            <FaTrophy />

            <div>
              <strong>
                {progressPercentage >= 100 ? "Goal Achieved!" : "Keep Going!"}
              </strong>

              <p>Stay consistent and achieve your fitness goals.</p>
            </div>
          </div>
        </div>

        {/* TRAINER */}
        <div className="user-panel trainer-panel">
          <div className="user-section-heading">
            <div>
              <h2>Your Personal Trainer</h2>
              <p>Your fitness partner.</p>
            </div>

            <FaUserTie className="user-heading-icon" />
          </div>

          {trainer ? (
            <>
              <div className="trainer-profile">
                <div className="trainer-avatar">
                  <FaUserTie />
                </div>

                <h3>{trainer.name || "Trainer"}</h3>

                <span>Certified Fitness Trainer</span>
              </div>

              <div className="trainer-details">
                <div>
                  <FaDumbbell />

                  <span>{trainer.specialization || "Fitness Training"}</span>
                </div>

                {trainer.email && (
                  <div>
                    <FaEnvelope />
                    <span>{trainer.email}</span>
                  </div>
                )}

                {trainer.phone && (
                  <div>
                    <FaPhone />
                    <span>{trainer.phone}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="no-trainer">
              <FaUserTie />

              <h3>No Trainer Assigned</h3>

              <p>
                Your personal trainer details will appear here once assigned.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* WORKOUT SCHEDULE */}
      <section className="user-panel user-workout-panel">
        <div className="user-section-heading">
          <div>
            <h2>Workout Schedule</h2>
            <p>Your planned workout sessions.</p>
          </div>

          <FaCalendarCheck className="user-heading-icon" />
        </div>

        {workouts.length > 0 ? (
          <div className="workout-list">
            {workouts.map((workout) => (
              <div className="workout-item" key={workout._id}>
                <div className="workout-date">
                  <span>
                    {workout.date
                      ? new Date(workout.date)
                          .toLocaleDateString("en-US", {
                            weekday: "short",
                          })
                          .toUpperCase()
                      : "N/A"}
                  </span>

                  <strong>
                    {workout.date ? new Date(workout.date).getDate() : "-"}
                  </strong>
                </div>

                <div className="workout-details">
                  <h3>{workout.title || "Workout Session"}</h3>

                  <span>
                    <FaClock />

                    {formatTime(workout.startTime)}
                    {" - "}
                    {formatTime(workout.endTime)}
                  </span>

                  {workout.duration != null && (
                    <p>{workout.duration} minutes</p>
                  )}
                </div>

                <span
                  className={`workout-status ${getWorkoutStatus(
                    workout.status,
                  )}`}
                >
                  {workout.status || "Upcoming"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-dashboard">
            <FaCalendarCheck />

            <h3>No Workout Sessions</h3>

            <p>
              Your workout sessions will appear here once your administrator
              schedules them.
            </p>
          </div>
        )}
      </section>

      {/* FITNESS TIPS */}
      <section className="user-tips">
        <div className="tips-icon">
          <FaRunning />
        </div>

        <div>
          <span>DAILY FITNESS MOTIVATION</span>

          <h2>Don't stop when you're tired. Stop when you're done.</h2>

          <p>Consistency is the key to achieving your fitness goals.</p>
        </div>
      </section>

      {/* REFRESH */}
      <div className="dashboard-refresh">
        <button onClick={fetchDashboard} disabled={loading}>
          <FaSync /> Refresh Dashboard
        </button>
      </div>

      {/* FOOTER */}
      <footer className="user-dashboard-footer">
        © 2026 STRONGER FITNESS. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
};

export default UserDashboard;
