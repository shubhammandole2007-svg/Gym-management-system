import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaDumbbell,
  FaArrowRight,
  FaInstagram,
  FaFacebookF,
  FaTwitter,
  FaAward,
  FaUsers,
  FaHeartbeat,
  FaCheckCircle,
} from "react-icons/fa";

import trainerService from "../services/trainer/trainerService";
import "./Trainers.css";

// TRAINER CARD COMPONENT
const TrainerCard = ({ trainer }) => {
  const image =
    trainer.image ||
    trainer.profileImage ||
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700";

  return (
    <article className="trainer-card">
      <div className="trainer-image">
        <img
          src={image}
          alt={trainer.name || "Fitness Trainer"}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700";
          }}
        />

        <div className="trainer-socials">
          {trainer.instagram && (
            <a
              href={trainer.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label={`${trainer.name} Instagram`}
            >
              <FaInstagram />
            </a>
          )}

          {trainer.facebook && (
            <a
              href={trainer.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label={`${trainer.name} Facebook`}
            >
              <FaFacebookF />
            </a>
          )}

          {trainer.twitter && (
            <a
              href={trainer.twitter}
              target="_blank"
              rel="noreferrer"
              aria-label={`${trainer.name} Twitter`}
            >
              <FaTwitter />
            </a>
          )}
        </div>

        <span className="trainer-experience">
          {trainer.experience || "Professional Trainer"}
        </span>
      </div>

      <div className="trainer-info">
        <span className="trainer-role">
          {trainer.role || trainer.designation || "FITNESS TRAINER"}
        </span>

        <h3>{trainer.name}</h3>

        <div className="trainer-specialty">
          <FaDumbbell />
          <span>
            {trainer.specialty || trainer.specialization || "General Fitness"}
          </span>
        </div>

        <p>
          {trainer.description ||
            "Dedicated to helping members achieve their fitness goals through professional coaching."}
        </p>

        <Link
          to={`/contact?trainer=${encodeURIComponent(trainer.name || "")}`}
          className="trainer-contact"
        >
          CONTACT TRAINER <FaArrowRight />
        </Link>
      </div>
    </article>
  );
};

