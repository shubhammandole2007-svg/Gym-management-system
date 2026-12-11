import React, { useState } from "react";
import { Link } from "react-router-dom";

import {
  FaDumbbell,
  FaArrowRight,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaClock,
  FaInstagram,
  FaFacebookF,
  FaTwitter,
  FaYoutube,
  FaPaperPlane,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";

import contactService from "../services/user/ContactService";

import "./Contact.css";
// CONTACT INFORMATION
const contactInfo = [
  {
    icon: <FaMapMarkerAlt />,
    title: "OUR LOCATION",
    details: "123 Fitness Street, Nadiad, India",
    link: "https://www.google.com/maps/search/?api=1&query=123+Fitness+Street+Nadiad+Gujarat+India",
    linkText: "GET DIRECTIONS",
  },
  {
    icon: <FaPhoneAlt />,
    title: "PHONE NUMBER",
    details: "+91 9313277904",
    link: "tel:+919313277904",
    linkText: "CALL US NOW",
  },
  {
    icon: <FaEnvelope />,
    title: "EMAIL ADDRESS",
    details: "shubhammandole2007@gmail.com",
    link: "mailto:shubhammandole2007@gmail.com",
    linkText: "SEND EMAIL",
  },
  {
    icon: <FaClock />,
    title: "OPENING HOURS",
    details: "Monday - Sunday: 24 Hours",
    link: null,
    linkText: "",
  },
];

// OPENING HOURS
const openingHours = [
  { day: "Monday", time: "24 Hours" },
  { day: "Tuesday", time: "24 Hours" },
  { day: "Wednesday", time: "24 Hours" },
  { day: "Thursday", time: "24 Hours" },
  { day: "Friday", time: "24 Hours" },
  { day: "Saturday", time: "24 Hours" },
  { day: "Sunday", time: "24 Hours" },
];

// INITIAL FORM DATA
const initialFormData = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

// MAIN CONTACT COMPONENT
const Contact = () => {
  const [formData, setFormData] = useState(initialFormData);

  const [sending, setSending] = useState(false);

  const [status, setStatus] = useState({
    type: "",
    message: "",
  });

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setStatus({
      type: "",
      message: "",
    });
  };

  // HANDLE FORM SUBMISSION
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.message.trim()
    ) {
      setStatus({
        type: "error",
        message: "Please fill in all required fields.",
      });

      return;
    }

    try {
      setSending(true);

      setStatus({
        type: "",
        message: "",
      });

      // SEND DATA TO BACKEND
      const response = await contactService.sendContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        subject: formData.subject,
        message: formData.message.trim(),
      });

      // SUCCESS
      setStatus({
        type: "success",
        message:
          response.message ||
          "Thank you! Your message has been sent successfully.",
      });

      // RESET FORM
      setFormData(initialFormData);
    } catch (error) {
      console.error("Contact form submission error:", error);

      setStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to send your message. Please try again later.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="contact-page">
      {/* HERO SECTION */}
      <section className="contact-hero">
        <div className="contact-hero-overlay"></div>

        <div className="contact-hero-content">
          <span className="contact-label">
            <FaDumbbell /> GET IN TOUCH
          </span>

          <h1>
            CONTACT
            <br />
            <span>US.</span>
          </h1>

          <p>
            Have questions about memberships, training programs or our gym
            facilities? We are here to help you.
          </p>

          <div className="contact-breadcrumb">
            <Link to="/">HOME</Link>
            <FaArrowRight />
            <span>CONTACT</span>
          </div>
        </div>
      </section>

      {/* INTRO SECTION */}
      <section className="contact-intro">
        <span className="contact-label">WE WOULD LOVE TO HEAR FROM YOU</span>

        <h2>
          LET'S START A
          <br />
          <span>CONVERSATION.</span>
        </h2>

        <p>
          Whether you want to join our gym, learn about membership plans or
          speak with our team, feel free to contact us anytime.
        </p>
      </section>

      {/* CONTACT INFORMATION */}
      <section className="contact-info-section">
        <div className="contact-info-grid">
          {contactInfo.map((item, index) => (
            <div className="contact-info-card" key={index}>
              <div className="contact-info-icon">{item.icon}</div>

              <h3>{item.title}</h3>

              <p>{item.details}</p>

              {item.link && (
                <a
                  href={item.link}
                  target={item.link.startsWith("https") ? "_blank" : undefined}
                  rel={item.link.startsWith("https") ? "noreferrer" : undefined}
                >
                  {item.linkText} <FaArrowRight />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT FORM SECTION */}
      <section className="contact-form-section">
        <div className="contact-form-info">
          <span className="contact-label">CONTACT OUR TEAM</span>

          <h2>
            WE ARE READY
            <br />
            <span>TO HELP YOU.</span>
          </h2>

          <p>
            Fill out the form and our team will get back to you as soon as
            possible.
          </p>

          <div className="contact-form-detail">
            <FaPhoneAlt />
            <div>
              <h4>CALL US</h4>
              <p>+91 98765 43210</p>
            </div>
          </div>

          <div className="contact-form-detail">
            <FaEnvelope />
            <div>
              <h4>EMAIL US</h4>
              <p>info@strongerfitness.com</p>
            </div>
          </div>

          <div className="contact-socials">
            <span>FOLLOW US</span>

            <div>
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <FaFacebookF />
              </a>

              <a
                href="https://x.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
              >
                <FaTwitter />
              </a>

              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <FaYoutube />
              </a>
            </div>
          </div>
        </div>

        {/* CONTACT FORM */}
        <div className="contact-form-wrapper">
          <h3>SEND US A MESSAGE</h3>

          <p>Fill in your details below.</p>

          {/* SUCCESS / ERROR MESSAGE */}
          {status.message && (
            <div
              className={`contact-status ${status.type}`}
              role="alert"
              aria-live="polite"
            >
              {status.type === "success" ? (
                <FaCheckCircle />
              ) : (
                <FaTimesCircle />
              )}

              <span>{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="contact-input-row">
              <div className="contact-input-group">
                <label htmlFor="contact-name">YOUR NAME *</label>

                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  disabled={sending}
                />
              </div>

              <div className="contact-input-group">
                <label htmlFor="contact-email">YOUR EMAIL *</label>

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  maxLength={254}
                  required
                  disabled={sending}
                />
              </div>
            </div>

            <div className="contact-input-row">
              <div className="contact-input-group">
                <label htmlFor="contact-phone">PHONE NUMBER</label>

                <input
                  id="contact-phone"
                  type="tel"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={20}
                  disabled={sending}
                />
              </div>

              <div className="contact-input-group">
                <label htmlFor="contact-subject">SUBJECT</label>

                <select
                  id="contact-subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  disabled={sending}
                >
                  <option value="">Select a subject</option>
                  <option value="Membership">Membership</option>
                  <option value="Personal Training">Personal Training</option>
                  <option value="Programs">Fitness Programs</option>
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="contact-input-group">
              <label htmlFor="contact-message">YOUR MESSAGE *</label>

              <textarea
                id="contact-message"
                name="message"
                placeholder="Write your message here..."
                rows="6"
                value={formData.message}
                onChange={handleChange}
                maxLength={5000}
                required
                disabled={sending}
              ></textarea>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="contact-submit-btn"
              disabled={sending}
            >
              {sending ? (
                "SENDING..."
              ) : (
                <>
                  SEND MESSAGE <FaPaperPlane />
                </>
              )}
            </button>
          </form>
        </div>
      </section>

      {/* OPENING HOURS */}
      <section className="contact-hours-section">
        <div className="contact-hours-image">
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000"
            alt="Stronger Fitness gym interior"
            loading="lazy"
          />
        </div>

        <div className="contact-hours-content">
          <span className="contact-label">VISIT OUR GYM</span>

          <h2>
            OPENING
            <br />
            <span>HOURS.</span>
          </h2>

          <p>
            We make it easier for you to stay consistent with your fitness
            goals.
          </p>

          <div className="opening-hours-list">
            {openingHours.map((item, index) => (
              <div className="opening-hours-item" key={index}>
                <span>{item.day}</span>
                <strong>{item.time}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MAP SECTION */}
      <section className="contact-map-section">
        <div className="contact-map-heading">
          <span className="contact-label">FIND OUR LOCATION</span>

          <h2>
            VISIT <span>OUR GYM.</span>
          </h2>

          <p>Come and experience the Stronger Fitness difference in person.</p>
        </div>

        <div className="contact-map">
          <iframe
            title="Gym location map"
            src="https://www.google.com/maps?q=Nadiad,Gujarat,India&output=embed"
            width="100%"
            height="420"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          ></iframe>
        </div>

        <p className="map-note">
          Demo map location: Nadiad, Gujarat. Replace it with your actual gym
          address.
        </p>
      </section>

      {/* FINAL CTA */}
      <section className="contact-cta">
        <div className="contact-cta-overlay"></div>

        <div className="contact-cta-content">
          <span className="contact-label">
            YOUR FITNESS JOURNEY STARTS HERE
          </span>

          <h2>
            READY TO GET
            <br />
            <span>STRONGER?</span>
          </h2>

          <p>
            Join our fitness community and take the first step towards a
            healthier lifestyle.
          </p>

          <Link to="/pricing" className="contact-primary-btn">
            VIEW MEMBERSHIP PLANS <FaArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Contact;
