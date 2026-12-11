import API from "../api/axios";

// CREATE MEMBERSHIP
const createMembership = async (membershipData) => {
  const response = await API.post("/memberships", membershipData);
  return response.data;
};

// GET ALL MEMBERSHIPS
const getAllMemberships = async () => {
  const response = await API.get("/memberships");
  return response.data;
};

// GET MEMBERSHIP BY ID
const getMembershipById = async (id) => {
  const response = await API.get(`/memberships/${id}`);
  return response.data;
};

// UPDATE MEMBERSHIP
const updateMembership = async (id, membershipData) => {
  const response = await API.put(`/memberships/${id}`, membershipData);

  return response.data;
};

// DELETE MEMBERSHIP
const deleteMembership = async (id) => {
  const response = await API.delete(`/memberships/${id}`);
  return response.data;
};

// EXPORT MEMBERSHIP SERVICE
const membershipService = {
  createMembership,
  getAllMemberships,
  getMembershipById,
  updateMembership,
  deleteMembership,
};

export default membershipService;
