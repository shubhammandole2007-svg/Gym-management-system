import React, { useEffect, useState } from "react";
import {
  FaWeight,
  FaRulerVertical,
  FaCalculator,
  FaHeartbeat,
  FaHistory,
  FaArrowRight,
  FaCheckCircle,
  FaExclamationTriangle,
  FaChartLine,
  FaDumbbell,
} from "react-icons/fa";

import bmiService from "../../services/user/bmiService";
import "./BMI.css";

const BMI = () => {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");

  // GET BMI CATEGORY DETAILS
  const getCategoryDetails = (bmi) => {
    if (bmi < 18.5) {
      return {
        category: "Underweight",
        color: "#60a5fa",
        description: "Your BMI is below the recommended adult range.",
        icon: <FaExclamationTriangle />,
      };
    }

    if (bmi < 25) {
      return {
        category: "Normal Weight",
        color: "#22c55e",
        description: "Your BMI is within the recommended adult range.",
        icon: <FaCheckCircle />,
      };
    }

    if (bmi < 30) {
      return {
        category: "Overweight",
        color: "#f59e0b",
        description: "Your BMI is above the recommended adult range.",
        icon: <FaExclamationTriangle />,
      };
    }

    return {
      category: "Obese",
      color: "#ef4444",
      description: "Your BMI is in the obesity range.",
      icon: <FaExclamationTriangle />,
    };
  };

  // FETCH BMI HISTORY
  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);

      const response = await bmiService.getBMIHistory();

      setHistory(response.data || []);
    } catch (err) {
      console.error("BMI history error:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  // LOAD HISTORY
  useEffect(() => {
    fetchHistory();
  }, []);

  // CALCULATE BMI

  const handleCalculate = async (e) => {
    e.preventDefault();

    setError("");
    setResult(null);

    const heightValue = Number(height);
    const weightValue = Number(weight);

    if (
      !height ||
      !weight ||
      !Number.isFinite(heightValue) ||
      !Number.isFinite(weightValue) ||
      heightValue < 50 ||
      heightValue > 250 ||
      weightValue < 10 ||
      weightValue > 500
    ) {
      setError("Please enter valid height and weight.");
      return;
    }

    try {
      setLoading(true);

      // Send an object, not individual values
      const bmiData = {
        height: heightValue,
        weight: weightValue,
      };

      const response = await bmiService.calculateBMI(bmiData);

      if (response.success) {
        // Support both response.data and direct response formats
        const bmiResult = response.data || response;

        setResult(bmiResult);

        // Refresh BMI history
        await fetchHistory();
      } else {
        setError(response.message || "Unable to calculate BMI.");
      }
    } catch (err) {
      console.error("BMI calculation error:", err);

      setError(
        err.response?.data?.message ||
          "BMI calculation failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const categoryDetails = result ? getCategoryDetails(result.bmi) : null;

  return (
    <main className="bmi-page">
      {/* BACKGROUND */}
      <div className="bmi-background"></div>
      <div className="bmi-overlay"></div>

      {/* MAIN CONTENT */}
      <div className="bmi-container">
        {/* HERO SECTION */}
        <section className="bmi-hero">
          <div className="bmi-hero-content">
            <span className="bmi-label">
              <FaHeartbeat /> FITNESS HEALTH ANALYSIS
            </span>

            <h1>
              KNOW YOUR
              <br />
              <span>BODY MASS INDEX.</span>
            </h1>

            <p>
              Track your fitness progress, understand your body composition and
              take the next step towards a stronger, healthier you.
            </p>

            <div className="bmi-hero-stats">
              <div>
                <FaCalculator />
                <span>SMART BMI CALCULATOR</span>
              </div>

              <div>
                <FaChartLine />
                <span>TRACK YOUR PROGRESS</span>
              </div>
            </div>
          </div>

          <div className="bmi-hero-image">
            <div className="bmi-image-circle">
              <FaDumbbell />
            </div>
            <span>STRONGER EVERY DAY.</span>
          </div>
        </section>

        {/* CALCULATOR SECTION */}
        <section className="bmi-main-grid">
          {/* INPUT CARD */}
          <div className="bmi-calculator-card">
            <div className="bmi-card-heading">
              <span className="bmi-label">BMI CALCULATOR</span>

              <h2>
                CALCULATE YOUR
                <br />
                <span>BMI.</span>
              </h2>

              <p>Enter your details to calculate your BMI score.</p>
            </div>

            <form onSubmit={handleCalculate}>
              {/* HEIGHT */}
              <div className="bmi-input-group">
                <label htmlFor="bmi-height">
                  HEIGHT <span>(CM)</span>
                </label>

                <div className="bmi-input-box">
                  <FaRulerVertical />

                  <input
                    id="bmi-height"
                    type="number"
                    placeholder="Enter your height"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    min="50"
                    max="250"
                    step="0.1"
                    required
                  />

                  <span className="bmi-input-unit">CM</span>
                </div>
              </div>

              {/* WEIGHT */}
              <div className="bmi-input-group">
                <label htmlFor="bmi-weight">
                  WEIGHT <span>(KG)</span>
                </label>

                <div className="bmi-input-box">
                  <FaWeight />

                  <input
                    id="bmi-weight"
                    type="number"
                    placeholder="Enter your weight"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    min="10"
                    max="500"
                    step="0.1"
                    required
                  />

                  <span className="bmi-input-unit">KG</span>
                </div>
              </div>

              {/* ERROR */}
              {error && (
                <div className="bmi-error" role="alert">
                  <FaExclamationTriangle />
                  {error}
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="bmi-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  "CALCULATING..."
                ) : (
                  <>
                    CALCULATE BMI <FaArrowRight />
                  </>
                )}
              </button>
            </form>

            <div className="bmi-card-footer">
              <FaHeartbeat />
              <span>Your health journey starts with knowledge.</span>
            </div>
          </div>

          {/* RESULT CARD */}
          <div className="bmi-result-card">
            <div className="bmi-result-header">
              <span className="bmi-label">YOUR BMI RESULT</span>
              <FaChartLine />
            </div>

            {result ? (
              <div className="bmi-result-content">
                <div className="bmi-score-circle">
                  <div>
                    <span className="bmi-score">
                      {Number(result.bmi).toFixed(2)}
                    </span>
                    <small>BMI SCORE</small>
                  </div>
                </div>

                <div
                  className="bmi-category"
                  style={{ color: categoryDetails.color }}
                >
                  {categoryDetails.icon}
                  <span>{result.category}</span>
                </div>

                <p className="bmi-result-description">
                  {categoryDetails.description}
                </p>

                <div className="bmi-result-details">
                  <div>
                    <span>HEIGHT</span>
                    <strong>{result.height} CM</strong>
                  </div>

                  <div>
                    <span>WEIGHT</span>
                    <strong>{result.weight} KG</strong>
                  </div>
                </div>

                <div className="bmi-range-section">
                  <h4>BMI CLASSIFICATION</h4>

                  <div className="bmi-range-bar">
                    <span className="range-underweight"></span>
                    <span className="range-normal"></span>
                    <span className="range-overweight"></span>
                    <span className="range-obese"></span>
                  </div>

                  <div className="bmi-range-labels">
                    <span>Under</span>
                    <span>Normal</span>
                    <span>Over</span>
                    <span>Obese</span>
                  </div>

                  <p>
                    Standard adult BMI ranges are used for this classification.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bmi-empty-result">
                <div className="bmi-empty-icon">
                  <FaHeartbeat />
                </div>

                <h3>YOUR RESULT WILL APPEAR HERE</h3>

                <p>
                  Enter your height and weight to discover your BMI score and
                  category.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* BMI INFORMATION */}
        <section className="bmi-information">
          <div className="bmi-section-heading">
            <span className="bmi-label">UNDERSTAND YOUR NUMBERS</span>
            <h2>
              BMI <span>CATEGORIES.</span>
            </h2>
          </div>

          <div className="bmi-category-grid">
            <div className="bmi-category-card underweight">
              <span>01</span>
              <h3>UNDERWEIGHT</h3>
              <strong>BELOW 18.5</strong>
            </div>

            <div className="bmi-category-card normal">
              <span>02</span>
              <h3>NORMAL WEIGHT</h3>
              <strong>18.5 – 24.9</strong>
            </div>

            <div className="bmi-category-card overweight">
              <span>03</span>
              <h3>OVERWEIGHT</h3>
              <strong>25 – 29.9</strong>
            </div>

            <div className="bmi-category-card obese">
              <span>04</span>
              <h3>OBESE</h3>
              <strong>30 AND ABOVE</strong>
            </div>
          </div>
        </section>

        {/* BMI HISTORY */}
        <section className="bmi-history-section">
          <div className="bmi-history-heading">
            <div>
              <span className="bmi-label">YOUR FITNESS JOURNEY</span>

              <h2>
                BMI <span>HISTORY.</span>
              </h2>
            </div>

            <FaHistory />
          </div>

          {historyLoading ? (
            <p className="bmi-history-empty">Loading your BMI history...</p>
          ) : history.length > 0 ? (
            <div className="bmi-history-table-wrapper">
              <table className="bmi-history-table">
                <thead>
                  <tr>
                    <th>DATE</th>
                    <th>HEIGHT</th>
                    <th>WEIGHT</th>
                    <th>BMI</th>
                    <th>CATEGORY</th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item) => (
                    <tr key={item._id}>
                      <td>{new Date(item.createdAt).toLocaleDateString()}</td>

                      <td>{item.height} CM</td>

                      <td>{item.weight} KG</td>

                      <td className="bmi-history-score">
                        {Number(item.bmi).toFixed(2)}
                      </td>

                      <td>
                        <span
                          className={`bmi-history-badge ${item.category
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          {item.category}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bmi-history-empty">
              <FaHistory />
              <h3>NO BMI HISTORY YET</h3>
              <p>
                Your BMI calculations will appear here after you calculate your
                first result.
              </p>
            </div>
          )}
        </section>

        {/* FOOTER NOTE */}
        <div className="bmi-footer-note">
          <FaHeartbeat />

          <p>
            BMI is a screening tool, not a diagnosis. It does not directly
            measure body fat or distinguish muscle from fat. Consult a qualified
            healthcare professional for personalized health advice.
          </p>
        </div>
      </div>
    </main>
  );
};

export default BMI;
