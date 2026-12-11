import API from "../api/axios";

const assignMembership = async (data) => {
  const response = await API.post("/membership-assignment/assign", data);

  return response.data;
};

const getMyMembership = async () => {
  const response = await API.get("/membership-assignment/my-membership");

  return response.data;
};

const getUserMembership = async (userId) => {
  const response = await API.get(`/membership-assignment/user/${userId}`);

  return response.data;
};

const membershipAssignmentService = {
  assignMembership,
  getMyMembership,
  getUserMembership,
};

export default membershipAssignmentService;
