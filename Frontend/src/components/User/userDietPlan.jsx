import React, { useCallback, useEffect, useState } from "react";

import {
  FaAppleAlt,
  FaFire,
  FaDrumstickBite,
  FaUtensils,
  FaClock,
  FaCapsules,
  FaClipboardCheck,
  FaUserTie,
  FaWeight,
  FaBullseye,
  FaSyncAlt,
  FaExclamationCircle,
} from "react-icons/fa";

import userDietService from "../../services/user/userDietService";

import "./UserDietPlan.css";

const UserDietPlan = () => {
  const [dietPlan, setDietPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDietPlan = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await userDietService.getMyDietPlan();
      console.log("Diet plan fetched:", response);

      setDietPlan(response.dietPlan || null);
    } catch (err) {
      console.error("Diet plan fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your diet plan. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDietPlan();
  }, [fetchDietPlan]);

  const totalMealCalories =
    dietPlan?.meals?.reduce(
      (total, meal) => total + Number(meal.calories || 0),
      0,
    ) || 0;

  const totalMealProtein =
    dietPlan?.meals?.reduce(
      (total, meal) => total + Number(meal.protein || 0),
      0,
    ) || 0;

  if (loading) {
    return (
      <div className="user-diet-loading">
        <div className="diet-loader"></div>
        <p>Loading your diet plan...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-diet-page">
        <div className="diet-error">
          <FaExclamationCircle />
          <h3>Something went wrong</h3>
          <p>{error}</p>

          <button onClick={fetchDietPlan}>
            <FaSyncAlt /> Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!dietPlan) {
    return (
      <div className="user-diet-page">
        <div className="diet-page-header">
          <div>
            <span className="diet-eyebrow">YOUR NUTRITION</span>
            <h1>My Diet Plan</h1>
            <p>Your trainer's nutrition recommendations will appear here.</p>
          </div>
          <FaAppleAlt className="diet-header-icon" />
        </div>

        <div className="diet-empty">
          <FaAppleAlt />
          <h2>No Diet Plan Yet</h2>
          <p>
            Your trainer hasn't assigned a diet plan yet. Please contact your
            trainer for your personalized nutrition plan.
          </p>
          <button onClick={fetchDietPlan}>
            <FaSyncAlt /> Refresh
          </button>
        </div>
      </div>
    );
  }

  const trainerName =
    dietPlan.trainerId?.fullName || dietPlan.trainerId?.name || "Your Trainer";

  return (
    <div className="user-diet-page">
      {/* HEADER */}
      <div className="diet-page-header">
        <div>
          <span className="diet-eyebrow">YOUR NUTRITION</span>
          <h1>My Diet Plan</h1>
          <p>Follow your trainer's nutrition recommendations.</p>
        </div>

        <button
          className="diet-refresh-btn"
          onClick={fetchDietPlan}
          title="Refresh diet plan"
        >
          <FaSyncAlt />
          Refresh
        </button>
      </div>

      {/* TRAINER INFORMATION */}
      <div className="diet-trainer-card">
        <div className="diet-trainer-icon">
          <FaUserTie />
        </div>

        <div>
          <span>DIET PLAN ASSIGNED BY</span>
          <h3>{trainerName}</h3>
          {dietPlan.trainerId?.email && <p>{dietPlan.trainerId.email}</p>}
        </div>
      </div>

      {/* GOAL INFORMATION */}
      <div className="diet-overview-grid">
        <div className="diet-overview-card">
          <div className="diet-overview-icon">
            <FaBullseye />
          </div>
          <div>
            <span>YOUR FITNESS GOAL</span>
            <h3>{dietPlan.goal || "Not specified"}</h3>
          </div>
        </div>

        <div className="diet-overview-card">
          <div className="diet-overview-icon">
            <FaWeight />
          </div>
          <div>
            <span>YOUR WEIGHT</span>
            <h3>
              {dietPlan.weight ? `${dietPlan.weight} kg` : "Not specified"}
            </h3>
          </div>
        </div>
      </div>

      {/* DAILY NUTRITION TARGETS */}
      <div className="diet-section">
        <div className="diet-section-heading">
          <div>
            <span className="diet-eyebrow">DAILY NUTRITION</span>
            <h2>Your Daily Targets</h2>
          </div>
          <FaFire className="diet-section-icon" />
        </div>

        <div className="diet-target-grid">
          <div className="diet-target-card calories">
            <div className="diet-target-icon">
              <FaFire />
            </div>
            <span>DAILY CALORIES</span>
            <h2>
              {Number(dietPlan.dailyCalories || 0).toLocaleString()}
              <small> kcal</small>
            </h2>
            <p>Your daily calorie target</p>
          </div>

          <div className="diet-target-card protein">
            <div className="diet-target-icon">
              <FaDrumstickBite />
            </div>
            <span>DAILY PROTEIN</span>
            <h2>
              {Number(dietPlan.dailyProtein || 0)}
              <small> g</small>
            </h2>
            <p>Your daily protein target</p>
          </div>
        </div>
      </div>

      {/* MEALS */}
      <div className="diet-section">
        <div className="diet-section-heading">
          <div>
            <span className="diet-eyebrow">YOUR FOOD SCHEDULE</span>
            <h2>Daily Meal Plan</h2>
          </div>
          <FaUtensils className="diet-section-icon" />
        </div>

        {dietPlan.meals?.length > 0 ? (
          <>
            <div className="diet-meal-summary">
              <span>{dietPlan.meals.length} Meals Assigned</span>
              <span>{totalMealCalories.toLocaleString()} kcal planned</span>
              <span>{totalMealProtein} g protein planned</span>
            </div>

            <div className="diet-meals-grid">
              {dietPlan.meals.map((meal, index) => (
                <div className="user-meal-card" key={meal._id || index}>
                  <div className="user-meal-top">
                    <div className="user-meal-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="user-meal-time">
                      <FaClock />
                      {meal.time}
                    </div>
                  </div>

                  <h3>{meal.name}</h3>

                  <p className="user-meal-food">{meal.food}</p>

                  <div className="user-meal-nutrition">
                    <div>
                      <FaFire />
                      <span>{meal.calories} kcal</span>
                    </div>

                    <div>
                      <FaDrumstickBite />
                      <span>{meal.protein} g protein</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="diet-section-empty">
            No meals have been added to your diet plan.
          </div>
        )}
      </div>

      {/* SUPPLEMENTS */}
      <div className="diet-section">
        <div className="diet-section-heading">
          <div>
            <span className="diet-eyebrow">ADDITIONAL INFORMATION</span>
            <h2>Supplements</h2>
          </div>
          <FaCapsules className="diet-section-icon" />
        </div>

        {dietPlan.supplements?.length > 0 ? (
          <div className="diet-supplements-grid">
            {dietPlan.supplements.map((supplement, index) => (
              <div
                className="user-supplement-card"
                key={supplement._id || index}
              >
                <div className="supplement-icon">
                  <FaCapsules />
                </div>

                <div className="supplement-content">
                  <span>{supplement.category}</span>
                  <h3>{supplement.name}</h3>

                  <p>
                    <strong>Dosage:</strong> {supplement.dosage}
                  </p>

                  <p>
                    <strong>Timing:</strong> {supplement.timing}
                  </p>

                  {supplement.note && (
                    <p className="supplement-note">{supplement.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="diet-section-empty">
            No supplements have been added.
          </div>
        )}

        <p className="diet-supplement-disclaimer">
          Follow your trainer's guidance and the product label. Check with a
          qualified healthcare professional if you have questions about
          supplement safety or suitability.
        </p>
      </div>

      {/* TRAINER NOTES */}
      <div className="diet-section">
        <div className="diet-section-heading">
          <div>
            <span className="diet-eyebrow">PERSONAL INSTRUCTIONS</span>
            <h2>Trainer Notes</h2>
          </div>
          <FaClipboardCheck className="diet-section-icon" />
        </div>

        <div className="diet-trainer-note">
          {dietPlan.trainerNote?.trim() ? (
            <p>{dietPlan.trainerNote}</p>
          ) : (
            <p>No additional instructions from your trainer.</p>
          )}
        </div>
      </div>

      {/* LAST UPDATED */}
      {dietPlan.updatedAt && (
        <div className="diet-last-updated">
          Last updated: {new Date(dietPlan.updatedAt).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default UserDietPlan;
