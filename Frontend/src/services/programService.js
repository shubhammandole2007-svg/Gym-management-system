import API from "../api/axios";

// GET ALL PROGRAMS
const getAllPrograms = async (params = {}) => {
  try {
    const response = await API.get("/programs", { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// GET SINGLE PROGRAM
const getProgramById = async (id) => {
  try {
    const response = await API.get(`/programs/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// CREATE PROGRAM
const createProgram = async (programData) => {
  try {
    const response = await API.post("/programs/create", programData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// UPDATE PROGRAM
const updateProgram = async (id, programData) => {
  try {
    const response = await API.put(`/programs/${id}`, programData);

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// DELETE PROGRAM
const deleteProgram = async (id) => {
  try {
    const response = await API.delete(`/programs/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ACTIVATE / DEACTIVATE PROGRAM
const toggleProgramStatus = async (id) => {
  try {
    const response = await API.patch(`/programs/${id}/status`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// EXPORT SERVICE
const programService = {
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram,
  toggleProgramStatus,
};

export default programService;
