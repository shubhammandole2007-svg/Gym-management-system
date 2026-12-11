import API from "../../api/axios"; // Adjust path to your API file

// Get all trainer members (search + filter)
export const getTrainerMembers = async (params = {}) => {
  const response = await API.get("/trainer/members", {
    params,
  });

  return response.data;
};

// Get single trainer member details
export const getTrainerMemberById = async (memberId) => {
  const response = await API.get(`/trainer/members/${memberId}`);

  return response.data;
};

export default {
  getTrainerMembers,
  getTrainerMemberById,
};
