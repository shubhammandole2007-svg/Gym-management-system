import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaDumbbell,
  FaCheck,
  FaTimes,
  FaArrowRight,
  FaFire,
  FaCrown,
  FaStar,
  FaUsers,
  FaClock,
  FaQuestionCircle,
} from "react-icons/fa";

import membershipService from "../services/membershipService";

import "./Pricing.css";

// DEFAULT FAQ DATA
const faqs = [
  {
    question: "Can I change my membership plan later?",
    answer:
      "Yes! You can upgrade your membership plan whenever you want. Contact our team for assistance.",
  },
  {
    question: "Can beginners join Stronger Fitness?",
    answer:
      "Absolutely! We welcome beginners and provide suitable workout guidance for every fitness level.",
  },
  {
    question: "Do you provide personal training?",
    answer:
      "Yes! Personal training guidance is available with selected membership plans.",
  },
  {
    question: "Can I cancel my membership?",
    answer:
      "Membership cancellation is subject to the gym's membership terms and conditions.",
  },
  {
    question: "Is there a yearly membership option?",
    answer:
      "Yes! You can select yearly billing to purchase an annual membership.",
  },
];

// PLAN ICON HELPER
const getPlanIcon = (name) => {
  const planName = name?.toLowerCase() || "";

  if (planName.includes("premium")) {
    return <FaCrown />;
  }

  if (planName.includes("standard") || planName.includes("pro")) {
    return <FaFire />;
  }

  return <FaDumbbell />;
};

// PRICE FORMATTER
const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN").format(Number(price) || 0);
};

// FEATURE NORMALIZER
const getFeatures = (features) => {
  if (!Array.isArray(features)) return [];

  return features.map((feature) => {
    if (typeof feature === "string") {
      return {
        name: feature,
        included: true,
      };
    }

    return {
      name: feature.name || feature.title || "Membership Benefit",
      included: feature.included ?? feature.isIncluded ?? true,
    };
  });
};

