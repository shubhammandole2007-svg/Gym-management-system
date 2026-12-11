import api from "../../api/axios";

export const getAllDietPlans = async () => {
  const response = await api.get("/admin/diet-plans");
  return response.data;
};

export const getDietPlanById = async (id) => {
  const response = await api.get(`/admin/diet-plans/${id}`);
  return response.data;
};
