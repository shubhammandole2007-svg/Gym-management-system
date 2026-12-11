import API from "../../api/axios";

// GET ALL HOMEPAGE DATA
const getHomeData = async () => {
  const response = await API.get("/home");
  return response.data;
};

const homeService = {
  getHomeData,
};

export default homeService;
