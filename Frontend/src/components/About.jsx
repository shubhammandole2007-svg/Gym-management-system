import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaDumbbell,
  FaUsers,
  FaTrophy,
  FaHeartbeat,
  FaCheckCircle,
  FaArrowRight,
  FaBullseye,
  FaEye,
  FaStar,
  FaMapMarkerAlt,
} from "react-icons/fa";

import homeService from "../services/user/HomeService";
import "./About.css";

const About = () => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const iconMap = {
    FaDumbbell: <FaDumbbell />,
    FaUsers: <FaUsers />,
    FaTrophy: <FaTrophy />,
    FaHeartbeat: <FaHeartbeat />,
    FaStar: <FaStar />,
    FaBullseye: <FaBullseye />,
    FaEye: <FaEye />,
  };

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await homeService.getHomeData();

        const data = response?.data?.data || response?.data || response;

        setAboutData(data);
      } catch (err) {
        console.error("About page data error:", err);
        setError("Unable to load About Us information. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

  if (loading) {
    return (
      <main className="about-page about-loading">
        <FaDumbbell />
        <h2>LOADING ABOUT US...</h2>
        <p>Preparing your fitness experience.</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="about-page about-error">
        <h2>OOPS! SOMETHING WENT WRONG</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>TRY AGAIN</button>
      </main>
    );
  }

  if (!aboutData) {
    return (
      <main className="about-page about-error">
        <h2>ABOUT INFORMATION NOT AVAILABLE</h2>
      </main>
    );
  }

  // Backend data
  const about = aboutData.about || {};
  const achievements = aboutData.achievements || [];
  const values = aboutData.values || [];
  const facilities = aboutData.facilities || [];

  const mission = about.mission || {};
  const vision = about.vision || {};

  const heroImage = about.heroImage;
  const introImage = about.image;
  const facilityImages = about.facilityImages || [];

  const renderIcon = (icon) => {
    return iconMap[icon] || <FaDumbbell />;
  };

  return (
    <main className="about-page">
      {/* HERO SECTION */}
      <section
        className="about-hero"
        style={heroImage ? { backgroundImage: `url(${heroImage})` } : {}}
      >
        <div className="about-hero-overlay"></div>

        <div className="about-hero-content">
          <span className="about-label">
            <FaDumbbell /> WHO WE ARE
          </span>

          <h1>
            {about.heroTitle || "ABOUT"}{" "}
            <span>{about.brandName || "STRONGER"}</span>
            <br />
            {about.heroSubtitle || "FITNESS"}
          </h1>

          <p>
            {about.heroDescription ||
              "More than a gym. We are a community built on strength, discipline and determination."}
          </p>

          <div className="about-breadcrumb">
            <Link to="/">HOME</Link>
            <FaArrowRight />
            <span>ABOUT US</span>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="about-intro">
        <div className="about-intro-image">
          <img
            src={
              introImage ||
              "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000"
            }
            alt="Stronger Fitness gym"
          />

          <div className="about-image-badge">
            <h2>STRONGER</h2>
            <span>EVERY SINGLE DAY</span>
          </div>
        </div>

        <div className="about-intro-content">
          <span className="about-label">
            {about.introLabel || "WELCOME TO OUR GYM"}
          </span>

          <h2>
            {about.introTitle || "WE BUILD"}
            <br />
            <span>{about.introHighlight || "STRONG BODIES"}</span>
            <br />
            {about.introSubtitle || "AND STRONGER MINDS."}
          </h2>

          <p>
            {about.description ||
              "Welcome to Stronger Fitness, where your fitness journey becomes our mission. We help people transform their lifestyles through exercise, dedication and healthy habits."}
          </p>

          <p>
            {about.secondaryDescription ||
              "Whether you are a beginner or an experienced athlete, our gym provides the equipment, guidance and motivation you need to achieve your fitness goals."}
          </p>

          <div className="about-check-list">
            {(
              about.highlights || [
                "Professional fitness guidance",
                "Modern workout equipment",
                "Friendly training environment",
                "Personalized fitness programs",
              ]
            ).map((item, index) => (
              <div key={index}>
                <FaCheckCircle /> {item}
              </div>
            ))}
          </div>

          <Link to="/programs" className="about-btn">
            EXPLORE OUR PROGRAMS <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* ACHIEVEMENTS */}
      {achievements.length > 0 && (
        <section className="about-achievements">
          {achievements.map((item, index) => (
            <div className="achievement-item" key={item._id || index}>
              <div className="achievement-icon">{renderIcon(item.icon)}</div>

              <h2>{item.number ?? item.value}</h2>
              <p>{item.label ?? item.title}</p>
            </div>
          ))}
        </section>
      )}

      {/* MISSION AND VISION */}
      <section className="about-mission">
        <div className="about-section-heading">
          <span className="about-label">OUR PURPOSE</span>

          <h2>
            OUR MISSION & <span>VISION</span>
          </h2>

          <p>
            Everything we do is focused on helping you become a stronger version
            of yourself.
          </p>
        </div>

        <div className="mission-grid">
          <div className="mission-card">
            <div className="mission-icon">
              <FaBullseye />
            </div>

            <h3>{mission.title || "OUR MISSION"}</h3>

            <p>
              {mission.description ||
                "Our mission is to make fitness accessible and enjoyable for everyone."}
            </p>

            <span className="mission-number">01</span>
          </div>

          <div className="mission-card">
            <div className="mission-icon">
              <FaEye />
            </div>

            <h3>{vision.title || "OUR VISION"}</h3>

            <p>
              {vision.description ||
                "Our vision is to inspire individuals to embrace healthy habits and build a lifelong commitment to fitness."}
            </p>

            <span className="mission-number">02</span>
          </div>
        </div>
      </section>

      {/* CORE VALUES */}
      {values.length > 0 && (
        <section className="about-values">
          <div className="about-section-heading">
            <span className="about-label">WHAT MAKES US DIFFERENT</span>

            <h2>
              OUR CORE <span>VALUES</span>
            </h2>

            <p>The principles that drive everything we do.</p>
          </div>

          <div className="values-grid">
            {values.map((value, index) => (
              <div className="value-card" key={value._id || index}>
                <div className="value-icon">{renderIcon(value.icon)}</div>

                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FACILITIES */}
      <section className="about-facilities">
        <div className="about-facilities-content">
          <span className="about-label">OUR FACILITIES</span>

          <h2>
            EVERYTHING YOU NEED
            <br />
            <span>TO GET STRONGER.</span>
          </h2>

          <p>
            {about.facilityDescription ||
              "Train in a comfortable environment equipped with everything you need for your fitness journey."}
          </p>

          <div className="facility-list">
            {(facilities.length
              ? facilities
              : [
                  { title: "Advanced Strength Equipment" },
                  { title: "Dedicated Cardio Zone" },
                  { title: "Personal Training Area" },
                  { title: "Group Fitness Classes" },
                  { title: "Clean Changing Rooms" },
                  { title: "Professional Training Support" },
                ]
            ).map((facility, index) => (
              <div key={facility._id || index}>
                <FaCheckCircle />
                {typeof facility === "string" ? facility : facility.title}
              </div>
            ))}
          </div>

          <Link to="/contact" className="about-btn">
            <FaMapMarkerAlt /> VISIT OUR GYM <FaArrowRight />
          </Link>
        </div>

        <div className="facilities-gallery">
          {facilityImages.length > 0 ? (
            facilityImages
              .slice(0, 3)
              .map((image, index) => (
                <img
                  key={index}
                  src={typeof image === "string" ? image : image.url}
                  alt={`Gym facility ${index + 1}`}
                />
              ))
          ) : (
            <>
              <img
                src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=700"
                alt="Gym strength training"
              />

              <img
                src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=700"
                alt="Personal fitness training"
              />

              <img
                src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700"
                alt="Gym equipment"
              />
            </>
          )}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section
        className="about-cta"
        style={
          about.ctaImage ? { backgroundImage: `url(${about.ctaImage})` } : {}
        }
      >
        <div className="about-cta-overlay"></div>

        <div className="about-cta-content">
          <span className="about-label">YOUR JOURNEY STARTS HERE</span>

          <h2>
            {about.ctaTitle || "READY TO BECOME"}
            <br />
            <span>{about.ctaHighlight || "STRONGER?"}</span>
          </h2>

          <p>
            {about.ctaDescription ||
              "Stop waiting for the perfect time. Start building the best version of yourself today."}
          </p>

          <Link to="/register" className="about-btn">
            JOIN STRONGER FITNESS <FaArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default About;
