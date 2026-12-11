import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaArrowRight,
  FaPlay,
  FaDumbbell,
  FaUsers,
  FaTrophy,
  FaHeartbeat,
  FaCheckCircle,
  FaClock,
  FaStar,
} from "react-icons/fa";

import homeService from "../services/user/HomeService";
import "./Home.css";

const fallbackProgramImage =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700";

const fallbackTrainerImage =
  "https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=600";

const defaultStats = {
  totalMembers: 0,
  totalTrainers: 0,
  totalPrograms: 0,
  gymAccess: "24/7",
};
const heroSlides = [
  {
    image:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920",
    subtitle: "WELCOME TO STRONGER FITNESS",
    title: "BUILD YOUR",
    highlight: "BODY STRONG.",
    ending: "BUILD YOUR FUTURE.",
    description:
      "Transform your body, challenge your limits and become the strongest version of yourself.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=1920",
    subtitle: "PUSH BEYOND YOUR LIMITS",
    title: "TRAIN HARD.",
    highlight: "STAY STRONG.",
    ending: "NEVER GIVE UP.",
    description:
      "Discover your potential with expert trainers and world-class fitness facilities.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=1920",
    subtitle: "YOUR FITNESS JOURNEY STARTS HERE",
    title: "MAKE EVERY",
    highlight: "REP COUNT.",
    ending: "ACHIEVE MORE.",
    description:
      "Build strength, improve endurance and create a healthier lifestyle with us.",
  },
];

