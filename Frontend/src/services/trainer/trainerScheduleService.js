import API from "../../api/axios";

// Get trainer's assigned members
const getTrainerAssignedMembers = async () => {
  const response = await API.get("/trainer/schedules/members");
  return response.data;
};

// Get all trainer schedules
const getTrainerSchedules = async () => {
  const response = await API.get("/trainer/schedules");
  return response.data;
};

// Create schedule
const createTrainerSchedule = async (scheduleData) => {
  const response = await API.post("/trainer/schedules", scheduleData);
  return response.data;
};

// Update schedule
const updateTrainerSchedule = async (scheduleId, scheduleData) => {
  const response = await API.put(
    `/trainer/schedules/${scheduleId}`,
    scheduleData,
  );
  return response.data;
};

// Update schedule status
const updateTrainerScheduleStatus = async (scheduleId, status) => {
  const response = await API.patch(`/trainer/schedules/${scheduleId}/status`, {
    status,
  });
  return response.data;
};

// Delete schedule
const deleteTrainerSchedule = async (scheduleId) => {
  const response = await API.delete(`/trainer/schedules/${scheduleId}`);
  return response.data;
};

const trainerScheduleService = {
  getTrainerAssignedMembers,
  getTrainerSchedules,
  createTrainerSchedule,
  updateTrainerSchedule,
  updateTrainerScheduleStatus,
  deleteTrainerSchedule,
};

export default trainerScheduleService;
