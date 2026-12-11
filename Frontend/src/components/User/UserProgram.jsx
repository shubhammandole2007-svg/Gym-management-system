import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./UserPrograms.css";

import programService from "../../services/programService";
import bookingService from "../../services/BookingService";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800";

const TIME_SLOTS = [
  { startTime: "06:00 AM", endTime: "07:00 AM" },
  { startTime: "07:00 AM", endTime: "08:00 AM" },
  { startTime: "08:00 AM", endTime: "09:00 AM" },
  { startTime: "09:00 AM", endTime: "10:00 AM" },
  { startTime: "10:00 AM", endTime: "11:00 AM" },
  { startTime: "04:00 PM", endTime: "05:00 PM" },
  { startTime: "05:00 PM", endTime: "06:00 PM" },
  { startTime: "06:00 PM", endTime: "07:00 PM" },
  { startTime: "07:00 PM", endTime: "08:00 PM" },
];

const UserPrograms = () => {
  const navigate = useNavigate();

  const [programs, setPrograms] = useState([]);
  const [myBookings, setMyBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const [activeTab, setActiveTab] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);

  // FETCH PROGRAMS
  const fetchPrograms = async () => {
    try {
      const response = await programService.getAllPrograms();

      const data = Array.isArray(response)
        ? response
        : response?.programs ||
          response?.data?.programs ||
          response?.data ||
          [];

      setPrograms(
        Array.isArray(data) ? data.filter((p) => p.isActive !== false) : [],
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to load programs.");
    }
  };

  // FETCH BOOKINGS
  const fetchMyBookings = async () => {
    try {
      const response = await bookingService.getMyBookings();

      const data =
        response?.data?.bookings || response?.data || response?.bookings || [];

      setMyBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to load bookings.");
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchPrograms(), fetchMyBookings()]);
      setLoading(false);
    };

    loadData();
  }, []);

  // FIND EXISTING BOOKING
  const getBooking = (programId) => {
    return myBookings.find((booking) => {
      const bookedProgramId =
        booking.programId?._id || booking.programId?.id || booking.programId;

      const status = booking.status?.toLowerCase();

      return (
        bookedProgramId?.toString() === programId?.toString() &&
        !["cancelled", "rejected"].includes(status)
      );
    });
  };

  // OPEN TIME SLOT MODAL
  const handleEnroll = (program) => {
    setSelectedProgram(program);
    setSelectedTimeSlot(null);
    setError("");
    setMessage("");
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (enrolling) return;

    setSelectedProgram(null);
    setSelectedTimeSlot(null);
    setError("");
  };

  // CONFIRM BOOKING
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProgram || !selectedTimeSlot) {
      setError("Please select a time slot.");
      return;
    }

    try {
      setEnrolling(selectedProgram._id);
      setError("");

      const response = await bookingService.createBooking({
        programId: selectedProgram._id,
        bookingDate: new Date(),
        startTime: selectedTimeSlot.startTime,
        endTime: selectedTimeSlot.endTime,
        notes: "",
      });

      setSelectedProgram(null);
      setSelectedTimeSlot(null);

      await fetchMyBookings();

      navigate("/user/bookings", {
        state: {
          successMessage: response.message || "Program booked successfully!",
        },
      });
    } catch (err) {
      console.error("Booking error:", err);

      setError(
        err.message ||
          err.response?.data?.message ||
          "Unable to book this program.",
      );
    } finally {
      setEnrolling(null);
    }
  };

  // CANCEL BOOKING
  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?"))
      return;

    try {
      setCancelling(bookingId);
      setError("");

      await bookingService.cancelBooking(bookingId);

      setMessage("Booking cancelled successfully!");

      await fetchMyBookings();
    } catch (err) {
      setError(err.message || "Unable to cancel booking.");
    } finally {
      setCancelling(null);
    }
  };

  // FILTER PROGRAMS
  const filteredPrograms = programs.filter((program) => {
    const booking = getBooking(program._id);

    if (activeTab === "available") return !booking;
    if (activeTab === "enrolled") return !!booking;

    return true;
  });

  // LOADING
  if (loading) {
    return (
      <div className="user-program-loading">
        <div className="program-spinner"></div>
        <p>Loading fitness programs...</p>
      </div>
    );
  }

  return (
    <div className="user-program-page">
      {/* HEADER */}
      <div className="user-program-header">
        <div>
          <span className="program-subtitle">STRONGER FITNESS</span>

          <h1>
            EXPLORE <span>PROGRAMS</span>
          </h1>

          <p>Choose your fitness program and start your transformation.</p>
        </div>

        <div className="program-header-icon">
          <i className="fas fa-dumbbell"></i>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="program-stats">
        <div className="program-stat-card">
          <h3>{programs.length}</h3>
          <p>AVAILABLE PROGRAMS</p>
        </div>

        <div className="program-stat-card">
          <h3>
            {
              myBookings.filter(
                (b) =>
                  !["cancelled", "rejected"].includes(b.status?.toLowerCase()),
              ).length
            }
          </h3>
          <p>MY BOOKINGS</p>
        </div>

        <div className="program-stat-card">
          <h3>
            {
              myBookings.filter((b) =>
                ["approved", "confirmed"].includes(b.status?.toLowerCase()),
              ).length
            }
          </h3>
          <p>APPROVED BOOKINGS</p>
        </div>
      </div>

      {/* MESSAGES */}
      {message && (
        <div className="program-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && !selectedProgram && (
        <div className="program-message error">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {/* TABS */}
      <div className="program-tabs">
        {[
          ["all", "ALL PROGRAMS"],
          ["available", "AVAILABLE"],
          ["enrolled", "MY PROGRAMS"],
        ].map(([value, label]) => (
          <button
            key={value}
            className={activeTab === value ? "active" : ""}
            onClick={() => setActiveTab(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* PROGRAM GRID */}
      <div className="user-program-grid">
        {filteredPrograms.length > 0 ? (
          filteredPrograms.map((program) => {
            const booking = getBooking(program._id);

            return (
              <div className="user-program-card" key={program._id}>
                <div className="user-program-image">
                  <img
                    src={program.image || DEFAULT_IMAGE}
                    alt={program.title}
                  />

                  <span className="program-category">
                    {program.category || "FITNESS"}
                  </span>

                  {booking && (
                    <span className="enrollment-status">{booking.status}</span>
                  )}
                </div>

                <div className="user-program-content">
                  <h2>{program.title}</h2>

                  <p className="program-description">{program.description}</p>

                  <div className="program-details">
                    <div>
                      <i className="fas fa-clock"></i>
                      <span>{program.duration || "Flexible Duration"}</span>
                    </div>

                    <div>
                      <i className="fas fa-dumbbell"></i>
                      <span>{program.level || "All Levels"}</span>
                    </div>

                    <div>
                      <i className="fas fa-users"></i>
                      <span>Capacity: {program.capacity ?? "N/A"}</span>
                    </div>
                  </div>

                  <div className="program-card-footer">
                    <div className="program-price">
                      <span>PROGRAM FEE</span>
                      <h3>₹{program.price ?? 0}</h3>
                    </div>

                    {!booking ? (
                      <button
                        className="enroll-btn"
                        onClick={() => handleEnroll(program)}
                      >
                        ENROLL NOW
                        <i className="fas fa-arrow-right"></i>
                      </button>
                    ) : (
                      <div className="enrollment-actions">
                        <button className="enrolled-btn" disabled>
                          {booking.status}
                        </button>

                        {booking.status?.toLowerCase() === "pending" && (
                          <button
                            className="cancel-enrollment-btn"
                            onClick={() => handleCancel(booking._id)}
                            disabled={cancelling === booking._id}
                          >
                            {cancelling === booking._id
                              ? "CANCELLING..."
                              : "CANCEL"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="no-programs">
            <i className="fas fa-dumbbell"></i>
            <h2>No Programs Found</h2>
            <p>No programs available in this section.</p>
          </div>
        )}
      </div>

      {/* TIME SLOT MODAL */}
      {selectedProgram && (
        <div className="program-booking-overlay" onClick={closeModal}>
          <div
            className="program-booking-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="booking-modal-header">
              <div>
                <span>STRONGER FITNESS</span>
                <h2>BOOK YOUR SESSION</h2>
              </div>

              <button type="button" onClick={closeModal} disabled={!!enrolling}>
                ×
              </button>
            </div>

            <div className="selected-program-info">
              <h3>{selectedProgram.title}</h3>
              <p>Select your preferred training time.</p>
              <h2>₹{selectedProgram.price ?? 0}</h2>
            </div>

            <form onSubmit={handleBookingSubmit}>
              <h3 className="time-slot-heading">SELECT TIME SLOT</h3>

              <div className="booking-time-slots">
                {TIME_SLOTS.map((slot) => {
                  const selected =
                    selectedTimeSlot?.startTime === slot.startTime;

                  return (
                    <label
                      key={slot.startTime}
                      className={`booking-time-option ${
                        selected ? "selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="timeSlot"
                        checked={selected}
                        onChange={() => {
                          setSelectedTimeSlot(slot);
                          setError("");
                        }}
                      />

                      <span>
                        {slot.startTime} - {slot.endTime}
                      </span>

                      {selected && <strong className="slot-check">✓</strong>}
                    </label>
                  );
                })}
              </div>
              <div className="payment-method-section">
                <h3>PAYMENT METHOD</h3>

                <label className="payment-method-option selected">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Cash"
                    checked
                    readOnly
                  />
                  <i className="fas fa-money-bill-wave"></i>
                  <span>Cash</span>
                </label>

                <p>Pay by cash at the gym.</p>
              </div>
              {error && <div className="booking-form-error">{error}</div>}

              <div className="booking-form-actions">
                <button
                  type="button"
                  className="booking-back-btn"
                  onClick={closeModal}
                  disabled={!!enrolling}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="booking-confirm-btn"
                  disabled={
                    !selectedTimeSlot || enrolling === selectedProgram._id
                  }
                >
                  {enrolling === selectedProgram._id
                    ? "BOOKING..."
                    : "CONFIRM BOOKING"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPrograms;
