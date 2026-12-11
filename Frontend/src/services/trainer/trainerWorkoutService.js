import API from "../../api/axios";

// GET TRAINER ASSIGNED MEMBERS
const getTrainerAssignedMembers = async () => {
  const response = await API.get("/trainer/workouts/members");
  return response.data;
};

// GET ALL TRAINER WORKOUTS
const getTrainerWorkouts = async () => {
  const response = await API.get("/trainer/workouts");
  return response.data;
};

// CREATE TRAINER WORKOUT
const createTrainerWorkout = async (workoutData) => {
  const response = await API.post("/trainer/workouts", workoutData);

  return response.data;
};

// UPDATE TRAINER WORKOUT
const updateTrainerWorkout = async (workoutId, workoutData) => {
  const response = await API.put(`/trainer/workouts/${workoutId}`, workoutData);

  return response.data;
};

// UPDATE WORKOUT STATUS
const updateTrainerWorkoutStatus = async (workoutId, status) => {
  const response = await API.patch(`/trainer/workouts/${workoutId}/status`, {
    status,
  });

  return response.data;
};

// DELETE TRAINER WORKOUT
const deleteTrainerWorkout = async (workoutId) => {
  const response = await API.delete(`/trainer/workouts/${workoutId}`);

  return response.data;
};

const trainerWorkoutService = {
  getTrainerAssignedMembers,
  getTrainerWorkouts,
  createTrainerWorkout,
  updateTrainerWorkout,
  updateTrainerWorkoutStatus,
  deleteTrainerWorkout,
};

export default trainerWorkoutService;
