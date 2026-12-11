import API from "../../api/axios";

// ======================================
// GET ADMIN DASHBOARD
// ======================================

const getAdminDashboard = async () => {
  const response = await API.get("/admin/dashboard", {
    withCredentials: true,
  });
  return response.data;
};

// ======================================
// EXPORT SERVICE
// ======================================

const adminDashboardService = {
  getAdminDashboard,
};

export default adminDashboardService;
