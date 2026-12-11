import API from "../../api/axios";

// Calculate BMI
const calculateBMI = async (bmiData) => {
  const response = await API.post("/bmi", bmiData);
  return response.data;
};

// Get BMI history (if supported by backend)
const getBMIHistory = async () => {
  const response = await API.get("/bmi/history");
  return response.data;
};
const bmiService = {
  calculateBMI,
  getBMIHistory,
};

export default bmiService;
