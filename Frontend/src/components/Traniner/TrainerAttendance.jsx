import React, { useEffect, useMemo, useState } from "react";
import trainerAttendanceService from "../../services/trainer/trainerAttedanceService";
import "./TrainerAttendance.css";

const TrainerAttendance = () => {
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingRecord, setEditingRecord] = useState(null);

  const [attendanceForm, setAttendanceForm] = useState({
    userId: "",
    status: "Present",
    notes: "",
  });

  // Fetch members and attendance
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [memberResponse, attendanceResponse] = await Promise.all([
        trainerAttendanceService.getMyMembers(),
        trainerAttendanceService.getMyMembersAttendance({
          date: selectedDate,
        }),
      ]);

      setMembers(memberResponse.members || []);
      setAttendance(
        attendanceResponse.attendance || attendanceResponse.records || [],
      );
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Unable to load attendance information.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  // Filter members
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const name = member.fullName || member.name || "";
      const email = member.email || "";

      return (
        name.toLowerCase().includes(search.toLowerCase()) ||
        email.toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [members, search]);

  // Find attendance for a member on selected date
  const getMemberAttendance = (memberId) => {
    return attendance.find((record) => {
      const recordUserId = record.userId?._id || record.userId;

      return String(recordUserId) === String(memberId);
    });
  };

  // Statistics
  const stats = useMemo(() => {
    return {
      total: members.length,
      present: attendance.filter((item) => item.status === "Present").length,
      absent: attendance.filter((item) => item.status === "Absent").length,
      late: attendance.filter((item) => item.status === "Late").length,
    };
  }, [members, attendance]);

  // Open mark attendance form
  const openMarkForm = (member) => {
    setEditingRecord(null);

    setAttendanceForm({
      userId: member._id,
      status: "Present",
      notes: "",
    });

    setSuccess("");
    setError("");
  };

  // Open edit form
  const openEditForm = (record) => {
    setEditingRecord(record);

    setAttendanceForm({
      userId: record.userId?._id || record.userId,
      status: record.status,
      notes: record.notes || "",
    });

    setSuccess("");
    setError("");
  };

  // Submit attendance
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!attendanceForm.userId || !attendanceForm.status) {
      setError("Please select a member and attendance status.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingRecord) {
        await trainerAttendanceService.updateAttendance(editingRecord._id, {
          status: attendanceForm.status,
          notes: attendanceForm.notes,
        });

        setSuccess("Attendance updated successfully.");
      } else {
        await trainerAttendanceService.markAttendance({
          userId: attendanceForm.userId,
          attendanceDate: selectedDate,
          status: attendanceForm.status,
          notes: attendanceForm.notes,
        });

        setSuccess("Attendance marked successfully.");
      }

      setAttendanceForm({
        userId: "",
        status: "Present",
        notes: "",
      });

      setEditingRecord(null);

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  const closeForm = () => {
    setEditingRecord(null);
    setAttendanceForm({
      userId: "",
      status: "Present",
      notes: "",
    });
  };

  if (loading && members.length === 0) {
    return (
      <div className="trainer-attendance-page">
        <div className="ta-loading">Loading attendance...</div>
      </div>
    );
  }

  return (
    <div className="trainer-attendance-page">
      {/* Header */}
      <div className="ta-header">
        <div>
          <p className="ta-eyebrow">TRAINER PANEL</p>
          <h1>Member Attendance</h1>
          <p className="ta-subtitle">
            Manage and track attendance for your assigned members.
          </p>
        </div>

        <div className="ta-date-box">
          <label htmlFor="attendance-date">Attendance Date</label>
          <input
            id="attendance-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="ta-alert ta-error">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="ta-alert ta-success">
          {success}
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* Statistics */}
      <div className="ta-stats-grid">
        <div className="ta-stat-card">
          <div className="ta-stat-icon">👥</div>
          <div>
            <p>Total Members</p>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="ta-stat-card">
          <div className="ta-stat-icon present-icon">✓</div>
          <div>
            <p>Present</p>
            <h2>{stats.present}</h2>
          </div>
        </div>

        <div className="ta-stat-card">
          <div className="ta-stat-icon absent-icon">✕</div>
          <div>
            <p>Absent</p>
            <h2>{stats.absent}</h2>
          </div>
        </div>

        <div className="ta-stat-card">
          <div className="ta-stat-icon late-icon">◷</div>
          <div>
            <p>Late</p>
            <h2>{stats.late}</h2>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="ta-content">
        <div className="ta-section-header">
          <div>
            <h2>Assigned Members</h2>
            <p>Mark or update your members' attendance.</p>
          </div>

          <div className="ta-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="ta-empty">Refreshing attendance...</div>
        ) : filteredMembers.length === 0 ? (
          <div className="ta-empty">No assigned members found.</div>
        ) : (
          <div className="ta-table-wrapper">
            <table className="ta-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Email</th>
                  <th>Membership</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => {
                  const record = getMemberAttendance(member._id);
                  const memberName = member.fullName || member.name || "Member";

                  return (
                    <tr key={member._id}>
                      <td>
                        <div className="ta-member">
                          <div className="ta-avatar">
                            {memberName.charAt(0).toUpperCase()}
                          </div>
                          <span>{memberName}</span>
                        </div>
                      </td>

                      <td>{member.email || "—"}</td>

                      <td>
                        {member.membershipId?.name ||
                          member.membershipStatus ||
                          "—"}
                      </td>

                      <td>
                        {record ? (
                          <span
                            className={`ta-status ${record.status.toLowerCase()}`}
                          >
                            {record.status}
                          </span>
                        ) : (
                          <span className="ta-status not-marked">
                            Not Marked
                          </span>
                        )}
                      </td>

                      <td>
                        {record ? (
                          <button
                            className="ta-action-btn edit-btn"
                            onClick={() => openEditForm(record)}
                          >
                            Edit
                          </button>
                        ) : (
                          <button
                            className="ta-action-btn mark-btn"
                            onClick={() => openMarkForm(member)}
                          >
                            + Mark
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attendance form */}
      {attendanceForm.userId && (
        <div className="ta-modal-overlay" onClick={closeForm}>
          <div className="ta-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ta-modal-header">
              <div>
                <p className="ta-eyebrow">
                  {editingRecord ? "UPDATE RECORD" : "NEW RECORD"}
                </p>
                <h2>{editingRecord ? "Edit Attendance" : "Mark Attendance"}</h2>
              </div>

              <button
                className="ta-close-btn"
                onClick={closeForm}
                type="button"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="ta-form-group">
                <label>Member</label>
                <input
                  type="text"
                  value={
                    members.find((m) => m._id === attendanceForm.userId)
                      ?.fullName ||
                    members.find((m) => m._id === attendanceForm.userId)
                      ?.name ||
                    "Selected member"
                  }
                  disabled
                />
              </div>

              <div className="ta-form-group">
                <label>Attendance Date</label>
                <input type="date" value={selectedDate} disabled />
              </div>

              <div className="ta-form-group">
                <label>Attendance Status</label>

                <div className="ta-status-options">
                  {["Present", "Absent", "Late"].map((status) => (
                    <button
                      type="button"
                      key={status}
                      className={`ta-status-option ${status.toLowerCase()} ${
                        attendanceForm.status === status ? "selected" : ""
                      }`}
                      onClick={() =>
                        setAttendanceForm((prev) => ({
                          ...prev,
                          status,
                        }))
                      }
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ta-form-group">
                <label>Notes (Optional)</label>
                <textarea
                  rows="3"
                  placeholder="Add attendance notes..."
                  value={attendanceForm.notes}
                  onChange={(e) =>
                    setAttendanceForm((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="ta-modal-actions">
                <button
                  type="button"
                  className="ta-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className="ta-save-btn" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingRecord
                      ? "Update Attendance"
                      : "Save Attendance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerAttendance;
