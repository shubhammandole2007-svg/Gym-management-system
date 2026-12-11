import API from "../../api/axios";

// USER: GET MY PROGRAMS
const getMyPrograms = async () => {
  try {
    const response = await API.get("/user-programs/my-programs");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// USER: ENROLL IN PROGRAM
const enrollProgram = async (programId) => {
  try {
    const response = await API.post("/user-programs/enroll", {
      programId,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// USER: CANCEL ENROLLMENT
const cancelEnrollment = async (id) => {
  try {
    const response = await API.delete(`/user-programs/cancel/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ADMIN: GET ALL ENROLLMENTS
const getAllEnrollments = async () => {
  try {
    const response = await API.get("/user-programs");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ADMIN: UPDATE ENROLLMENT STATUS
const updateEnrollmentStatus = async (id, status) => {
  try {
    const response = await API.patch(`/user-programs/${id}/status`, { status });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

const userProgramService = {
  getMyPrograms,
  enrollProgram,
  cancelEnrollment,
  getAllEnrollments,
  updateEnrollmentStatus,
};

export default userProgramService;