const Home = () => {
  const [programs, setPrograms] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [stats, setStats] = useState(defaultStats);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const sliderInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(sliderInterval);
  }, []);

  // ======================================
  // FETCH ALL HOMEPAGE DATA
  // ======================================

  useEffect(() => {
    let isMounted = true;

    const fetchHomeData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await homeService.getHomeData();
        if (!isMounted) return;

        if (!response.success) {
          throw new Error(response.message || "Failed to load homepage data");
        }

        // PROGRAMS
        const programData = response.programs || [];

        setPrograms(
          programData.filter((program) => program.isActive !== false),
        );

        // TRAINERS
        const trainerData = response.trainers || [];

        setTrainers(
          trainerData.filter((trainer) => trainer.isActive !== false),
        );

        // MEMBERSHIP PLANS
        const planData = response.membership || [];

        setPlans(planData.filter((plan) => plan.isActive !== false));

        // HOMEPAGE STATISTICS
        setStats({
          ...defaultStats,
          ...(response.stats || {}),
        });
      } catch (error) {
        console.error("Homepage Error:", error);

        if (isMounted) {
          setError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load homepage data.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  // ======================================
  // FORMAT PRICE
  // ======================================

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN");
  };

  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <div className="home-loading">
        <div className="home-spinner"></div>
        <h3>Loading Stronger Fitness...</h3>
      </div>
    );
  }

  return (
    <main className="home-page">
      {error && <div className="home-error">{error}</div>}

      {/* HERO SECTION */}

      {/* PREMIUM HERO SLIDER */}

      <section
        className="home-hero premium-hero"
        style={{
          backgroundImage: `url(${heroSlides[currentSlide].image})`,
        }}
      >
        <div className="hero-overlay"></div>

        <div className="hero-content" key={currentSlide}>
          <span className="hero-subtitle">
            <FaDumbbell />
            {heroSlides[currentSlide].subtitle}
          </span>

          <h1>
            {heroSlides[currentSlide].title}
            <br />
            <span>{heroSlides[currentSlide].highlight}</span>
            <br />
            {heroSlides[currentSlide].ending}
          </h1>

          <p>{heroSlides[currentSlide].description}</p>

          <div className="hero-buttons">
            <Link to="/register" className="home-primary-btn">
              JOIN OUR GYM <FaArrowRight />
            </Link>

            <Link to="/about" className="hero-watch-btn">
              <span>
                <FaPlay />
              </span>
              DISCOVER MORE
            </Link>
          </div>

          <div className="hero-rating">
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <FaStar key={star} />
              ))}
            </div>

            <span>YOUR FITNESS JOURNEY STARTS TODAY</span>
          </div>
        </div>

        {/* SLIDER CONTROLS */}

        <div className="hero-slider-controls">
          <button
            onClick={() =>
              setCurrentSlide(
                (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
              )
            }
            aria-label="Previous slide"
          >
            &#8592;
          </button>

          <div className="hero-dots">
            {heroSlides.map((slide, index) => (
              <button
                key={index}
                className={currentSlide === index ? "active" : ""}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() =>
              setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
            }
            aria-label="Next slide"
          >
            &#8594;
          </button>
        </div>

        <div className="hero-slide-count">
          0{currentSlide + 1} <span>/ 0{heroSlides.length}</span>
        </div>
      </section>

      {/* STATISTICS SECTION */}

      <section className="home-stats">
        <div className="home-stat">
          <FaUsers />
          <div>
            <h2>{stats.totalMembers}+</h2>
            <p>HAPPY MEMBERS</p>
          </div>
        </div>

        <div className="home-stat">
          <FaDumbbell />
          <div>
            <h2>{stats.totalTrainers}+</h2>
            <p>EXPERT TRAINERS</p>
          </div>
        </div>

        <div className="home-stat">
          <FaTrophy />
          <div>
            <h2>{stats.totalPrograms}+</h2>
            <p>FITNESS PROGRAMS</p>
          </div>
        </div>

        <div className="home-stat">
          <FaClock />
          <div>
            <h2>{stats.gymAccess}</h2>
            <p>GYM ACCESS</p>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}

      <section className="home-about" id="about">
        <div className="about-images">
          <img
            className="about-main-img"
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900"
            alt="Modern gym interior"
          />

          <div className="about-experience">
            <h2>10+</h2>
            <p>YEARS OF FITNESS EXCELLENCE</p>
          </div>
        </div>

        <div className="about-content">
          <span className="home-section-label">ABOUT OUR GYM</span>

          <h2>
            WE HELP YOU
            <br />
            <span>GET STRONGER</span>
            EVERY DAY.
          </h2>

          <p>
            At Stronger Fitness, we believe fitness is more than just lifting
            weights. It's about building confidence, developing discipline and
            creating a healthier lifestyle.
          </p>

          <div className="about-points">
            <div>
              <FaCheckCircle /> Professional Fitness Trainers
            </div>

            <div>
              <FaCheckCircle /> Modern Gym Equipment
            </div>

            <div>
              <FaCheckCircle /> Personalized Workout Plans
            </div>

            <div>
              <FaCheckCircle /> Friendly Training Environment
            </div>
          </div>

          <Link to="/about" className="home-primary-btn">
            MORE ABOUT US <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* PROGRAMS SECTION */}

      <section className="home-programs" id="programs">
        <div className="home-section-heading">
          <span className="home-section-label">OUR FITNESS PROGRAMS</span>

          <h2>
            TRAIN HARD. <span>LIVE STRONG.</span>
          </h2>

          <p>
            Choose the perfect fitness program and start working towards your
            goals.
          </p>
        </div>

        <div className="home-program-grid">
          {programs.slice(0, 4).map((program, index) => (
            <article className="home-program-card" key={program._id || index}>
              <img
                src={program.image || fallbackProgramImage}
                alt={program.title || "Fitness program"}
                onError={(e) => {
                  e.currentTarget.src = fallbackProgramImage;
                }}
              />

              <div className="program-number">
                {String(index + 1).padStart(2, "0")}
              </div>

              <div className="home-program-info">
                <span>{program.category || "FITNESS"}</span>

                <h3>{program.title || program.name}</h3>

                <p>
                  {program.description ||
                    "Explore this fitness program and achieve your goals."}
                </p>

                <Link to="/programs">
                  EXPLORE PROGRAM <FaArrowRight />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {programs.length === 0 && (
          <div className="home-empty">
            <FaDumbbell />
            <h3>No Programs Available</h3>
            <p>Our fitness programs will be available soon.</p>
          </div>
        )}

        <div className="trainer-view-all">
          <Link to="/programs" className="home-outline-btn">
            VIEW ALL PROGRAMS <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* WHY CHOOSE US */}

      <section className="home-why">
        <div className="why-content">
          <span className="home-section-label">WHY CHOOSE US</span>

          <h2>
            YOUR GOALS.
            <br />
            <span>OUR MISSION.</span>
          </h2>

          <p>
            We provide everything you need to achieve your fitness goals, from
            professional coaching to world-class facilities.
          </p>

          <div className="why-features">
            <div className="why-feature">
              <FaDumbbell />
              <div>
                <h3>MODERN EQUIPMENT</h3>
                <p>High-quality equipment for every workout.</p>
              </div>
            </div>

            <div className="why-feature">
              <FaUsers />
              <div>
                <h3>EXPERT TRAINERS</h3>
                <p>Professional coaches to guide your journey.</p>
              </div>
            </div>

            <div className="why-feature">
              <FaHeartbeat />
              <div>
                <h3>PERSONALIZED FITNESS</h3>
                <p>Training programs designed around your goals.</p>
              </div>
            </div>
          </div>

          <Link to="/contact" className="home-primary-btn">
            CONTACT US <FaArrowRight />
          </Link>
        </div>

        <div className="why-image">
          <img
            src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=900"
            alt="Athlete training at gym"
          />

          <div className="why-image-label">
            <FaDumbbell />
            <span>TRAIN WITH PURPOSE</span>
          </div>
        </div>
      </section>

      {/* TRAINERS SECTION */}

      <section className="home-trainers" id="trainers">
        <div className="home-section-heading">
          <span className="home-section-label">MEET OUR TEAM</span>

          <h2>
            EXPERT <span>TRAINERS</span>
          </h2>

          <p>Learn from professionals who are passionate about fitness.</p>
        </div>

        <div className="home-trainer-grid">
          {trainers.slice(0, 3).map((trainer, index) => (
            <article className="home-trainer-card" key={trainer._id || index}>
              <div className="trainer-image">
                <img
                  src={
                    trainer.image ||
                    trainer.profileImage ||
                    fallbackTrainerImage
                  }
                  alt={trainer.fullName || trainer.name || "Fitness Trainer"}
                  onError={(e) => {
                    e.currentTarget.src = fallbackTrainerImage;
                  }}
                />
              </div>

              <div className="trainer-info">
                <h3>{trainer.fullName || trainer.name || "Fitness Trainer"}</h3>

                <span>
                  {trainer.specialization || trainer.role || "Fitness Trainer"}
                </span>

                <p>
                  {trainer.experience
                    ? `${trainer.experience} Experience`
                    : "Professional Fitness Trainer"}
                </p>

                <Link to="/trainers">
                  VIEW PROFILE <FaArrowRight />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {trainers.length === 0 && (
          <div className="home-empty">
            <FaUsers />
            <h3>No Trainers Available</h3>
            <p>Our trainers will be listed here soon.</p>
          </div>
        )}

        <div className="trainer-view-all">
          <Link to="/trainers" className="home-outline-btn">
            VIEW ALL TRAINERS <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* PRICING SECTION */}

      <section className="home-pricing" id="pricing">
        <div className="home-section-heading">
          <span className="home-section-label">MEMBERSHIP PLANS</span>

          <h2>
            CHOOSE YOUR <span>PLAN.</span>
          </h2>

          <p>Flexible memberships to match your fitness goals.</p>
        </div>

        <div className="home-pricing-grid">
          {plans.slice(0, 3).map((plan, index) => (
            <article
              className={`home-price-card ${plan.popular ? "popular" : ""}`}
              key={plan._id || index}
            >
              {plan.popular && (
                <div className="popular-badge">MOST POPULAR</div>
              )}

              <h3>{plan.name || plan.title}</h3>

              <p className="plan-duration">
                {plan.duration || plan.validity || "Membership"}
              </p>

              <div className="plan-price">
                <span>₹</span>
                <h2>{formatPrice(plan.price)}</h2>
              </div>

              <div className="plan-features">
                {(plan.features || []).map((feature, featureIndex) => (
                  <div key={feature._id || featureIndex}>
                    <FaCheckCircle />
                    <span>
                      {typeof feature === "string" ? feature : feature.name}
                    </span>
                  </div>
                ))}
              </div>

              <Link to="/register" className="plan-btn">
                JOIN NOW <FaArrowRight />
              </Link>
            </article>
          ))}
        </div>

        {plans.length === 0 && (
          <div className="home-empty">
            <FaTrophy />
            <h3>No Membership Plans Available</h3>
            <p>Membership plans will be available soon.</p>
          </div>
        )}
      </section>

      {/* CTA SECTION */}

      <section className="home-cta">
        <div className="cta-overlay"></div>

        <div className="cta-content">
          <span className="home-section-label">START YOUR JOURNEY</span>

          <h2>
            DON'T WAIT.
            <br />
            <span>GET STRONGER TODAY.</span>
          </h2>

          <p>
            Take the first step towards a healthier, stronger and better you.
          </p>

          <Link to="/register" className="home-primary-btn">
            BECOME A MEMBER <FaArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Home;
