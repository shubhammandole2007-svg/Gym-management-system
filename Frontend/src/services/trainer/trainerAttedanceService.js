import api from "../../api/axios";

// Get members assigned to the logged-in trainer
const getMyMembers = async () => {
  const response = await api.get("/trainer/attendance/members");
  return response.data;
};

// Mark attendance for an assigned member
const markAttendance = async (attendanceData) => {
  const response = await api.post("/trainer/attendance/mark", attendanceData);
  return response.data;
};

// Get attendance records for the trainer's assigned members
const getMyMembersAttendance = async (params = {}) => {
  const response = await api.get("/trainer/attendance/records", { params });
  return response.data;
};

// Update an attendance record
const updateAttendance = async (attendanceId, updateData) => {
  const response = await api.put(
    `/trainer/attendance/records/${attendanceId}`,
    updateData,
  );
  return response.data;
};

const trainerAttendanceService = {
  getMyMembers,
  markAttendance,
  getMyMembersAttendance,
  updateAttendance,
};

export default trainerAttendanceService;