// MAIN PRICING COMPONENT
const Pricing = () => {
  const [billing, setBilling] = useState("monthly");
  const [openFaq, setOpenFaq] = useState(0);

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH MEMBERSHIPS
  const fetchMemberships = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await membershipService.getAllMemberships();

      const membershipList = Array.isArray(response)
        ? response
        : response?.memberships ||
          response?.data?.memberships ||
          response?.data ||
          [];

      if (!Array.isArray(membershipList)) {
        throw new Error("Invalid membership response from server.");
      }

      // FILTER ACTIVE MEMBERSHIPS
      const activeMemberships = membershipList.filter(
        (membership) =>
          membership.isActive !== false && membership.status !== "inactive",
      );

      setPlans(activeMemberships);
    } catch (err) {
      console.error("Failed to fetch memberships:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load membership plans. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemberships();
  }, []);

  // GET MONTHLY OR YEARLY PRICE
  const getPlanPrice = (plan) => {
    if (billing === "monthly") {
      return plan.monthlyPrice ?? plan.monthly_price ?? plan.price ?? 0;
    }

    return (
      plan.yearlyPrice ??
      plan.yearly_price ??
      plan.annualPrice ??
      plan.yearly ??
      0
    );
  };

  // CHECK POPULAR PLAN
  const isPopular = (plan) => {
    return (
      plan.popular === true ||
      plan.isPopular === true ||
      plan.recommended === true
    );
  };

  return (
    <main className="pricing-page">
      {/* HERO SECTION */}
      <section className="pricing-hero">
        <div className="pricing-hero-overlay"></div>

        <div className="pricing-hero-content">
          <span className="pricing-label">
            <FaDumbbell /> INVEST IN YOUR FITNESS
          </span>

          <h1>
            MEMBERSHIP
            <br />
            <span>PRICING</span>
          </h1>

          <p>
            Choose the perfect membership plan and take the next step towards a
            stronger, healthier and better version of yourself.
          </p>

          <div className="pricing-breadcrumb">
            <Link to="/">HOME</Link>
            <FaArrowRight />
            <span>PRICING</span>
          </div>
        </div>
      </section>

      {/* INTRO SECTION */}
      <section className="pricing-intro">
        <span className="pricing-label">MEMBERSHIP PLANS</span>

        <h2>
          CHOOSE YOUR
          <br />
          <span>FITNESS PLAN.</span>
        </h2>

        <p>
          Whether you are just getting started or looking for a complete fitness
          experience, we have a membership plan for you.
        </p>

        {/* BILLING TOGGLE */}
        <div className="billing-toggle">
          <button
            type="button"
            className={billing === "monthly" ? "active" : ""}
            onClick={() => setBilling("monthly")}
          >
            MONTHLY
          </button>

          <button
            type="button"
            className={billing === "yearly" ? "active" : ""}
            onClick={() => setBilling("yearly")}
          >
            YEARLY
            <span className="save-badge">SAVE 2 MONTHS</span>
          </button>
        </div>
      </section>

      {/* PRICING CARDS */}
      <section className="pricing-plans-section">
        <div className="pricing-grid">
          {/* LOADING */}
          {loading && (
            <div className="pricing-message">
              <FaDumbbell className="pricing-loading-icon" />
              <h3>Loading Membership Plans...</h3>
              <p>Please wait while we load our membership packages.</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="pricing-message">
              <FaTimes />
              <h3>Unable to Load Plans</h3>
              <p>{error}</p>

              <button
                type="button"
                className="pricing-primary-btn"
                onClick={fetchMemberships}
              >
                TRY AGAIN <FaArrowRight />
              </button>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && plans.length === 0 && (
            <div className="pricing-message">
              <FaDumbbell />
              <h3>No Membership Plans Available</h3>
              <p>
                Our membership plans will be available soon. Please check back
                later.
              </p>
            </div>
          )}

          {/* DYNAMIC MEMBERSHIP PLANS */}
          {!loading &&
            !error &&
            plans.map((plan, index) => {
              const price = getPlanPrice(plan);
              const popular = isPopular(plan);
              const features = getFeatures(plan.features);

              const planId = plan._id || plan.id;

              const planName = plan.name || plan.title || "MEMBERSHIP";

              const description =
                plan.description ||
                "Choose this membership and start your fitness journey.";

              return (
                <article
                  className={`pricing-card ${popular ? "popular-plan" : ""}`}
                  key={planId || index}
                >
                  {/* POPULAR BADGE */}
                  {popular && (
                    <div className="popular-badge">
                      <FaStar /> MOST POPULAR
                    </div>
                  )}

                  {/* PLAN ICON */}
                  <div className="pricing-card-icon">
                    {getPlanIcon(planName)}
                  </div>

                  {/* PLAN NAME */}
                  <h3>{planName}</h3>

                  <p className="plan-description">{description}</p>

                  {/* PLAN PRICE */}
                  <div className="plan-price">
                    <span className="currency">₹</span>

                    <span className="price-number">{formatPrice(price)}</span>
                  </div>

                  <span className="price-duration">
                    / {billing === "monthly" ? "MONTH" : "YEAR"}
                  </span>

                  {/* OPTIONAL DURATION */}
                  {plan.duration && (
                    <p className="plan-duration-info">
                      Membership Duration: {plan.duration}
                    </p>
                  )}

                  <div className="pricing-divider"></div>

                  <h4>PLAN FEATURES</h4>

                  {/* FEATURES */}
                  <ul className="pricing-features">
                    {features.map((feature, featureIndex) => (
                      <li key={featureIndex}>
                        {feature.included ? (
                          <FaCheck className="feature-check" />
                        ) : (
                          <FaTimes className="feature-cross" />
                        )}

                        <span
                          className={feature.included ? "" : "disabled-feature"}
                        >
                          {feature.name}
                        </span>
                      </li>
                    ))}

                    {features.length === 0 && (
                      <li>
                        <FaCheck className="feature-check" />
                        <span>Access to gym facilities</span>
                      </li>
                    )}
                  </ul>

                  {/* CHOOSE PLAN */}
                  <Link
                    to={`/register?plan=${encodeURIComponent(
                      String(planId || planName),
                    )}&billing=${billing}`}
                    className="pricing-button"
                  >
                    CHOOSE PLAN <FaArrowRight />
                  </Link>
                </article>
              );
            })}
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section className="pricing-benefits">
        <div className="pricing-benefits-image">
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000"
            alt="Modern gym fitness facilities"
            loading="lazy"
          />
        </div>

        <div className="pricing-benefits-content">
          <span className="pricing-label">WHY STRONGER FITNESS</span>

          <h2>
            MORE THAN
            <br />
            <span>JUST A GYM.</span>
          </h2>

          <p>
            We provide everything you need to make your fitness journey
            enjoyable, effective and consistent.
          </p>

          <div className="pricing-benefit-item">
            <FaUsers />
            <div>
              <h3>EXPERT TRAINERS</h3>
              <p>Get professional fitness guidance.</p>
            </div>
          </div>

          <div className="pricing-benefit-item">
            <FaDumbbell />
            <div>
              <h3>MODERN EQUIPMENT</h3>
              <p>Train with quality gym equipment.</p>
            </div>
          </div>

          <div className="pricing-benefit-item">
            <FaClock />
            <div>
              <h3>FLEXIBLE MEMBERSHIPS</h3>
              <p>Choose monthly or yearly membership options.</p>
            </div>
          </div>

          <Link to="/about" className="pricing-primary-btn">
            ABOUT OUR GYM <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="pricing-faq">
        <div className="pricing-faq-heading">
          <span className="pricing-label">GOT QUESTIONS?</span>

          <h2>
            FREQUENTLY ASKED
            <br />
            <span>QUESTIONS.</span>
          </h2>

          <p>Find answers to common questions about our gym memberships.</p>
        </div>

        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div
              className={`faq-item ${openFaq === index ? "faq-open" : ""}`}
              key={index}
            >
              <button
                type="button"
                className="faq-question"
                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                aria-expanded={openFaq === index}
              >
                <span>
                  <FaQuestionCircle />
                  {faq.question}
                </span>

                <span className="faq-icon">
                  {openFaq === index ? "−" : "+"}
                </span>
              </button>

              {openFaq === index && (
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="pricing-cta">
        <div className="pricing-cta-overlay"></div>

        <div className="pricing-cta-content">
          <span className="pricing-label">
            YOUR FITNESS JOURNEY STARTS TODAY
          </span>

          <h2>
            STOP WAITING.
            <br />
            <span>START TRAINING.</span>
          </h2>

          <p>
            Choose your membership plan and start building a stronger version of
            yourself.
          </p>

          <Link to="/register" className="pricing-primary-btn">
            JOIN STRONGER FITNESS <FaArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Pricing;
