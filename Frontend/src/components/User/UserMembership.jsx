import React, { useEffect, useState } from "react";
import {
  FaDumbbell,
  FaCheckCircle,
  FaCrown,
  FaStar,
  FaArrowRight,
  FaMoneyBillWave,
  FaCalendarAlt,
  FaTimesCircle,
} from "react-icons/fa";

import membershipService from "../../services/membershipService";
import "./UserMembership.css";

const getPlanIcon = (plan, index) => {
  if (plan.popular) return <FaStar />;
  if (index === 2) return <FaCrown />;
  return <FaDumbbell />;
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const UserMembership = () => {
  const [membershipPlans, setMembershipPlans] = useState([]);
  const [myMembership, setMyMembership] = useState(null);

  const [selectedPlan, setSelectedPlan] = useState("");
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch available plans and logged-in user's membership
  const fetchMembershipData = async () => {
    try {
      setLoading(true);
      setError("");

      const [plansResult, myMembershipResult] = await Promise.allSettled([
        membershipService.getAllMemberships(),
        membershipService.getMyMembership(),
      ]);

      if (plansResult.status === "fulfilled") {
        setMembershipPlans(plansResult.value.memberships || []);
      } else {
        setError(
          plansResult.reason?.response?.data?.message ||
            "Unable to load membership plans.",
        );
      }

      if (myMembershipResult.status === "fulfilled") {
        const response = myMembershipResult.value;

        setMyMembership(
          response.enrollment ||
            response.userMembership ||
            response.membership ||
            null,
        );
      } else {
        // A 404 can mean the user has not enrolled yet.
        if (myMembershipResult.reason?.response?.status === 404) {
          setMyMembership(null);
        } else {
          setMyMembership(null);
        }
      }
    } catch (err) {
      setError("Unable to load membership information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembershipData();
  }, []);

  // Enroll in selected membership
  const handleEnroll = async () => {
    setError("");
    setSuccess("");

    if (!selectedPlan) {
      setError("Please select a membership plan.");
      return;
    }

    if (myMembership?.status === "Active") {
      setError("You already have an active membership.");
      return;
    }

    try {
      setEnrolling(true);

      await membershipService.enrollMembership(selectedPlan, "Cash");

      setSuccess(
        "Enrollment successful! Please complete your cash payment at the gym.",
      );

      setSelectedPlan("");

      await fetchMembershipData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Enrollment failed. Please try again.",
      );
    } finally {
      setEnrolling(false);
    }
  };

  // Cancel user's own membership
  const handleCancelMembership = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel your membership?",
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setError("");
      setSuccess("");

      await membershipService.cancelMembership();

      setSuccess("Your membership has been cancelled successfully.");

      setMyMembership(null);

      await fetchMembershipData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to cancel membership. Please try again.",
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <main className="user-membership-page">
        <p>Loading membership information...</p>
      </main>
    );
  }

  // Populated membership details from backend
  const currentPlan = myMembership?.membershipId;

  return (
    <main className="user-membership-page">
      <div className="membership-header">
        <span className="membership-label">STRONGER FITNESS</span>

        <h1>
          CHOOSE YOUR <span>MEMBERSHIP.</span>
        </h1>

        <p>
          Select the membership program that matches your fitness goals and
          start your transformation today.
        </p>
      </div>

      {error && (
        <div className="membership-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="membership-success" role="status">
          <FaCheckCircle />
          {success}
        </div>
      )}

      {/* MY MEMBERSHIP SECTION */}

      <section className="my-membership-section">
        <div className="my-membership-heading">
          <h2>MY MEMBERSHIP</h2>
          <p>View your current membership details.</p>
        </div>

        {myMembership ? (
          <div className="my-membership-card">
            <div className="my-membership-top">
              <div>
                <span className="my-membership-label">CURRENT PLAN</span>

                <h3>{currentPlan?.name || "My Membership"}</h3>
              </div>

              <span
                className={`my-membership-status ${myMembership.status?.toLowerCase()}`}
              >
                {myMembership.status}
              </span>
            </div>

            <h2 className="my-membership-price">
              ₹
              {Number(
                myMembership.amount || currentPlan?.price || 0,
              ).toLocaleString("en-IN")}
            </h2>

            <div className="my-membership-details">
              <div>
                <FaCalendarAlt />
                <span>
                  <strong>Start Date</strong>
                  {formatDate(myMembership.startDate)}
                </span>
              </div>

              <div>
                <FaCalendarAlt />
                <span>
                  <strong>End Date</strong>
                  {formatDate(myMembership.endDate)}
                </span>
              </div>

              <div>
                <FaMoneyBillWave />
                <span>
                  <strong>Payment Method</strong>
                  {myMembership.paymentMethod || "Cash"}
                </span>
              </div>
            </div>

            {myMembership.status === "Active" && (
              <button
                type="button"
                className="membership-cancel-btn"
                onClick={handleCancelMembership}
                disabled={cancelling}
              >
                <FaTimesCircle />
                {cancelling ? "CANCELLING..." : "CANCEL MEMBERSHIP"}
              </button>
            )}
          </div>
        ) : (
          <div className="no-membership-card">
            <FaDumbbell />

            <h3>No Active Membership</h3>

            <p>
              You have not enrolled in a membership plan yet. Choose a plan
              below to get started.
            </p>
          </div>
        )}
      </section>

      {/* AVAILABLE MEMBERSHIP PLANS */}

      {!myMembership && (
        <>
          <div className="available-membership-heading">
            <h2>AVAILABLE MEMBERSHIP PLANS</h2>
            <p>Choose the plan that works best for you.</p>
          </div>

          {membershipPlans.filter((plan) => plan.status === "Active").length ===
          0 ? (
            <p className="membership-empty">
              No membership plans are currently available.
            </p>
          ) : (
            <div className="membership-grid">
              {membershipPlans
                .filter((plan) => plan.status === "Active")
                .map((plan, index) => (
                  <div
                    key={plan._id}
                    className={`membership-card ${
                      selectedPlan === plan._id ? "selected" : ""
                    } ${plan.popular ? "popular" : ""}`}
                  >
                    {plan.popular && (
                      <span className="membership-popular">MOST POPULAR</span>
                    )}

                    <div className="membership-icon">
                      {getPlanIcon(plan, index)}
                    </div>

                    <h2>{plan.name}</h2>

                    <p className="membership-description">{plan.description}</p>

                    <h2 className="membership-price">
                      ₹{Number(plan.price).toLocaleString("en-IN")}
                    </h2>

                    <p className="membership-duration">{plan.duration}</p>

                    <div className="membership-divider"></div>

                    <h3>MEMBERSHIP BENEFITS</h3>

                    <ul>
                      {(plan.features || []).map((feature, featureIndex) => (
                        <li key={featureIndex}>
                          <FaCheckCircle />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      className={`membership-select-btn ${
                        selectedPlan === plan._id ? "active" : ""
                      }`}
                      onClick={() => {
                        setSelectedPlan(plan._id);
                        setError("");
                        setSuccess("");
                      }}
                    >
                      {selectedPlan === plan._id ? "SELECTED" : "SELECT PLAN"}
                    </button>
                  </div>
                ))}
            </div>
          )}

          {membershipPlans.some((plan) => plan.status === "Active") && (
            <div className="membership-enroll">
              <div>
                <h2>READY TO GET STARTED?</h2>

                <p>Select your preferred membership and enroll today.</p>

                <p className="membership-payment-method">
                  <FaMoneyBillWave />
                  Payment Method: <strong>Cash Only</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={handleEnroll}
                disabled={enrolling || !selectedPlan}
                className="membership-enroll-btn"
              >
                {enrolling ? (
                  "ENROLLING..."
                ) : (
                  <>
                    ENROLL NOW <FaArrowRight />
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
};

export default UserMembership;
