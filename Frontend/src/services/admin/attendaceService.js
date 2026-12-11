import API from "../../api/axios";

// ======================================
// MARK ATTENDANCE (ADMIN)
// ======================================
const markAttendance = async (attendanceData) => {
  const response = await API.post("/attendance", attendanceData, {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// GET ALL ATTENDANCE (ADMIN)
// ======================================
const getAllAttendance = async (filters = {}) => {
  const response = await API.get("/attendance", {
    params: filters,
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// GET MY ATTENDANCE (MEMBER)
// ======================================
const getMyAttendance = async () => {
  const response = await API.get("/attendance/my-attendance", {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// GET ATTENDANCE BY ID (ADMIN)
// ======================================
const getAttendanceById = async (id) => {
  const response = await API.get(`/attendance/${id}`, {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// UPDATE ATTENDANCE (ADMIN)
// ======================================
const updateAttendance = async (id, attendanceData) => {
  const response = await API.put(`/attendance/${id}`, attendanceData, {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// GET ATTENDANCE STATISTICS (ADMIN)
// ======================================
const getAttendanceStats = async (filters = {}) => {
  const response = await API.get("/attendance/stats", {
    params: filters,
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// EXPORT SERVICE
// ======================================
const attendanceService = {
  markAttendance,
  getAllAttendance,
  getMyAttendance,
  getAttendanceById,
  updateAttendance,
  getAttendanceStats,
};

export default attendanceService;
