import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaUsers,
  FaUserTie,
  FaIdCard,
  FaArrowUp,
  FaDumbbell,
  FaUserPlus,
  FaChartLine,
  FaCalendarCheck,
  FaEye,
  FaClipboardList,
} from "react-icons/fa";

import "./AdminDashboard.css";
import adminDashboardService from "../../services/admin/adminDashboardService";

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =================================
  // FETCH DASHBOARD DATA
  // =================================

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminDashboardService.getAdminDashboard();

      if (response.success) {
        setDashboard(response.data);
      } else {
        setError(response.message || "Failed to fetch dashboard.");
      }
    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(err.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // =================================
  // LOADING
  // =================================

  if (loading) {
    return (
      <main className="admin-dashboard">
        <div className="admin-loading">Loading dashboard...</div>
      </main>
    );
  }

  // =================================
  // ERROR
  // =================================

  if (error) {
    return (
      <main className="admin-dashboard">
        <div className="admin-error">
          <p>{error}</p>
          <button onClick={fetchDashboard}>Retry</button>
        </div>
      </main>
    );
  }

  if (!dashboard) return null;

  // =================================
  // API DATA
  // =================================

  const statsData = dashboard.stats || {};

  const membership = dashboard.membershipDistribution || {
    basic: 0,
    standard: 0,
    premium: 0,
  };

  const members = dashboard.recentMembers || [];

  // =================================
  // MEMBERSHIP TOTAL
  // =================================

  const totalMemberships =
    Number(membership.basic || 0) +
    Number(membership.standard || 0) +
    Number(membership.premium || 0);

  // =================================
  // STATISTICS
  // =================================

  const stats = [
    {
      title: "TOTAL MEMBERS",
      value: statsData.totalMembers ?? 0,
      icon: <FaUsers />,
      description: "Registered gym members",
    },
    {
      title: "TOTAL TRAINERS",
      value: statsData.totalTrainers ?? 0,
      icon: <FaUserTie />,
      description: "Available gym trainers",
    },
    {
      title: "ACTIVE MEMBERSHIPS",
      value: statsData.activeMemberships ?? 0,
      icon: <FaIdCard />,
      description: "Currently active members",
    },
    {
      title: "TOTAL MEMBERSHIPS",
      value: totalMemberships,
      icon: <FaClipboardList />,
      description: "Members assigned to a listed plan",
    },
  ];

  // =================================
  // MEMBERSHIP DISTRIBUTION
  // =================================

  const basicPercentage = totalMemberships
    ? (Number(membership.basic || 0) / totalMemberships) * 100
    : 0;

  const standardPercentage = totalMemberships
    ? (Number(membership.standard || 0) / totalMemberships) * 100
    : 0;

  const premiumPercentage = totalMemberships
    ? (Number(membership.premium || 0) / totalMemberships) * 100
    : 0;

  // =================================
  // HELPERS
  // =================================

  const getMembershipName = (member) => {
    if (member.membershipId && typeof member.membershipId === "object") {
      return member.membershipId.name || member.membershipId.planName || "-";
    }

    return member.plan || member.membershipPlan || "-";
  };

  const getMemberStatus = (member) => {
    return member.membershipStatus || member.status || "Pending";
  };

  const getJoiningDate = (member) => {
    return member.joiningDate || member.createdAt || null;
  };

  const formatDate = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) {
      return "-";
    }

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =================================
  // RENDER
  // =================================

  return (
    <main className="admin-dashboard">
      {/* DASHBOARD HEADER */}

      <section className="admin-header">
        <div>
          <span className="admin-label">STRONGER FITNESS ADMIN PANEL</span>

          <h1>Dashboard Overview</h1>

          <p>
            Welcome back, Administrator! Here's what's happening at your fitness
            center.
          </p>
        </div>

        <div className="admin-header-icon">
          <FaDumbbell />
        </div>
      </section>

      {/* STATISTICS */}

      <section className="admin-stats">
        {stats.map((stat) => (
          <div className="admin-stat-card" key={stat.title}>
            <div className="admin-stat-top">
              <span>{stat.title}</span>

              <div className="admin-stat-icon">{stat.icon}</div>
            </div>

            <h2>{stat.value}</h2>

            <p>
              <FaArrowUp /> {stat.description}
            </p>
          </div>
        ))}
      </section>

      {/* QUICK ACTIONS */}

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Manage your fitness center easily.</p>
          </div>
        </div>

        <div className="admin-quick-actions">
          <Link to="/admin/manage-users">
            <FaUserPlus />
            <span>Add Member</span>
          </Link>

          <Link to="/admin/trainers">
            <FaUserTie />
            <span>Manage Trainers</span>
          </Link>

          <Link to="/admin/membership">
            <FaIdCard />
            <span>Membership Plans</span>
          </Link>

          <Link to="/admin/manage-programs">
            <FaDumbbell />
            <span>Manage Programs</span>
          </Link>

          <Link to="/admin/attendance">
            <FaCalendarCheck />
            <span>Attendance</span>
          </Link>
        </div>
      </section>

      {/* MEMBERSHIP OVERVIEW */}

      <section className="admin-middle-grid">
        <div className="admin-panel membership-panel">
          <div className="admin-section-heading">
            <div>
              <h2>Membership Overview</h2>
              <p>Current membership distribution</p>
            </div>
          </div>

          <div className="membership-chart">
            <div
              className="chart-circle"
              style={{
                background: totalMemberships
                  ? `conic-gradient(
                      var(--accent) 0% ${basicPercentage}%,
                      #ffad55 ${basicPercentage}% ${
                        basicPercentage + standardPercentage
                      }%,
                      #ff5100 ${basicPercentage + standardPercentage}% 100%
                    )`
                  : "#292929",
              }}
            >
              <div>
                <h2>{totalMemberships}</h2>
                <span>TOTAL MEMBERSHIPS</span>
              </div>
            </div>
          </div>

          <div className="membership-legend">
            <div>
              <span className="legend-dot basic"></span>
              <span>Basic</span>
              <strong>{membership.basic ?? 0}</strong>
            </div>

            <div>
              <span className="legend-dot standard"></span>
              <span>Standard</span>
              <strong>{membership.standard ?? 0}</strong>
            </div>

            <div>
              <span className="legend-dot premium"></span>
              <span>Premium</span>
              <strong>{membership.premium ?? 0}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* RECENT MEMBERS */}

      <section className="admin-panel recent-members">
        <div className="admin-section-heading">
          <div>
            <h2>Recent Members</h2>
            <p>Recently registered gym members.</p>
          </div>

          <Link to="/admin/members" className="admin-view-all">
            View All <FaEye />
          </Link>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>MEMBER</th>
                <th>MEMBERSHIP</th>
                <th>JOINING DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {members.length > 0 ? (
                members.map((member) => {
                  const memberName =
                    member.fullName || member.name || "Unknown";

                  const membershipName = getMembershipName(member);
                  const joiningDate = getJoiningDate(member);
                  const status = getMemberStatus(member);

                  return (
                    <tr key={member._id || member.id}>
                      <td>
                        <div className="member-info">
                          <div className="member-avatar">
                            {memberName.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{memberName}</strong>
                            <small>{member.email || "-"}</small>
                          </div>
                        </div>
                      </td>

                      <td>{membershipName}</td>

                      <td>{formatDate(joiningDate)}</td>

                      <td>
                        <span
                          className={`member-status ${String(
                            status,
                          ).toLowerCase()}`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    No recent members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="admin-footer">
        © {new Date().getFullYear()} STRONGER FITNESS. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
};

export default AdminDashboard;
