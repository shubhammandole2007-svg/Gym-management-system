import React, { useCallback, useEffect, useState } from "react";
import "./TrainerDietManagement.css";
import trainerDietService from "../../services/trainer/trainerDietService";

const emptyMeal = {
  name: "",
  time: "",
  food: "",
  calories: "",
  protein: "",
};

const emptySupplement = {
  name: "",
  category: "",
  dosage: "",
  timing: "",
  note: "",
};

const createEmptyPlan = () => ({
  goal: "",
  weight: "",
  dailyCalories: 0,
  dailyProtein: 0,
  meals: [],
  supplements: [],
  trainerNote: "",
});

const getErrorMessage = (err) =>
  err.response?.data?.message ||
  err.message ||
  "Something went wrong. Please try again.";

const normalizePlan = (savedPlan) => ({
  goal: savedPlan?.goal || "",
  weight: savedPlan?.weight || "",
  dailyCalories: savedPlan?.dailyCalories ?? 0,
  dailyProtein: savedPlan?.dailyProtein ?? 0,
  meals: Array.isArray(savedPlan?.meals) ? savedPlan.meals : [],
  supplements: Array.isArray(savedPlan?.supplements)
    ? savedPlan.supplements
    : [],
  trainerNote: savedPlan?.trainerNote || "",
});

