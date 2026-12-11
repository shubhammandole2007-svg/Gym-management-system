import React, { useEffect, useState } from "react";
import {
  getAllBookings,
  updateBookingStatus,
  deleteBooking,
} from "../../services/BookingService";

import "./ManageBooking.css";

const ManageBooking = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedBooking, setSelectedBooking] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // ======================================
  // FETCH ALL BOOKINGS
  // ======================================

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllBookings();

      setBookings(
        Array.isArray(response.data)
          ? response.data
          : response.data?.bookings || [],
      );
    } catch (error) {
      setError(error.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // ======================================
  // UPDATE BOOKING STATUS
  // ======================================

  const handleStatusChange = async (id, status) => {
    try {
      await updateBookingStatus(id, status);

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === id ? { ...booking, status } : booking,
        ),
      );

      setSelectedBooking((prev) =>
        prev?._id === id ? { ...prev, status } : prev,
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update booking status");
    }
  };

  // ======================================
  // DELETE BOOKING
  // ======================================

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this booking?",
    );

    if (!confirmDelete) return;

    try {
      await deleteBooking(id);

      setBookings((prev) => prev.filter((booking) => booking._id !== id));

      setSelectedBooking(null);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete booking");
    }
  };

  // ======================================
  // HELPER FUNCTIONS
  // ======================================

  const getMemberName = (booking) => {
    const user = booking.userId;

    if (user && typeof user === "object") {
      return user.fullName || user.name || "Unknown";
    }

    return "Unknown";
  };

  const getMemberEmail = (booking) => {
    const user = booking.userId;

    if (user && typeof user === "object") {
      return user.email || "";
    }

    return "";
  };

  const formatDate = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) {
      return "-";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    return String(status || "pending")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  // ======================================
  // SEARCH AND FILTER
  // ======================================

  const filteredBookings = bookings.filter((booking) => {
    const searchText = search.toLowerCase();

    const memberName = getMemberName(booking).toLowerCase();

    const memberEmail = getMemberEmail(booking).toLowerCase();

    const programName = String(booking.title || "").toLowerCase();

    const bookingId = String(
      booking.bookingId || booking._id || "",
    ).toLowerCase();

    const matchesSearch =
      memberName.includes(searchText) ||
      memberEmail.includes(searchText) ||
      programName.includes(searchText) ||
      bookingId.includes(searchText);

    const matchesStatus =
      statusFilter === "All" || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // ======================================
  // PAGINATION
  // ======================================

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentBookings = filteredBookings.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  // ======================================
  // BOOKING STATISTICS
  // ======================================

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "Pending",
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "Confirmed",
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "Completed",
  ).length;

  // ======================================
  // RENDER
  // ======================================

  return (
    <div className="manage-booking">
      {/* HEADER */}

      <div className="mb-header">
        <div>
          <h2>Manage Bookings</h2>
          <p>Manage all gym program bookings and members.</p>
        </div>

        <button
          className="mb-refresh-btn"
          onClick={fetchBookings}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* STATISTICS */}

      <div className="mb-stats">
        <div className="mb-stat-card">
          <div className="mb-stat-icon total-icon">▣</div>
          <div>
            <span>Total Bookings</span>
            <h3>{totalBookings}</h3>
          </div>
        </div>

        <div className="mb-stat-card">
          <div className="mb-stat-icon pending-icon">◷</div>
          <div>
            <span>Pending</span>
            <h3>{pendingBookings}</h3>
          </div>
        </div>

        <div className="mb-stat-card">
          <div className="mb-stat-icon confirmed-icon">✓</div>
          <div>
            <span>Confirmed</span>
            <h3>{confirmedBookings}</h3>
          </div>
        </div>

        <div className="mb-stat-card">
          <div className="mb-stat-icon completed-icon">★</div>
          <div>
            <span>Completed</span>
            <h3>{completedBookings}</h3>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}

      <div className="mb-filter-section">
        <div className="mb-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search booking, member or program..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="NoShow">No Show</option>
        </select>
      </div>

      {/* BOOKING TABLE */}

      <div className="mb-table-wrapper">
        {loading ? (
          <div className="mb-message">Loading bookings...</div>
        ) : error ? (
          <div className="mb-error">
            {error}
            <button onClick={fetchBookings}>Retry</button>
          </div>
        ) : currentBookings.length === 0 ? (
          <div className="mb-message">No bookings found.</div>
        ) : (
          <table className="mb-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Member</th>
                <th>Program</th>
                <th>Date</th>
                <th>Time</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {currentBookings.map((booking) => {
                const memberName = getMemberName(booking);

                return (
                  <tr key={booking._id}>
                    <td className="mb-booking-id">
                      {booking.bookingId || booking._id?.slice(-6)}
                    </td>

                    {/* MEMBER */}

                    <td>
                      <div className="mb-member">
                        <div className="mb-avatar">
                          {memberName.charAt(0).toUpperCase() || "M"}
                        </div>

                        <div>
                          <strong>{memberName}</strong>
                          <small>{getMemberEmail(booking)}</small>
                        </div>
                      </div>
                    </td>

                    {/* PROGRAM */}

                    <td>
                      <div className="mb-program">
                        {booking.image && (
                          <img
                            src={booking.image}
                            alt={booking.title || "Program"}
                          />
                        )}

                        <span>{booking.title || "-"}</span>
                      </div>
                    </td>

                    {/* DATE */}

                    <td>{formatDate(booking.bookingDate)}</td>

                    {/* TIME */}

                    <td>
                      {booking.startTime || "-"} - {booking.endTime || "-"}
                    </td>

                    {/* AMOUNT */}

                    <td className="mb-amount">₹{booking.amount || 0}</td>

                    {/* BOOKING STATUS */}

                    <td>
                      <span
                        className={`mb-status ${getStatusClass(
                          booking.status,
                        )}`}
                      >
                        {booking.status || "Pending"}
                      </span>
                    </td>

                    {/* ACTIONS */}

                    <td>
                      <div className="mb-actions">
                        <button
                          className="mb-view-btn"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          View
                        </button>

                        <select
                          value={booking.status || "Pending"}
                          disabled={["Cancelled", "Completed"].includes(
                            booking.status,
                          )}
                          onChange={(e) =>
                            handleStatusChange(booking._id, e.target.value)
                          }
                          className="mb-status-select"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                          <option value="NoShow">No Show</option>
                        </select>

                        <button
                          className="mb-delete-btn"
                          onClick={() => handleDelete(booking._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINATION */}

      {!loading && !error && filteredBookings.length > 0 && (
        <div className="mb-pagination">
          <span>
            Showing {startIndex + 1} -{" "}
            {Math.min(startIndex + itemsPerPage, filteredBookings.length)} of{" "}
            {filteredBookings.length} bookings
          </span>

          <div>
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Previous
            </button>

            <span>
              {currentPage} / {totalPages}
            </span>

            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* BOOKING DETAILS MODAL */}

      {selectedBooking && (
        <div
          className="mb-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div className="mb-modal" onClick={(e) => e.stopPropagation()}>
            {/* MODAL HEADER */}

            <div className="mb-modal-header">
              <div>
                <h3>Booking Details</h3>

                <p>{selectedBooking.bookingId || selectedBooking._id}</p>
              </div>

              <button onClick={() => setSelectedBooking(null)}>✕</button>
            </div>

            {/* MODAL BODY */}

            <div className="mb-modal-body">
              {selectedBooking.image && (
                <img
                  className="mb-modal-image"
                  src={selectedBooking.image}
                  alt={selectedBooking.title || "Program"}
                />
              )}

              <div className="mb-detail-row">
                <span>Member Name</span>
                <strong>{getMemberName(selectedBooking)}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Email</span>
                <strong>{getMemberEmail(selectedBooking) || "-"}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Program</span>
                <strong>{selectedBooking.title || "-"}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Category</span>
                <strong>{selectedBooking.category || "-"}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Level</span>
                <strong>{selectedBooking.level || "-"}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Duration</span>
                <strong>{selectedBooking.duration || "-"}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Booking Date</span>
                <strong>{formatDate(selectedBooking.bookingDate)}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Time</span>
                <strong>
                  {selectedBooking.startTime || "-"} -{" "}
                  {selectedBooking.endTime || "-"}
                </strong>
              </div>

              <div className="mb-detail-row">
                <span>Amount</span>
                <strong>₹{selectedBooking.amount || 0}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Booking Status</span>
                <strong>{selectedBooking.status || "Pending"}</strong>
              </div>

              <div className="mb-detail-row">
                <span>Notes</span>
                <strong>{selectedBooking.notes || "No notes"}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBooking;
