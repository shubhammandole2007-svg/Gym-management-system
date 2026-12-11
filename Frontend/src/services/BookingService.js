import API from "../api/axios";

// ======================================
// CREATE PROGRAM BOOKING (USER)
// ======================================
export const createBooking = async (bookingData) => {
  try {
    const response = await API.post("/bookings", bookingData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ======================================
// GET USER BOOKINGS
// ======================================
export const getMyBookings = async () => {
  try {
    const response = await API.get("/bookings/my-bookings");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ======================================
// GET ALL BOOKINGS (ADMIN)
// ======================================
export const getAllBookings = async () => {
  try {
    const response = await API.get("/bookings");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ======================================
// GET SINGLE BOOKING
// ======================================
export const getBookingById = async (id) => {
  try {
    const response = await API.get(`/bookings/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ======================================
// UPDATE BOOKING STATUS (ADMIN)
// ======================================
export const updateBookingStatus = async (id, status) => {
  try {
    const response = await API.put(`/bookings/${id}`, {
      status,
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ======================================
// UPDATE BOOKING DETAILS
// ======================================
export const updateBooking = async (id, bookingData) => {
  try {
    const response = await API.put(`/bookings/${id}`, bookingData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ======================================
// CANCEL BOOKING
// ======================================
export const cancelBooking = async (id) => {
  try {
    const response = await API.patch(`/bookings/${id}/cancel`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ======================================
// DELETE BOOKING (ADMIN)
// ======================================
export const deleteBooking = async (id) => {
  try {
    const response = await API.delete(`/bookings/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ======================================
// DEFAULT EXPORT
// ======================================
const bookingService = {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  updateBooking,
  cancelBooking,
  deleteBooking,
};

export default bookingService;
