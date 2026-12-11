import api from "../../api/axios";

// GET LOGGED-IN MEMBER'S DIET PLAN
const getMyDietPlan = async () => {
  const response = await api.get("/user/diet-plan");
  return response.data;
};

const userDietService = {
  getMyDietPlan,
};

export default userDietService;
