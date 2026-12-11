import React, { useEffect, useState, useCallback } from "react";

import {
  FaCalendarCheck,
  FaUsers,
  FaUserCheck,
  FaClock,
  FaSearch,
  FaSync,
  FaEdit,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationCircle,
} from "react-icons/fa";

import attendanceService from "../../services/admin/attendaceService";
import userService from "../../services/user/userService";

import "./attendance.css";

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [users, setUsers] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    userId: "",
    attendanceDate: new Date().toISOString().slice(0, 10),
    status: "Present",
    notes: "",
  });

  // FETCH DATA
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const filters = {};

      if (statusFilter !== "All") {
        filters.status = statusFilter;
      }

      const [attendanceData, userData, statsData] = await Promise.all([
        attendanceService.getAllAttendance(filters),
        userService.getAllUsers(),
        attendanceService.getAttendanceStats(),
      ]);

      const attendanceList =
        attendanceData.attendance ||
        attendanceData.data?.attendance ||
        attendanceData.data ||
        [];

      const userList = userData.users || userData.data?.users || [];

      setAttendance(Array.isArray(attendanceList) ? attendanceList : []);

      setUsers(Array.isArray(userList) ? userList : []);

      const result = statsData.stats || statsData.data?.stats || {};

      setStats({
        total: result.total ?? result.totalAttendance ?? 0,
        present: result.present ?? result.presentCount ?? 0,
        absent: result.absent ?? result.absentCount ?? 0,
        late: result.late ?? result.lateCount ?? 0,
      });
    } catch (err) {
      console.error("Attendance Fetch Error:", err);

      setError(
        err.response?.data?.message || "Unable to load attendance data.",
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // FORM CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setFormData({
      userId: "",
      attendanceDate: new Date().toISOString().slice(0, 10),
      status: "Present",
      notes: "",
    });

    setEditingId(null);
    setError("");
  };

  // MARK / UPDATE ATTENDANCE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.userId || !formData.attendanceDate || !formData.status) {
      setError("User ID, attendance date and status are required.");
      return;
    }

    try {
      setSaving(true);

      const attendanceData = {
        userId: formData.userId,
        attendanceDate: formData.attendanceDate,
        status: formData.status,
        notes: formData.notes,
      };

      let response;

      if (editingId) {
        response = await attendanceService.updateAttendance(
          editingId,
          attendanceData,
        );

        setSuccess(response.message || "Attendance updated successfully!");
      } else {
        response = await attendanceService.markAttendance(attendanceData);

        setSuccess(response.message || "Attendance marked successfully!");
      }

      resetForm();

      await fetchData();
    } catch (err) {
      console.error("Attendance Submit Error:", err.response?.data || err);

      setError(err.response?.data?.message || "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT ATTENDANCE
  const handleEdit = (item) => {
    setEditingId(item._id);

    setFormData({
      userId: item.userId?._id || item.userId || "",
      attendanceDate: item.attendanceDate
        ? new Date(item.attendanceDate).toISOString().slice(0, 10)
        : item.checkIn
          ? new Date(item.checkIn).toISOString().slice(0, 10)
          : "",
      status: item.status || "Present",
      notes: item.notes || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // SEARCH
  const filteredAttendance = attendance.filter((item) => {
    const name =
      item.userId?.fullName || item.userId?.name || item.fullName || "";

    const email = item.userId?.email || "";

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase())
    );
  });

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // TIME FORMAT
  const formatTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <main className="attendance-page">
      {/* HEADER */}
      <div className="attendance-header">
        <div>
          <span>ADMINISTRATION</span>
          <h1>Attendance Management</h1>
          <p>Track and manage your gym members' attendance.</p>
        </div>

        <button
          className="attendance-refresh"
          onClick={fetchData}
          disabled={loading}
        >
          <FaSync /> Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="attendance-stats">
        <div className="attendance-stat-card">
          <FaUsers />
          <div>
            <h2>{stats.total}</h2>
            <p>Total Attendance</p>
          </div>
        </div>

        <div className="attendance-stat-card">
          <FaUserCheck />
          <div>
            <h2>{stats.present}</h2>
            <p>Present</p>
          </div>
        </div>

        <div className="attendance-stat-card">
          <FaTimesCircle />
          <div>
            <h2>{stats.absent}</h2>
            <p>Absent</p>
          </div>
        </div>

        <div className="attendance-stat-card">
          <FaClock />
          <div>
            <h2>{stats.late}</h2>
            <p>Late</p>
          </div>
        </div>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="attendance-message error">
          <FaExclamationCircle />
          {error}
        </div>
      )}

      {success && (
        <div className="attendance-message success">
          <FaCheckCircle />
          {success}
        </div>
      )}

      {/* MARK ATTENDANCE */}
      <section className="attendance-form-card">
        <h2>
          <FaCalendarCheck />
          {editingId ? "Update Attendance" : "Mark Attendance"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="attendance-form-grid">
            <div className="attendance-form-group">
              <label>Select Member</label>

              <select
                name="userId"
                value={formData.userId}
                onChange={handleChange}
                required
              >
                <option value="">Choose Member</option>

                {users
                  .filter((user) => user.role === "user")
                  .map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.fullName || user.name} - {user.email}
                    </option>
                  ))}
              </select>
            </div>

            <div className="attendance-form-group">
              <label>Attendance Date</label>

              <input
                type="date"
                name="attendanceDate"
                value={formData.attendanceDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="attendance-form-group">
              <label>Attendance Status</label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
              </select>
            </div>

            <div className="attendance-form-group">
              <label>Notes</label>

              <input
                type="text"
                name="notes"
                placeholder="Optional notes"
                value={formData.notes}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="attendance-form-actions">
            {editingId && (
              <button
                type="button"
                className="attendance-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="attendance-submit-btn"
              disabled={saving}
            >
              <FaCheckCircle />

              {saving
                ? "Saving..."
                : editingId
                  ? "Update Attendance"
                  : "Mark Attendance"}
            </button>
          </div>
        </form>
      </section>

      {/* ATTENDANCE TABLE */}
      <section className="attendance-table-card">
        <div className="attendance-table-header">
          <div>
            <h2>Attendance Records</h2>
            <p>View and update member attendance.</p>
          </div>

          <div className="attendance-filters">
            <div className="attendance-search">
              <FaSearch />

              <input
                type="text"
                placeholder="Search members..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
            </select>
          </div>
        </div>

        <div className="attendance-table-scroll">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>MEMBER</th>
                <th>DATE</th>
                <th>CHECK-IN</th>
                <th>STATUS</th>
                <th>NOTES</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">Loading attendance...</td>
                </tr>
              ) : filteredAttendance.length === 0 ? (
                <tr>
                  <td colSpan="6">No attendance records found.</td>
                </tr>
              ) : (
                filteredAttendance.map((item) => {
                  const member =
                    item.userId?.fullName ||
                    item.userId?.name ||
                    item.fullName ||
                    "Unknown Member";

                  const date = item.attendanceDate || item.checkIn;

                  return (
                    <tr key={item._id}>
                      <td>
                        <div className="attendance-member">
                          <div className="attendance-avatar">
                            {member.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{member}</strong>
                            <span>{item.userId?.email || ""}</span>
                          </div>
                        </div>
                      </td>

                      <td>{formatDate(date)}</td>

                      <td>{item.checkIn ? formatTime(item.checkIn) : "N/A"}</td>

                      <td>
                        <span
                          className={`attendance-status ${(
                            item.status || ""
                          ).toLowerCase()}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>{item.notes || "—"}</td>

                      <td>
                        <button
                          className="attendance-edit-btn"
                          title="Edit Attendance"
                          onClick={() => handleEdit(item)}
                        >
                          <FaEdit />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="attendance-table-footer">
          Showing {filteredAttendance.length} records
        </div>
      </section>
    </main>
  );
};

export default Attendance;
