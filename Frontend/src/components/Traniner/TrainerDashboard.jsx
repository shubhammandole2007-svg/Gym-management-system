import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";

import {
  FaUsers,
  FaDumbbell,
  FaCalendarAlt,
  FaClipboardList,
  FaArrowUp,
  FaArrowRight,
  FaClock,
  FaCheckCircle,
  FaFire,
  FaUserCheck,
  FaChartLine,
  FaClipboardCheck,
} from "react-icons/fa";

import { getTrainerDashboard } from "../../services/trainer/trainerDashboardService";

import "./TrainerDashboard.css";

// =================================
// DATE HELPERS
// =================================

const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatWorkoutDate = (date) => {
  if (!date) return "Date not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not specified";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatWorkoutTime = (time) => {
  if (!time) return "Time not specified";

  if (/^\d{1,2}:\d{2}(\s?(AM|PM))?$/i.test(time)) {
    return time;
  }

  const date = new Date(time);

  if (Number.isNaN(date.getTime())) {
    return time;
  }

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// =================================
// TRAINER DASHBOARD
// =================================

const TrainerDashboard = () => {
  const [members, setMembers] = useState([]);
  const [workouts, setWorkouts] = useState([]);

  const [dashboardStats, setDashboardStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    inactiveMembers: 0,
    totalSessions: 0,
    completedSessions: 0,
    completedSessionPercentage: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =================================
  // FETCH DASHBOARD
  // =================================

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTrainerDashboard();

      console.log("Trainer Dashboard Response:", response);

      if (response.success) {
        const fetchedMembers = response.members || [];
        const fetchedWorkouts = response.workouts || [];

        setMembers(fetchedMembers);
        setWorkouts(fetchedWorkouts);

        setDashboardStats({
          totalMembers: response.stats?.totalMembers ?? fetchedMembers.length,

          activeMembers:
            response.stats?.activeMembers ??
            fetchedMembers.filter(
              (member) =>
                (
                  member.status ||
                  member.membershipStatus ||
                  ""
                ).toLowerCase() === "active",
            ).length,

          inactiveMembers:
            response.stats?.inactiveMembers ??
            fetchedMembers.filter(
              (member) =>
                (
                  member.status ||
                  member.membershipStatus ||
                  ""
                ).toLowerCase() !== "active",
            ).length,

          totalSessions:
            response.stats?.totalSessions ?? fetchedWorkouts.length,

          completedSessions:
            response.stats?.completedSessions ??
            fetchedWorkouts.filter(
              (workout) => (workout.status || "").toLowerCase() === "completed",
            ).length,

          completedSessionPercentage:
            response.stats?.completedSessionPercentage ?? 0,
        });
      } else {
        setError(response.message || "Unable to load dashboard");
      }
    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.response?.data?.message || "Failed to load trainer dashboard",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // =================================
  // UPCOMING WORKOUTS
  // TODAY + FUTURE
  // =================================

  const upcomingWorkouts = useMemo(() => {
    const today = getLocalDateString(new Date());

    return workouts
      .filter((workout) => {
        if (!workout.workoutDate) return false;

        const workoutDate = new Date(workout.workoutDate);

        if (Number.isNaN(workoutDate.getTime())) return false;

        const date = getLocalDateString(workoutDate);
        const status = (workout.status || "").toLowerCase();

        return (
          date >= today && (status === "upcoming" || status === "scheduled")
        );
      })
      .sort((a, b) => {
        const dateA = new Date(a.workoutDate);
        const dateB = new Date(b.workoutDate);

        if (dateA.getTime() !== dateB.getTime()) {
          return dateA.getTime() - dateB.getTime();
        }

        return (a.startTime || "").localeCompare(b.startTime || "");
      });
  }, [workouts]);

  // =================================
  // COMPLETED WORKOUTS
  // MOST RECENT FIRST
  // =================================

  const completedWorkouts = useMemo(() => {
    return workouts
      .filter((workout) => (workout.status || "").toLowerCase() === "completed")
      .sort((a, b) => {
        const dateA = new Date(a.workoutDate || 0);
        const dateB = new Date(b.workoutDate || 0);

        if (dateA.getTime() !== dateB.getTime()) {
          return dateB.getTime() - dateA.getTime();
        }

        return (b.startTime || "").localeCompare(a.startTime || "");
      });
  }, [workouts]);

  // =================================
  // DASHBOARD STATISTICS
  // =================================

  const stats = [
    {
      title: "MY MEMBERS",
      value: dashboardStats.totalMembers,
      change: `${dashboardStats.activeMembers} active members`,
      icon: <FaUsers />,
    },
    {
      title: "INACTIVE MEMBERS",
      value: dashboardStats.inactiveMembers,
      change: "Membership inactive",
      icon: <FaUserCheck />,
    },
    {
      title: "UPCOMING WORKOUTS",
      value: upcomingWorkouts.length,
      change: "Today and future sessions",
      icon: <FaCalendarAlt />,
    },
    {
      title: "COMPLETED",
      value: `${dashboardStats.completedSessionPercentage}%`,
      change: `${dashboardStats.completedSessions} completed workouts`,
      icon: <FaChartLine />,
    },
  ];

  // =================================
  // WORKOUT NAME
  // =================================

  const getWorkoutName = (workout) => {
    return (
      workout.workoutName ||
      workout.name ||
      workout.title ||
      workout.workoutType ||
      workout.type ||
      workout.sessionType ||
      "Training Workout"
    );
  };

  // =================================
  // MEMBER NAME
  // =================================

  const getWorkoutMemberName = (workout) => {
    const member = workout.userId;

    if (!member) return "Member not assigned";

    if (typeof member === "string") {
      return (
        members.find((item) => item._id === member)?.name || "Assigned Member"
      );
    }

    return member.fullName || member.name || "Unknown Member";
  };

  // =================================
  // WORKOUT STATUS
  // =================================

  const getWorkoutStatus = (workout) => {
    return workout.status || "Upcoming";
  };

  // =================================
  // REUSABLE WORKOUT LIST
  // =================================

  const renderWorkoutList = (workoutList, emptyMessage) => {
    if (loading) {
      return <p className="empty-table">Loading workouts...</p>;
    }

    if (error) {
      return <p className="empty-table">{error}</p>;
    }

    if (workoutList.length === 0) {
      return <p className="empty-table">{emptyMessage}</p>;
    }

    return workoutList.slice(0, 6).map((workout) => {
      const status = getWorkoutStatus(workout);
      const isCompleted = status.toLowerCase() === "completed";

      return (
        <div className="trainer-session-item" key={workout._id}>
          <div className="session-time">
            <FaClock />

            <span>
              {formatWorkoutDate(workout.workoutDate)}
              <br />
              {formatWorkoutTime(workout.startTime)}
            </span>
          </div>

          <div className="session-details">
            <h3>{getWorkoutMemberName(workout)}</h3>
            <p>{getWorkoutName(workout)}</p>
          </div>

          <span
            className={`session-status ${
              isCompleted ? "completed" : "upcoming"
            }`}
          >
            {status}
          </span>
        </div>
      );
    });
  };

  // =================================
  // RENDER
  // =================================

  return (
    <main className="trainer-dashboard">
      {/* WELCOME SECTION */}

      <section className="trainer-welcome">
        <div>
          <span className="trainer-label">
            <FaFire /> TRAINER PANEL
          </span>

          <h1>
            WELCOME BACK,
            <br />
            <span>TRAINER!</span>
          </h1>

          <p>
            Manage your members, monitor their progress and make every training
            session count.
          </p>
        </div>

        <div className="trainer-welcome-icon">
          <FaDumbbell />
        </div>
      </section>

      {/* STATISTICS */}

      <section className="trainer-stats">
        {stats.map((stat, index) => (
          <article className="trainer-stat-card" key={index}>
            <div className="trainer-stat-top">
              <span>{stat.title}</span>
              <div className="trainer-stat-icon">{stat.icon}</div>
            </div>

            <h2>{stat.value}</h2>

            <p>
              <FaArrowUp /> {stat.change}
            </p>
          </article>
        ))}
      </section>

      {/* MAIN DASHBOARD GRID */}

      <section className="trainer-dashboard-grid">
        {/* LEFT COLUMN: UPCOMING + COMPLETED */}

        <div className="trainer-dashboard-workouts">
          {/* UPCOMING WORKOUTS */}

          <div className="trainer-panel trainer-sessions">
            <div className="trainer-panel-heading">
              <div>
                <span className="trainer-label">YOUR SCHEDULE</span>
                <h2>Upcoming Workouts</h2>
              </div>

              <Link to="/trainer/workouts">
                View All <FaArrowRight />
              </Link>
            </div>

            <div className="trainer-session-list">
              {renderWorkoutList(
                upcomingWorkouts,
                "No upcoming workouts scheduled.",
              )}
            </div>
          </div>

          {/* COMPLETED WORKOUTS BELOW UPCOMING */}

          <div className="trainer-panel trainer-sessions trainer-completed-sessions">
            <div className="trainer-panel-heading">
              <div>
                <span className="trainer-label">YOUR PROGRESS</span>
                <h2>Completed Workouts</h2>
              </div>

              <Link to="/trainer/workouts">
                View All <FaArrowRight />
              </Link>
            </div>

            <div className="trainer-session-list">
              {renderWorkoutList(
                completedWorkouts,
                "No completed workouts yet.",
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: QUICK ACTIONS */}

        <div className="trainer-panel trainer-quick-actions">
          <div className="trainer-panel-heading">
            <div>
              <span className="trainer-label">GET STARTED</span>
              <h2>Quick Actions</h2>
            </div>
          </div>

          <Link to="/trainer/members" className="trainer-action">
            <span>
              <FaUsers />
            </span>

            <div>
              <h3>My Members</h3>
              <p>Manage assigned members</p>
            </div>

            <FaArrowRight />
          </Link>

          <Link to="/trainer/workouts" className="trainer-action">
            <span>
              <FaDumbbell />
            </span>

            <div>
              <h3>Workout Plans</h3>
              <p>Create and manage workouts</p>
            </div>

            <FaArrowRight />
          </Link>

          <Link to="/trainer/attendance" className="trainer-action">
            <span>
              <FaClipboardCheck />
            </span>

            <div>
              <h3>Attendance</h3>
              <p>Manage member attendance</p>
            </div>

            <FaArrowRight />
          </Link>

          <Link to="/trainer/schedule" className="trainer-action">
            <span>
              <FaCalendarAlt />
            </span>

            <div>
              <h3>Schedule</h3>
              <p>Manage training schedules</p>
            </div>

            <FaArrowRight />
          </Link>

          <Link to="/trainer/diet-manage" className="trainer-action">
            <span>
              <FaFire />
            </span>

            <div>
              <h3>Diet & Supplements</h3>
              <p>Manage member nutrition</p>
            </div>

            <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* ASSIGNED MEMBERS */}

      <section className="trainer-panel trainer-members">
        <div className="trainer-panel-heading">
          <div>
            <span className="trainer-label">YOUR CLIENTS</span>
            <h2>Assigned Members</h2>
          </div>

          <Link to="/trainer/members">
            View All Members <FaArrowRight />
          </Link>
        </div>

        <div className="trainer-member-table-wrapper">
          <table className="trainer-member-table">
            <thead>
              <tr>
                <th>MEMBER</th>
                <th>FITNESS GOAL</th>
                <th>PROGRAM</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="empty-table">
                    Loading assigned members...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="4" className="empty-table">
                    {error}
                    <br />

                    <button className="retry-btn" onClick={fetchDashboard}>
                      Try Again
                    </button>
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-table">
                    No members assigned to you yet.
                  </td>
                </tr>
              ) : (
                members.slice(0, 5).map((member) => {
                  const memberName =
                    member.name || member.fullName || "Unknown Member";

                  const memberStatus =
                    member.status || member.membershipStatus || "Inactive";

                  const isActive = memberStatus.toLowerCase() === "active";

                  return (
                    <tr key={member._id}>
                      <td>
                        <div className="trainer-member-info">
                          <img
                            src={
                              member.image ||
                              member.profileImage ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                memberName,
                              )}&background=ff851b&color=000`
                            }
                            alt={memberName}
                          />

                          <strong>{memberName}</strong>
                        </div>
                      </td>

                      <td>
                        {member.goal || member.fitnessGoal || "Not Specified"}
                      </td>

                      <td>{member.program || "Not Assigned"}</td>

                      <td>
                        <span
                          className={
                            isActive ? "member-active" : "member-inactive"
                          }
                        >
                          {isActive ? (
                            <>
                              <FaCheckCircle /> Active
                            </>
                          ) : (
                            "Inactive"
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* BOTTOM SECTION */}

      <section className="trainer-bottom-grid">
        {/* MEMBER OVERVIEW */}

        <div className="trainer-panel trainer-performance">
          <div className="trainer-panel-heading">
            <div>
              <span className="trainer-label">YOUR PERFORMANCE</span>
              <h2>Member Overview</h2>
            </div>
          </div>

          <div className="performance-content">
            <div className="performance-circle">
              <div>
                <h2>{dashboardStats.totalMembers}</h2>
                <span>MEMBERS</span>
              </div>
            </div>

            <div className="performance-details">
              <h3>Keep Going!</h3>

              <p>
                You currently manage {dashboardStats.totalMembers} members. Keep
                motivating them and maintaining consistent training schedules.
              </p>

              <span>
                <FaUserCheck />
                {dashboardStats.activeMembers} Active Members
              </span>
            </div>
          </div>
        </div>

        {/* DAILY MOTIVATION */}

        <div className="trainer-panel trainer-motivation">
          <FaFire />

          <span className="trainer-label">DAILY MOTIVATION</span>

          <h2>
            PUSH YOUR
            <br />
            <span>LIMITS.</span>
          </h2>

          <p>
            Great trainers don't just build stronger bodies. They build stronger
            mindsets.
          </p>
        </div>
      </section>
    </main>
  );
};

export default TrainerDashboard;
