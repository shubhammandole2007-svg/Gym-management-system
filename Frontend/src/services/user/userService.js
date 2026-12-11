import API from "../../api/axios";

// ======================================
// ADMIN: GET ALL USERS
// ======================================
const getAllUsers = async (search = "", status = "All") => {
  const response = await API.get("/users", {
    params: { search, status },
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// ADMIN: GET USER STATISTICS
// ======================================
const getUserStats = async () => {
  const response = await API.get("/users/stats", {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// ADMIN: GET USER BY ID
// ======================================
const getUserById = async (id) => {
  const response = await API.get(`/users/${id}`, {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// ADMIN: UPDATE USER
// ======================================
const updateUser = async (id, userData) => {
  const response = await API.put(`/users/${id}`, userData, {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// ADMIN: DELETE USER
// ======================================
const deleteUser = async (id) => {
  const response = await API.delete(`/users/${id}`, {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// MEMBER: GET MY PROFILE
// ======================================
const getMyProfile = async () => {
  const response = await API.get("/users/profile", {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// MEMBER: UPDATE MY PROFILE
// ======================================
const updateMyProfile = async (userData) => {
  const response = await API.put("/users/update-profile", userData, {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// MEMBER: CHANGE PASSWORD
// ======================================
const changePassword = async (passwordData) => {
  const response = await API.put("/users/change-password", passwordData, {
    withCredentials: true,
  });

  return response.data;
};

const getAllTrainers = async () => {
  const response = await API.get("/users/trainers", {
    withCredentials: true,
  });

  return response.data;
};

// ======================================
// EXPORT USER SERVICE
// ======================================
const userService = {
  // Admin functions
  getAllUsers,
  getUserStats,
  getUserById,
  updateUser,
  deleteUser,

  // Member profile functions
  getMyProfile,
  updateMyProfile,
  changePassword,
};

export default userService;
