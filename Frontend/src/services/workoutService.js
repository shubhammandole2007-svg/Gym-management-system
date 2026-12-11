import api from "../api/axios";

const createWorkout = async (data) => {
  const response = await api.post("/workouts", data);
  return response.data;
};

const getAllWorkouts = async () => {
  const response = await api.get("/workouts");
  return response.data;
};

const getUserWorkouts = async (userId) => {
  const response = await api.get(`/workouts/user/${userId}`);
  return response.data;
};

const updateWorkout = async (id, data) => {
  const response = await api.put(`/workouts/${id}`, data);
  return response.data;
};

const updateWorkoutStatus = async (id, status) => {
  const response = await api.patch(`/workouts/${id}/status`, { status });
  return response.data;
};

const deleteWorkout = async (id) => {
  const response = await api.delete(`/workouts/${id}`);
  return response.data;
};

export default {
  createWorkout,
  getAllWorkouts,
  getUserWorkouts,
  updateWorkout,
  updateWorkoutStatus,
  deleteWorkout,
};