// MAIN TRAINERS PAGE
const Trainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH TRAINERS FROM BACKEND
  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await trainerService.getAllTrainers();

        // Supports common API response structures
        const trainerList = Array.isArray(response)
          ? response
          : response?.trainers ||
            response?.data?.trainers ||
            response?.data ||
            [];

        if (!Array.isArray(trainerList)) {
          throw new Error("Invalid trainers response from server.");
        }

        // Display active trainers only
        const activeTrainers = trainerList.filter(
          (trainer) =>
            trainer.isActive !== false && trainer.status !== "inactive",
        );

        setTrainers(activeTrainers);
      } catch (err) {
        console.error("Failed to fetch trainers:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load trainers. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrainers();
  }, []);

  return (
    <main className="trainers-page">
      {/* HERO SECTION */}
      <section className="trainers-hero">
        <div className="trainers-hero-overlay"></div>

        <div className="trainers-hero-content">
          <span className="trainers-label">
            <FaDumbbell /> MEET OUR EXPERTS
          </span>

          <h1>
            OUR FITNESS
            <br />
            <span>TRAINERS</span>
          </h1>

          <p>
            Train with experienced fitness professionals who motivate, guide and
            support you on your journey to becoming stronger.
          </p>

          <div className="trainers-breadcrumb">
            <Link to="/">HOME</Link>
            <FaArrowRight />
            <span>TRAINERS</span>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="trainers-intro">
        <div>
          <span className="trainers-label">TRAIN WITH THE BEST</span>

          <h2>
            EXPERT GUIDANCE.
            <br />
            <span>REAL RESULTS.</span>
          </h2>
        </div>

        <p>
          Our trainers are passionate about helping people become stronger and
          healthier. Whether you are a beginner or an experienced athlete, our
          team is ready to guide you every step of the way.
        </p>
      </section>

      {/* TRAINERS SECTION */}
      <section className="trainers-list-section">
        <div className="trainers-section-heading">
          <span className="trainers-label">OUR PROFESSIONAL TEAM</span>

          <h2>
            MEET OUR <span>TRAINERS</span>
          </h2>

          <p>
            Dedicated professionals. Personalized coaching. Better fitness
            journeys.
          </p>
        </div>

        <div className="trainers-grid">
          {/* LOADING */}
          {loading && (
            <div className="trainers-message">
              <FaDumbbell className="loading-icon" />
              <h3>Loading Trainers...</h3>
              <p>Please wait while we load our professional team.</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="trainers-message">
              <h3>Something Went Wrong!</h3>
              <p>{error}</p>

              <button
                className="trainers-primary-btn"
                onClick={() => window.location.reload()}
              >
                TRY AGAIN <FaArrowRight />
              </button>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && trainers.length === 0 && (
            <div className="trainers-message">
              <FaDumbbell />
              <h3>No Trainers Available</h3>
              <p>
                Our professional trainers will be available here soon. Please
                check back later.
              </p>
            </div>
          )}

          {/* TRAINER LIST */}
          {!loading &&
            !error &&
            trainers.map((trainer) => (
              <TrainerCard key={trainer._id || trainer.id} trainer={trainer} />
            ))}
        </div>
      </section>

      {/* WHY CHOOSE OUR TRAINERS */}
      <section className="trainers-benefits">
        <div className="trainers-benefits-image">
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000"
            alt="Professional fitness coaching"
            loading="lazy"
          />
        </div>

        <div className="trainers-benefits-content">
          <span className="trainers-label">WHY CHOOSE OUR TEAM</span>

          <h2>
            YOUR SUCCESS IS
            <br />
            <span>OUR PRIORITY.</span>
          </h2>

          <p>
            We believe every fitness journey deserves professional guidance,
            encouragement and the right training approach.
          </p>

          <div className="trainer-benefit">
            <FaAward />
            <div>
              <h3>EXPERIENCED PROFESSIONALS</h3>
              <p>Learn from dedicated fitness coaches.</p>
            </div>
          </div>

          <div className="trainer-benefit">
            <FaUsers />
            <div>
              <h3>PERSONALIZED ATTENTION</h3>
              <p>Get training guidance based on your goals.</p>
            </div>
          </div>

          <div className="trainer-benefit">
            <FaHeartbeat />
            <div>
              <h3>HEALTH-FOCUSED TRAINING</h3>
              <p>Build healthy habits and improve your fitness.</p>
            </div>
          </div>

          <div className="trainer-benefit">
            <FaCheckCircle />
            <div>
              <h3>CONTINUOUS MOTIVATION</h3>
              <p>Stay consistent with professional support.</p>
            </div>
          </div>

          <Link to="/programs" className="trainers-primary-btn">
            EXPLORE PROGRAMS <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* BECOME A TRAINER CTA */}
      <section className="trainers-join">
        <div className="trainers-join-overlay"></div>

        <div className="trainers-join-content">
          <span className="trainers-label">GROW WITH STRONGER FITNESS</span>

          <h2>
            PASSIONATE ABOUT
            <br />
            <span>FITNESS?</span>
          </h2>

          <p>
            Join our team of fitness professionals and inspire people to achieve
            their fitness goals.
          </p>

          <Link to="/contact" className="trainers-primary-btn">
            JOIN OUR TEAM <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="trainers-final-cta">
        <div>
          <span className="trainers-label">START YOUR FITNESS JOURNEY</span>

          <h2>
            FIND YOUR STRENGTH.
            <span> FIND YOUR TRAINER.</span>
          </h2>

          <p>
            Take the first step towards a healthier, stronger and more confident
            you.
          </p>
        </div>

        <Link to="/register" className="trainers-primary-btn">
          JOIN NOW <FaArrowRight />
        </Link>
      </section>
    </main>
  );
};

export default Trainers;
