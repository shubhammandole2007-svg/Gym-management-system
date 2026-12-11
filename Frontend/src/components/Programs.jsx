import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaDumbbell,
  FaFire,
  FaHeartbeat,
  FaSpa,
  FaWeight,
  FaUserFriends,
  FaArrowRight,
  FaClock,
  FaCheckCircle,
  FaBolt,
  FaExclamationCircle,
} from "react-icons/fa";

import programService from "../services/programService";
import "./Programs.css";

// PROGRAM ICONS
const getProgramIcon = (category = "") => {
  const value = category.toLowerCase();

  if (value.includes("strength")) return <FaDumbbell />;
  if (value.includes("cardio")) return <FaHeartbeat />;
  if (value.includes("yoga")) return <FaSpa />;
  if (value.includes("weight")) return <FaWeight />;
  if (value.includes("personal")) return <FaUserFriends />;

  return <FaFire />;
};

// PROGRAM CATEGORIES
const defaultCategories = [
  "All",
  "Strength",
  "Cardio",
  "Yoga",
  "Weight Loss",
  "Personal Training",
];

const Programs = () => {
  const [programs, setPrograms] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH PROGRAMS FROM MONGODB
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await programService.getAllPrograms();

        // Supports common API response structures
        const programData = Array.isArray(response)
          ? response
          : response?.programs ||
            response?.data?.programs ||
            response?.data ||
            [];

        setPrograms(
          Array.isArray(programData)
            ? programData.filter((program) => program.isActive !== false)
            : [],
        );
      } catch (err) {
        console.error("Failed to fetch programs:", err);
        setError(err.message || "Unable to load programs. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  // DYNAMIC CATEGORIES
  const categories = [
    "All",
    ...new Set(programs.map((program) => program.category).filter(Boolean)),
  ];

  // FILTER PROGRAMS
  const filteredPrograms =
    activeCategory === "All"
      ? programs
      : programs.filter((program) => program.category === activeCategory);

  return (
    <main className="programs-page">
      {/* HERO SECTION */}
      <section className="programs-hero">
        <div className="programs-hero-overlay"></div>

        <div className="programs-hero-content">
          <span className="programs-label">
            <FaDumbbell /> TRAIN WITH PURPOSE
          </span>

          <h1>
            OUR FITNESS
            <br />
            <span>PROGRAMS</span>
          </h1>

          <p>
            Discover your potential with professional workout programs designed
            to help you achieve your fitness goals.
          </p>

          <div className="programs-breadcrumb">
            <Link to="/">HOME</Link>
            <FaArrowRight />
            <span>PROGRAMS</span>
          </div>
        </div>
      </section>

      {/* PROGRAM INTRO */}
      <section className="programs-intro">
        <div>
          <span className="programs-label">FIND YOUR WORKOUT</span>

          <h2>
            TRAIN HARDER.
            <br />
            <span>GET STRONGER.</span>
          </h2>
        </div>

        <p>
          Whether you want to build muscle, lose weight, improve stamina or
          develop flexibility, we have a fitness program that fits your goals.
        </p>
      </section>

      {/* PROGRAM LIST */}
      <section className="programs-list-section">
        {/* CATEGORY FILTER */}
        {!loading && !error && programs.length > 0 && (
          <div className="programs-filter">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={activeCategory === category ? "selected" : ""}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="programs-status">
            <div className="programs-loader"></div>
            <p>Loading fitness programs...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="programs-status programs-error">
            <FaExclamationCircle />
            <h3>Something went wrong</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="programs-primary-btn"
            >
              TRY AGAIN <FaArrowRight />
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && programs.length === 0 && (
          <div className="programs-status">
            <FaDumbbell />
            <h3>No Programs Available</h3>
            <p>Fitness programs will be available soon.</p>
          </div>
        )}

        {/* PROGRAM CARDS */}
        {!loading && !error && filteredPrograms.length > 0 && (
          <div className="programs-grid">
            {filteredPrograms.map((program) => (
              <article className="program-card" key={program._id}>
                <div className="program-card-image">
                  <img
                    src={
                      program.image ||
                      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"
                    }
                    alt={program.title}
                    loading="lazy"
                  />

                  <div className="program-card-icon">
                    {getProgramIcon(program.category)}
                  </div>

                  <span className="program-level">
                    {program.level || "All Levels"}
                  </span>
                </div>

                <div className="program-card-content">
                  <span className="program-category">{program.category}</span>

                  <h3>{program.title}</h3>

                  <p>{program.description}</p>

                  <div className="program-card-duration">
                    <FaClock />
                    <span>{program.duration || "Flexible Duration"}</span>
                  </div>

                  <Link to="/register" className="program-card-btn">
                    JOIN THIS PROGRAM
                    <FaArrowRight />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* FILTER EMPTY STATE */}
        {!loading &&
          !error &&
          programs.length > 0 &&
          filteredPrograms.length === 0 && (
            <div className="programs-status">
              <FaDumbbell />
              <h3>No Programs Found</h3>
              <p>No programs available in this category.</p>

              <button
                type="button"
                onClick={() => setActiveCategory("All")}
                className="programs-primary-btn"
              >
                VIEW ALL PROGRAMS
              </button>
            </div>
          )}
      </section>

      {/* WHY OUR PROGRAMS */}
      <section className="programs-benefits">
        <div className="programs-benefits-image">
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000"
            alt="Modern fitness training facility"
          />
        </div>

        <div className="programs-benefits-content">
          <span className="programs-label">WHY TRAIN WITH US</span>

          <h2>
            YOUR GOALS.
            <br />
            <span>OUR SUPPORT.</span>
          </h2>

          <p>
            We combine professional guidance, quality facilities and structured
            workouts to help you make progress towards your fitness goals.
          </p>

          <div className="program-benefit-item">
            <FaCheckCircle />
            <div>
              <h3>EXPERT FITNESS COACHES</h3>
              <p>Get guidance from experienced fitness trainers.</p>
            </div>
          </div>

          <div className="program-benefit-item">
            <FaCheckCircle />
            <div>
              <h3>PERSONALIZED WORKOUTS</h3>
              <p>Choose workouts that match your fitness level.</p>
            </div>
          </div>

          <div className="program-benefit-item">
            <FaCheckCircle />
            <div>
              <h3>MODERN GYM FACILITIES</h3>
              <p>Train with quality equipment and facilities.</p>
            </div>
          </div>

          <div className="program-benefit-item">
            <FaCheckCircle />
            <div>
              <h3>SUPPORTIVE COMMUNITY</h3>
              <p>Stay motivated with a positive fitness environment.</p>
            </div>
          </div>

          <Link to="/trainers" className="programs-primary-btn">
            MEET OUR TRAINERS <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="programs-cta">
        <div className="programs-cta-overlay"></div>

        <div className="programs-cta-content">
          <FaBolt className="cta-bolt" />

          <span className="programs-label">
            YOUR FITNESS JOURNEY STARTS HERE
          </span>

          <h2>
            READY TO
            <br />
            <span>GET STRONGER?</span>
          </h2>

          <p>
            Choose your favorite program and take the first step towards a
            stronger, healthier you.
          </p>

          <Link to="/register" className="programs-primary-btn">
            JOIN STRONGER FITNESS <FaArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Programs;
