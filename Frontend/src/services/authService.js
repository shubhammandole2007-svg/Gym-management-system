import API from "../api/axios";

// ===================================
// REGISTER USER
// ===================================
const register = async (userData) => {
  const response = await API.post("/auth/register", userData);
  return response.data;
};

// ===================================
// LOGIN USER / ADMIN
// ===================================
const login = async (email, password) => {
  const response = await API.post("/auth/login", {
    email,
    password,
  });

  return response.data;
};

// ===================================
// TRAINER LOGIN
// ===================================
const trainerLogin = async (username, password) => {
  const response = await API.post("/auth/login/trainer", {
    username,
    password,
  });

  return response.data;
};

// ===================================
// LOGOUT USER / ADMIN / TRAINER
// ===================================
const logout = async () => {
  const response = await API.post("/auth/logout");
  return response.data;
};

// ===================================
// GET LOGGED-IN USER PROFILE
// ===================================
const getProfile = async () => {
  const response = await API.get("/auth/profile");
  return response.data;
};

// ===================================
// FORGOT PASSWORD - SEND OTP
// ===================================
const forgotPassword = async (email) => {
  const response = await API.post("/auth/forgot-password", {
    email: email.trim().toLowerCase(),
  });

  return response.data;
};

// ===================================
// RESET PASSWORD - VERIFY OTP
// ===================================
const resetPassword = async (email, otp, password) => {
  const response = await API.post("/auth/reset-password", {
    email: email.trim().toLowerCase(),
    otp: String(otp).trim(),
    password,
  });

  return response.data;
};

// ===================================
// AUTH SERVICE
// ===================================
const authService = {
  register,
  login,
  trainerLogin,
  logout,
  getProfile,
  forgotPassword,
  resetPassword,
};

export default authService;
