import API from "../../api/axios";

// CREATE TRAINER
const createTrainer = async (trainerData) => {
  const response = await API.post("/trainers", trainerData);
  return response.data;
};

// GET ALL TRAINERS
const getAllTrainers = async (params = {}) => {
  const response = await API.get("/trainers", { params });
  return response.data;
};

// GET TRAINER BY ID
const getTrainerById = async (id) => {
  const response = await API.get(`/trainers/${id}`);
  return response.data;
};

// UPDATE TRAINER
const updateTrainer = async (id, trainerData) => {
  const response = await API.put(`/trainers/${id}`, trainerData);
  return response.data;
};

// DELETE TRAINER
const deleteTrainer = async (id) => {
  const response = await API.delete(`/trainers/${id}`);
  return response.data;
};

// ACTIVATE / DEACTIVATE TRAINER
const toggleTrainerStatus = async (id) => {
  const response = await API.patch(`/trainers/${id}/status`);
  return response.data;
};

const trainerService = {
  createTrainer,
  getAllTrainers,
  getTrainerById,
  updateTrainer,
  deleteTrainer,
  toggleTrainerStatus,
};

export default trainerService;
