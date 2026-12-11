import React, { useEffect, useState } from "react";
import bookingService from "../../services/BookingService";
import "./MyBookings.css";

const UserBooking = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  // Fetch user bookings
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await bookingService.getMyBookings();

      const data = response.data || response.bookings || response;
      const bookingList = Array.isArray(data)
        ? data
        : Array.isArray(data.bookings)
          ? data.bookings
          : [];

      setBookings(bookingList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch bookings. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Cancel booking
  const handleCancelBooking = async (id) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmCancel) return;

    try {
      setCancellingId(id);

      await bookingService.cancelBooking(id);

      window.alert("Booking cancelled successfully!");

      setSelectedBooking(null);
      await fetchBookings();
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          err.message ||
          "Unable to cancel booking.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Status styling
  const getStatusClass = (status) => {
    return (status || "pending").toLowerCase();
  };

  // Get booking program name
  const getProgramName = (booking) => {
    return (
      booking.program?.name ||
      booking.programName ||
      booking.service?.name ||
      booking.serviceName ||
      booking.program ||
      "Gym Booking"
    );
  };

  // Get booking time
  const getBookingTime = (booking) => {
    if (booking.timeSlot) return booking.timeSlot;

    if (booking.startTime || booking.endTime) {
      return `${booking.startTime || "N/A"} to ${booking.endTime || "N/A"}`;
    }

    return "Not specified";
  };

  // Get booking amount
  const getAmount = (booking) => {
    return booking.amount ?? booking.price ?? 0;
  };

  if (loading) {
    return (
      <div className="user-booking-loading">
        <div className="booking-spinner"></div>
        <p>Loading your bookings...</p>
      </div>
    );
  }

  return (
    <div className="user-booking-container">
      {/* Header */}
      <div className="user-booking-header">
        <div>
          <h2>My Bookings</h2>
          <p>Manage and track your gym bookings</p>
        </div>

        <button
          className="booking-refresh-btn"
          onClick={fetchBookings}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="booking-error">
          <span>{error}</span>

          <button onClick={fetchBookings}>Retry</button>
        </div>
      )}

      {/* Booking Summary */}
      <div className="booking-summary">
        <div className="summary-card">
          <h3>{bookings.length}</h3>
          <p>Total Bookings</p>
        </div>

        <div className="summary-card">
          <h3>
            {
              bookings.filter((b) => b.status?.toLowerCase() === "confirmed")
                .length
            }
          </h3>
          <p>Confirmed</p>
        </div>

        <div className="summary-card">
          <h3>
            {
              bookings.filter((b) => b.status?.toLowerCase() === "pending")
                .length
            }
          </h3>
          <p>Pending</p>
        </div>

        <div className="summary-card">
          <h3>
            {
              bookings.filter((b) => b.status?.toLowerCase() === "cancelled")
                .length
            }
          </h3>
          <p>Cancelled</p>
        </div>
      </div>

      {/* Booking List */}
      {bookings.length === 0 ? (
        <div className="no-bookings">
          <div className="no-bookings-icon">📅</div>
          <h3>No Bookings Found</h3>
          <p>You haven't made any gym bookings yet.</p>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const id = booking._id || booking.id;
            const status = getStatusClass(booking.status);

            return (
              <div className="booking-card" key={id}>
                {/* Card Header */}
                <div className="booking-card-top">
                  <div>
                    <span className="booking-label">BOOKING ID</span>

                    <h3>
                      #
                      {String(id || "N/A")
                        .slice(-8)
                        .toUpperCase()}
                    </h3>
                  </div>

                  <span className={`booking-status ${status}`}>
                    {booking.status || "Pending"}
                  </span>
                </div>

                {/* Booking Details */}
                <div className="booking-details">
                  <div className="booking-detail-item">
                    <span>Program / Service</span>
                    <strong>{getProgramName(booking)}</strong>
                  </div>

                  <div className="booking-detail-item">
                    <span>Booking Date</span>
                    <strong>
                      {formatDate(
                        booking.bookingDate ||
                          booking.date ||
                          booking.createdAt,
                      )}
                    </strong>
                  </div>

                  <div className="booking-detail-item">
                    <span>Time</span>
                    <strong>{getBookingTime(booking)}</strong>
                  </div>

                  <div className="booking-detail-item">
                    <span>Amount</span>
                    <strong>₹{getAmount(booking)}</strong>
                  </div>
                </div>

                {/* Actions */}
                <div className="booking-card-actions">
                  <button
                    className="booking-view-btn"
                    onClick={() => setSelectedBooking(booking)}
                  >
                    View Details
                  </button>

                  {status !== "cancelled" && status !== "completed" && (
                    <button
                      className="booking-cancel-btn"
                      onClick={() => handleCancelBooking(id)}
                      disabled={cancellingId === id}
                    >
                      {cancellingId === id ? "Cancelling..." : "Cancel Booking"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <h3>Booking Details</h3>

              <button
                className="booking-modal-close-icon"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                ✕
              </button>
            </div>

            <div className="booking-modal-content">
              <p>
                <strong>Booking ID:</strong>{" "}
                {selectedBooking._id || selectedBooking.id || "N/A"}
              </p>

              <p>
                <strong>Program:</strong> {getProgramName(selectedBooking)}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {formatDate(
                  selectedBooking.bookingDate ||
                    selectedBooking.date ||
                    selectedBooking.createdAt,
                )}
              </p>

              <p>
                <strong>Time:</strong> {getBookingTime(selectedBooking)}
              </p>

              <p>
                <strong>Status:</strong> {selectedBooking.status || "Pending"}
              </p>

              <p>
                <strong>Amount:</strong> ₹{getAmount(selectedBooking)}
              </p>

              {selectedBooking.description && (
                <p>
                  <strong>Description:</strong> {selectedBooking.description}
                </p>
              )}
            </div>

            <button
              className="booking-modal-close"
              onClick={() => setSelectedBooking(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserBooking;
