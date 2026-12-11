import React from "react";
import { useNavigate } from "react-router-dom";
import { FaDumbbell, FaArrowLeft } from "react-icons/fa";
import "./NotFound.css";

const NotFound = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <div className="not-found-icon">
          <FaDumbbell />
        </div>

        <h1 className="not-found-number">404</h1>

        <h2>
          PAGE <span>NOT FOUND</span>
        </h2>

        <div className="not-found-line"></div>

        <p>
          Looks like you've lost your way! The page you're trying to reach
          doesn't exist or may have been moved.
        </p>

        <button className="go-back-btn" onClick={handleGoBack}>
          <FaArrowLeft />
          <span>GO BACK</span>
        </button>

        <div className="not-found-footer">
          <span>STAY STRONG.</span> KEEP PUSHING.
        </div>
      </div>
    </div>
  );
};

export default NotFound;
