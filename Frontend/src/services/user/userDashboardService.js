import API from "../../api/axios";

// GET USER DASHBOARD DATA
export const getUserDashboard = async () => {
  try {
    const response = await API.get("/user-dashboard");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

const userDashboardService = {
  getUserDashboard,
};

export default userDashboardService;
