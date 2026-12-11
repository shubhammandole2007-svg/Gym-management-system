import React, { useEffect, useState } from "react";
import {
  FaAppleAlt,
  FaSearch,
  FaFire,
  FaDumbbell,
  FaUser,
  FaUserTie,
  FaUtensils,
  FaPills,
  FaEye,
  FaTimes,
  FaSyncAlt,
} from "react-icons/fa";

import { getAllDietPlans } from "../../services/admin/adminDietService";
import "./AdminDietPlans.css";

const AdminDietPlans = () => {
  const [dietPlans, setDietPlans] = useState([]);
  const [filteredPlans, setFilteredPlans] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDietPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllDietPlans();

      const plans = response.dietPlans || [];

      setDietPlans(plans);
      setFilteredPlans(plans);
    } catch (err) {
      console.error("Fetch diet plans error:", err);

      setError(err.response?.data?.message || "Failed to load diet plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDietPlans();
  }, []);

  useEffect(() => {
    const value = search.toLowerCase().trim();

    const filtered = dietPlans.filter((plan) => {
      const memberName = plan.userId?.fullName || "";
      const memberEmail = plan.userId?.email || "";
      const trainerName =
        plan.trainerId?.fullName || plan.trainerId?.name || "";
      const goal = plan.goal || "";

      return (
        memberName.toLowerCase().includes(value) ||
        memberEmail.toLowerCase().includes(value) ||
        trainerName.toLowerCase().includes(value) ||
        goal.toLowerCase().includes(value)
      );
    });

    setFilteredPlans(filtered);
  }, [search, dietPlans]);

  const totalCalories = dietPlans.reduce(
    (total, plan) => total + Number(plan.dailyCalories || 0),
    0,
  );

  const totalProtein = dietPlans.reduce(
    (total, plan) => total + Number(plan.dailyProtein || 0),
    0,
  );

  return (
    <div className="admin-diet-page">
      {/* HEADER */}
      <div className="admin-diet-header">
        <div>
          <span className="admin-diet-subtitle">FITNESS MANAGEMENT</span>

          <h1>
            <FaAppleAlt /> Diet Plans
          </h1>

          <p>Monitor diet plans assigned to gym members by trainers.</p>
        </div>

        <button
          className="admin-diet-refresh"
          onClick={fetchDietPlans}
          disabled={loading}
        >
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="admin-diet-stats">
        <div className="admin-diet-stat-card">
          <div className="admin-diet-stat-icon">
            <FaAppleAlt />
          </div>

          <div>
            <span>Total Diet Plans</span>
            <h2>{dietPlans.length}</h2>
          </div>
        </div>

        <div className="admin-diet-stat-card">
          <div className="admin-diet-stat-icon">
            <FaFire />
          </div>

          <div>
            <span>Total Daily Calories</span>
            <h2>{totalCalories.toLocaleString()}</h2>
          </div>
        </div>

        <div className="admin-diet-stat-card">
          <div className="admin-diet-stat-icon">
            <FaDumbbell />
          </div>

          <div>
            <span>Total Daily Protein</span>
            <h2>{totalProtein.toLocaleString()} g</h2>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="admin-diet-toolbar">
        <div className="admin-diet-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search member, trainer or goal..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span className="admin-diet-count">
          Showing {filteredPlans.length} of {dietPlans.length} plans
        </span>
      </div>

      {/* CONTENT */}
      {loading ? (
        <div className="admin-diet-message">Loading diet plans...</div>
      ) : error ? (
        <div className="admin-diet-error">
          {error}
          <button onClick={fetchDietPlans}>Try Again</button>
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="admin-diet-empty">
          <FaAppleAlt />
          <h3>No Diet Plans Found</h3>
          <p>
            {search
              ? "Try searching with another member name or goal."
              : "No diet plans have been assigned yet."}
          </p>
        </div>
      ) : (
        <div className="admin-diet-table-wrapper">
          <table className="admin-diet-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Trainer</th>
                <th>Goal</th>
                <th>Weight</th>
                <th>Calories</th>
                <th>Protein</th>
                <th>Meals</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredPlans.map((plan) => (
                <tr key={plan._id}>
                  <td>
                    <div className="admin-diet-person">
                      <div className="admin-diet-avatar">
                        <FaUser />
                      </div>

                      <div>
                        <strong>
                          {plan.userId?.fullName || "Unknown Member"}
                        </strong>
                        <span>{plan.userId?.email || "Email unavailable"}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="admin-diet-trainer">
                      <FaUserTie />
                      {plan.trainerId?.fullName ||
                        plan.trainerId?.name ||
                        "Not available"}
                    </div>
                  </td>

                  <td>
                    <span className="admin-diet-goal">
                      {plan.goal || "Not specified"}
                    </span>
                  </td>

                  <td>{plan.weight ? `${plan.weight} kg` : "-"}</td>

                  <td>
                    <strong>{plan.dailyCalories || 0} kcal</strong>
                  </td>

                  <td>
                    <strong>{plan.dailyProtein || 0} g</strong>
                  </td>

                  <td>{plan.meals?.length || 0}</td>

                  <td>
                    <button
                      className="admin-diet-view-btn"
                      onClick={() => setSelectedPlan(plan)}
                    >
                      <FaEye /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* DIET PLAN DETAILS MODAL */}
      {selectedPlan && (
        <div
          className="admin-diet-modal-overlay"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="admin-diet-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-diet-modal-header">
              <div>
                <span>MEMBER DIET DETAILS</span>
                <h2>Diet Plan</h2>
              </div>

              <button onClick={() => setSelectedPlan(null)}>
                <FaTimes />
              </button>
            </div>

            <div className="admin-diet-modal-body">
              <div className="admin-diet-detail-grid">
                <div>
                  <span>Member</span>
                  <strong>{selectedPlan.userId?.fullName || "Unknown"}</strong>
                </div>

                <div>
                  <span>Trainer</span>
                  <strong>
                    {selectedPlan.trainerId?.fullName ||
                      selectedPlan.trainerId?.name ||
                      "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Goal</span>
                  <strong>{selectedPlan.goal || "-"}</strong>
                </div>

                <div>
                  <span>Weight</span>
                  <strong>
                    {selectedPlan.weight ? `${selectedPlan.weight} kg` : "-"}
                  </strong>
                </div>

                <div>
                  <span>Daily Calories</span>
                  <strong>{selectedPlan.dailyCalories || 0} kcal</strong>
                </div>

                <div>
                  <span>Daily Protein</span>
                  <strong>{selectedPlan.dailyProtein || 0} g</strong>
                </div>
              </div>

              <div className="admin-diet-section">
                <h3>
                  <FaUtensils /> Meal Schedule
                </h3>

                {selectedPlan.meals?.length ? (
                  selectedPlan.meals.map((meal) => (
                    <div className="admin-diet-meal" key={meal._id}>
                      <div>
                        <strong>{meal.name}</strong>
                        <span>{meal.time}</span>
                      </div>

                      <p>{meal.food}</p>

                      <div className="admin-diet-meal-nutrition">
                        <span>{meal.calories} kcal</span>
                        <span>{meal.protein} g protein</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="admin-diet-no-data">No meals added.</p>
                )}
              </div>

              <div className="admin-diet-section">
                <h3>
                  <FaPills /> Supplements
                </h3>

                {selectedPlan.supplements?.length ? (
                  selectedPlan.supplements.map((supplement) => (
                    <div className="admin-diet-supplement" key={supplement._id}>
                      <strong>{supplement.name}</strong>
                      <span>{supplement.category}</span>
                      <p>Dosage: {supplement.dosage}</p>
                      <p>Timing: {supplement.timing}</p>

                      {supplement.note && <p>Note: {supplement.note}</p>}
                    </div>
                  ))
                ) : (
                  <p className="admin-diet-no-data">No supplements added.</p>
                )}
              </div>

              <div className="admin-diet-section">
                <h3>Trainer Note</h3>
                <p className="admin-diet-note">
                  {selectedPlan.trainerNote || "No trainer note available."}
                </p>
              </div>

              <p className="admin-diet-updated">
                Last updated:{" "}
                {selectedPlan.updatedAt
                  ? new Date(selectedPlan.updatedAt).toLocaleString()
                  : "-"}
              </p>
            </div>

            <div className="admin-diet-modal-footer">
              <button onClick={() => setSelectedPlan(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDietPlans;
