import API from "../../api/axios";

// Get Trainer Dashboard
export const getTrainerDashboard = async () => {
  try {
    const response = await API.get("/trainer/dashboard");

    return response.data;
  } catch (error) {
    console.error(
      "Trainer Dashboard Error:",
      error.response?.data || error.message,
    );

    throw error;
  }
};