function TrainerDietManagement() {
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState("");
  const [plan, setPlan] = useState(createEmptyPlan);

  const [mealForm, setMealForm] = useState({ ...emptyMeal });
  const [supplementForm, setSupplementForm] = useState({
    ...emptySupplement,
  });

  const [showMealForm, setShowMealForm] = useState(false);
  const [showSupplementForm, setShowSupplementForm] = useState(false);

  const [loadingMembers, setLoadingMembers] = useState(true);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const member = members.find(
    (item) => String(item._id) === String(selectedMember),
  );

  // FETCH ASSIGNED MEMBERS
  const fetchMembers = useCallback(async () => {
    try {
      setLoadingMembers(true);
      setError("");

      const response = await trainerDietService.getDietMembers();
      const memberList = response?.members || [];

      setMembers(memberList);

      if (memberList.length > 0) {
        setSelectedMember((current) => {
          const stillAssigned = memberList.some(
            (item) => String(item._id) === String(current),
          );

          return stillAssigned ? current : String(memberList[0]._id);
        });
      } else {
        setSelectedMember("");
        setPlan(createEmptyPlan());
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setMembers([]);
      setSelectedMember("");
      setPlan(createEmptyPlan());
    } finally {
      setLoadingMembers(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // FETCH SELECTED MEMBER'S DIET PLAN
  const fetchDietPlan = useCallback(async () => {
    if (!selectedMember) {
      setPlan(createEmptyPlan());
      setLoadingPlan(false);
      return;
    }

    try {
      setLoadingPlan(true);
      setError("");
      setSuccess("");
      setPlan(createEmptyPlan());

      const response =
        await trainerDietService.getMemberDietPlan(selectedMember);

      setPlan(normalizePlan(response?.dietPlan));
    } catch (err) {
      setError(getErrorMessage(err));
      setPlan(createEmptyPlan());
    } finally {
      setLoadingPlan(false);
    }

    setMealForm({ ...emptyMeal });
    setSupplementForm({ ...emptySupplement });
    setShowMealForm(false);
    setShowSupplementForm(false);
  }, [selectedMember]);

  useEffect(() => {
    fetchDietPlan();
  }, [fetchDietPlan]);

  // CHANGE SELECTED MEMBER
  const handleMemberChange = (e) => {
    setSelectedMember(e.target.value);
    setError("");
    setSuccess("");
  };

  // PLAN FIELD CHANGE
  const handlePlanChange = (e) => {
    const { name, value } = e.target;

    setPlan((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // ADD MEAL
  const addMeal = (e) => {
    e.preventDefault();

    const calories = Number(mealForm.calories);
    const protein = Number(mealForm.protein);

    if (
      !mealForm.name.trim() ||
      !mealForm.time ||
      !mealForm.food.trim() ||
      mealForm.calories === "" ||
      mealForm.protein === "" ||
      !Number.isFinite(calories) ||
      !Number.isFinite(protein) ||
      calories < 0 ||
      protein < 0
    ) {
      setError("Please enter valid meal details and nutrition values.");
      return;
    }

    const newMeal = {
      ...mealForm,
      _id: `temp-${Date.now()}-${Math.random()}`,
      name: mealForm.name.trim(),
      food: mealForm.food.trim(),
      calories,
      protein,
    };

    setPlan((prev) => ({
      ...prev,
      meals: [...prev.meals, newMeal],
    }));

    setMealForm({ ...emptyMeal });
    setShowMealForm(false);
    setError("");
    setSuccess("");
  };

  // DELETE MEAL
  const deleteMeal = (id) => {
    setPlan((prev) => ({
      ...prev,
      meals: prev.meals.filter((meal) => meal._id !== id),
    }));

    setSuccess("");
  };

  // ADD SUPPLEMENT
  const addSupplement = (e) => {
    e.preventDefault();

    if (
      !supplementForm.name.trim() ||
      !supplementForm.category.trim() ||
      !supplementForm.dosage.trim() ||
      !supplementForm.timing.trim()
    ) {
      setError("Please complete all required supplement fields.");
      return;
    }

    const newSupplement = {
      ...supplementForm,
      _id: `temp-${Date.now()}-${Math.random()}`,
      name: supplementForm.name.trim(),
      category: supplementForm.category.trim(),
      dosage: supplementForm.dosage.trim(),
      timing: supplementForm.timing.trim(),
      note: supplementForm.note.trim(),
    };

    setPlan((prev) => ({
      ...prev,
      supplements: [...prev.supplements, newSupplement],
    }));

    setSupplementForm({ ...emptySupplement });
    setShowSupplementForm(false);
    setError("");
    setSuccess("");
  };

  // DELETE SUPPLEMENT
  const deleteSupplement = (id) => {
    setPlan((prev) => ({
      ...prev,
      supplements: prev.supplements.filter((item) => item._id !== id),
    }));

    setSuccess("");
  };

  // SAVE COMPLETE DIET PLAN
  const saveDietPlan = async (e) => {
    if (e) e.preventDefault();

    if (!selectedMember) {
      setError("Please select a member.");
      return;
    }

    if (
      !Number.isFinite(Number(plan.dailyCalories)) ||
      !Number.isFinite(Number(plan.dailyProtein)) ||
      Number(plan.dailyCalories) < 0 ||
      Number(plan.dailyProtein) < 0
    ) {
      setError("Please enter valid, non-negative nutrition targets.");
      return;
    }

    const invalidMeal = plan.meals.some(
      (meal) =>
        !meal.name?.trim() ||
        !meal.food?.trim() ||
        !meal.time ||
        !Number.isFinite(Number(meal.calories)) ||
        !Number.isFinite(Number(meal.protein)) ||
        Number(meal.calories) < 0 ||
        Number(meal.protein) < 0,
    );

    if (invalidMeal) {
      setError("One or more meals contain invalid information.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const dietData = {
        goal: plan.goal,
        weight: plan.weight,
        dailyCalories: Number(plan.dailyCalories),
        dailyProtein: Number(plan.dailyProtein),
        meals: plan.meals.map(({ _id, ...meal }) => meal),
        supplements: plan.supplements.map(
          ({ _id, ...supplement }) => supplement,
        ),
        trainerNote: plan.trainerNote,
      };

      const response = await trainerDietService.saveMemberDietPlan(
        selectedMember,
        dietData,
      );

      if (response?.dietPlan) {
        setPlan(normalizePlan(response.dietPlan));
      }

      setSuccess("Diet plan saved successfully!");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // DELETE COMPLETE DIET PLAN
  const deleteDietPlan = async () => {
    if (!selectedMember || saving || deleting) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this member's complete diet plan?",
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await trainerDietService.deleteMemberDietPlan(selectedMember);

      setPlan(createEmptyPlan());
      setSuccess("Diet plan deleted successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  // NUTRITION CALCULATIONS
  const totalCalories = plan.meals.reduce(
    (total, meal) => total + Number(meal.calories || 0),
    0,
  );

  const totalProtein = plan.meals.reduce(
    (total, meal) => total + Number(meal.protein || 0),
    0,
  );

  const calorieTarget = Number(plan.dailyCalories) || 0;
  const proteinTarget = Number(plan.dailyProtein) || 0;

  const caloriePercentage = calorieTarget
    ? Math.min((totalCalories / calorieTarget) * 100, 100)
    : 0;

  const proteinPercentage = proteinTarget
    ? Math.min((totalProtein / proteinTarget) * 100, 100)
    : 0;

  return (
    <div className="diet-dashboard">
      <header className="diet-header">
        <div>
          <span className="section-label">GYM MANAGEMENT SYSTEM</span>

          <h1>Diet & Supplement Management</h1>

          <p>
            Manage member nutrition, diet plans and supplement recommendations.
          </p>
        </div>

        <div className="header-status">
          <span className="status-dot"></span>
          Trainer Dashboard
        </div>
      </header>

      {error && (
        <div className="diet-alert error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="diet-alert success" role="status">
          {success}
        </div>
      )}

      {/* MEMBER SELECTION */}
      <section className="member-selector">
        <div>
          <label htmlFor="diet-member-select">Select Gym Member</label>

          <select
            id="diet-member-select"
            value={selectedMember}
            onChange={handleMemberChange}
            disabled={loadingMembers || members.length === 0}
          >
            {loadingMembers && <option value="">Loading members...</option>}

            {!loadingMembers && members.length === 0 && (
              <option value="">No assigned members</option>
            )}

            {members.map((item) => (
              <option key={item._id} value={item._id}>
                {item.fullName || item.email}
              </option>
            ))}
          </select>
        </div>

        {member && (
          <div className="member-profile">
            <div className="member-avatar">
              {(member.fullName || member.email || "M").charAt(0).toUpperCase()}
            </div>

            <div>
              <h3>{member.fullName || "Member"}</h3>
              <p>{member.email}</p>
            </div>
          </div>
        )}
      </section>

      {loadingPlan ? (
        <div className="diet-panel">
          <h3>Loading member diet plan...</h3>
        </div>
      ) : !member ? (
        <div className="diet-panel">
          <h3>No assigned members available.</h3>
          <p>
            Assign members to your trainer account to manage their diet plans.
          </p>
        </div>
      ) : (
        <>
          {/* NUTRITION TARGETS */}
          <section className="diet-panel diet-target-panel">
            <div className="panel-heading">
              <div>
                <span className="section-label">MEMBER INFORMATION</span>
                <h2>Nutrition Targets</h2>
              </div>
            </div>

            <div className="diet-target-grid">
              <div>
                <label htmlFor="diet-goal">Fitness Goal</label>
                <input
                  id="diet-goal"
                  name="goal"
                  value={plan.goal}
                  onChange={handlePlanChange}
                  placeholder="e.g. Muscle Gain"
                />
              </div>

              <div>
                <label htmlFor="diet-weight">Current Weight</label>
                <input
                  id="diet-weight"
                  name="weight"
                  value={plan.weight}
                  onChange={handlePlanChange}
                  placeholder="e.g. 72 kg"
                />
              </div>

              <div>
                <label htmlFor="diet-calories">
                  Daily Calorie Target (kcal)
                </label>
                <input
                  id="diet-calories"
                  type="number"
                  min="0"
                  name="dailyCalories"
                  value={plan.dailyCalories}
                  onChange={handlePlanChange}
                />
              </div>

              <div>
                <label htmlFor="diet-protein">Daily Protein Target (g)</label>
                <input
                  id="diet-protein"
                  type="number"
                  min="0"
                  name="dailyProtein"
                  value={plan.dailyProtein}
                  onChange={handlePlanChange}
                />
              </div>
            </div>
          </section>

          {/* STATS */}
          <section className="diet-stats">
            <div className="diet-card">
              <span>Daily Calories</span>
              <h2>
                {totalCalories} <small>kcal</small>
              </h2>
              <p>Target: {calorieTarget} kcal</p>
            </div>

            <div className="diet-card">
              <span>Protein Intake</span>
              <h2>{totalProtein}g</h2>
              <p>Target: {proteinTarget}g</p>
            </div>

            <div className="diet-card">
              <span>Meals Planned</span>
              <h2>{plan.meals.length}</h2>
              <p>Daily meal schedule</p>
            </div>

            <div className="diet-card">
              <span>Supplements</span>
              <h2>{plan.supplements.length}</h2>
              <p>Recommended items</p>
            </div>
          </section>

          <section className="diet-content">
            {/* MEALS */}
            <div className="diet-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-label">NUTRITION PLAN</span>
                  <h2>Member Diet Plan</h2>
                </div>

                <button
                  type="button"
                  className="orange-btn"
                  onClick={() => setShowMealForm((prev) => !prev)}
                >
                  {showMealForm ? "Cancel" : "+ Add Meal"}
                </button>
              </div>

              {showMealForm && (
                <form className="diet-form" onSubmit={addMeal}>
                  <h3>Add New Meal</h3>

                  <input
                    placeholder="Meal Name"
                    value={mealForm.name}
                    onChange={(e) =>
                      setMealForm({
                        ...mealForm,
                        name: e.target.value,
                      })
                    }
                    required
                  />

                  <input
                    type="time"
                    value={mealForm.time}
                    onChange={(e) =>
                      setMealForm({
                        ...mealForm,
                        time: e.target.value,
                      })
                    }
                    required
                  />

                  <input
                    placeholder="Food Details"
                    value={mealForm.food}
                    onChange={(e) =>
                      setMealForm({
                        ...mealForm,
                        food: e.target.value,
                      })
                    }
                    required
                  />

                  <div className="form-row">
                    <input
                      type="number"
                      min="0"
                      placeholder="Calories"
                      value={mealForm.calories}
                      onChange={(e) =>
                        setMealForm({
                          ...mealForm,
                          calories: e.target.value,
                        })
                      }
                      required
                    />

                    <input
                      type="number"
                      min="0"
                      placeholder="Protein (g)"
                      value={mealForm.protein}
                      onChange={(e) =>
                        setMealForm({
                          ...mealForm,
                          protein: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <button className="orange-btn" type="submit">
                    Add Meal
                  </button>
                </form>
              )}

              <div className="meal-list">
                {plan.meals.map((meal, index) => (
                  <div className="meal-item" key={meal._id || index}>
                    <div className="meal-number">{index + 1}</div>

                    <div className="meal-info">
                      <h3>{meal.name}</h3>
                      <p>{meal.food}</p>
                      <span>{meal.time}</span>
                    </div>

                    <div className="meal-nutrition">
                      <strong>{meal.calories} kcal</strong>
                      <span>{meal.protein}g Protein</span>
                    </div>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteMeal(meal._id)}
                      aria-label={`Delete ${meal.name}`}
                    >
                      ×
                    </button>
                  </div>
                ))}

                {plan.meals.length === 0 && (
                  <p className="empty-message">No meals added yet.</p>
                )}
              </div>
            </div>

            {/* NUTRITION ANALYSIS */}
            <div className="diet-panel">
              <span className="section-label">NUTRITION ANALYSIS</span>
              <h2>Daily Nutrition</h2>

              <div className="macro-item">
                <div>
                  <span>Calories</span>
                  <strong>
                    {totalCalories} / {calorieTarget} kcal
                  </strong>
                </div>

                <div
                  className="progress"
                  role="progressbar"
                  aria-valuenow={Math.round(caloriePercentage)}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label="Calorie target progress"
                >
                  <span style={{ width: `${caloriePercentage}%` }} />
                </div>
              </div>

              <div className="macro-item">
                <div>
                  <span>Protein</span>
                  <strong>
                    {totalProtein} / {proteinTarget} g
                  </strong>
                </div>

                <div
                  className="progress"
                  role="progressbar"
                  aria-valuenow={Math.round(proteinPercentage)}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label="Protein target progress"
                >
                  <span style={{ width: `${proteinPercentage}%` }} />
                </div>
              </div>

              <div className="diet-note">
                <h3>Trainer's Note</h3>

                <textarea
                  name="trainerNote"
                  value={plan.trainerNote}
                  onChange={handlePlanChange}
                  placeholder="Write nutrition instructions for member..."
                />
              </div>
            </div>
          </section>

          {/* SUPPLEMENTS */}
          <section className="diet-panel supplement-panel">
            <div className="panel-heading">
              <div>
                <span className="section-label">FITNESS SUPPLEMENTATION</span>
                <h2>Supplement Recommendations</h2>
              </div>

              <button
                type="button"
                className="orange-btn"
                onClick={() => setShowSupplementForm((prev) => !prev)}
              >
                {showSupplementForm ? "Cancel" : "+ Add Supplement"}
              </button>
            </div>

            {showSupplementForm && (
              <form
                className="diet-form supplement-form"
                onSubmit={addSupplement}
              >
                <h3>Recommend New Supplement</h3>

                <input
                  placeholder="Supplement Name"
                  value={supplementForm.name}
                  onChange={(e) =>
                    setSupplementForm({
                      ...supplementForm,
                      name: e.target.value,
                    })
                  }
                  required
                />

                <input
                  placeholder="Category"
                  value={supplementForm.category}
                  onChange={(e) =>
                    setSupplementForm({
                      ...supplementForm,
                      category: e.target.value,
                    })
                  }
                  required
                />

                <input
                  placeholder="Dosage / Product Label Instructions"
                  value={supplementForm.dosage}
                  onChange={(e) =>
                    setSupplementForm({
                      ...supplementForm,
                      dosage: e.target.value,
                    })
                  }
                  required
                />

                <input
                  placeholder="Recommended Timing"
                  value={supplementForm.timing}
                  onChange={(e) =>
                    setSupplementForm({
                      ...supplementForm,
                      timing: e.target.value,
                    })
                  }
                  required
                />

                <input
                  placeholder="Trainer's Reason / Note"
                  value={supplementForm.note}
                  onChange={(e) =>
                    setSupplementForm({
                      ...supplementForm,
                      note: e.target.value,
                    })
                  }
                />

                <button className="orange-btn" type="submit">
                  Add Recommendation
                </button>
              </form>
            )}

            <div className="supplement-grid">
              {plan.supplements.map((item, index) => (
                <div className="supplement-card" key={item._id || index}>
                  <div className="supplement-icon">✦</div>

                  <span className="supplement-category">{item.category}</span>

                  <h3>{item.name}</h3>

                  <div className="supplement-detail">
                    <span>Dosage / Label</span>
                    <strong>{item.dosage}</strong>
                  </div>

                  <div className="supplement-detail">
                    <span>Timing</span>
                    <strong>{item.timing}</strong>
                  </div>

                  {item.note && <p>{item.note}</p>}

                  <button
                    type="button"
                    className="delete-supplement"
                    onClick={() => deleteSupplement(item._id)}
                  >
                    Remove Recommendation
                  </button>
                </div>
              ))}

              {plan.supplements.length === 0 && (
                <p className="empty-message">No supplements recommended yet.</p>
              )}
            </div>

            <p className="safety-note">
              Supplement recommendations should be individualized. Check member
              health history, allergies, medications and product quality. Refer
              medical or clinical questions to a qualified healthcare
              professional.
            </p>
          </section>

          {/* SAVE / DELETE */}
          <div className="diet-save-actions">
            <button
              type="button"
              className="orange-btn"
              onClick={saveDietPlan}
              disabled={saving || deleting}
            >
              {saving ? "Saving..." : "Save Diet Plan"}
            </button>

            <button
              type="button"
              className="delete-supplement"
              onClick={deleteDietPlan}
              disabled={saving || deleting}
            >
              {deleting ? "Deleting..." : "Delete Complete Diet Plan"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default TrainerDietManagement;
