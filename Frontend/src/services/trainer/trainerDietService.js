
import API from "../../api/axios";

const getDietMembers = async () => {
  const response = await API.get("/trainer/diet/members");
  return response.data;
};

const getMemberDietPlan = async (userId) => {
  const response = await API.get(`/trainer/diet/${userId}`);
  return response.data;
};

const saveMemberDietPlan = async (userId, dietData) => {
  const response = await API.put(`/trainer/diet/${userId}`, dietData);
  return response.data;
};

const deleteMemberDietPlan = async (userId) => {
  const response = await API.delete(`/trainer/diet/${userId}`);
  return response.data;
};

const trainerDietService = {
  getDietMembers,
  getMemberDietPlan,
  saveMemberDietPlan,
  deleteMemberDietPlan,
};

export default trainerDietService;
