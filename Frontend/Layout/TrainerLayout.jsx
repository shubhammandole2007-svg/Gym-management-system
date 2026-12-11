import React from "react";
import { Outlet } from "react-router-dom";
import UserNavbar from "../src/components/User/Usernavbar";
import TrainerNavbar from "../src/components/Traniner/trainerNavbar";
import Footer from "../src/components/Footer"
const TrainerLayout = () => {
  return (
    <div className="trainer-layout">
      <TrainerNavbar />
      <main className="trainer-main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default TrainerLayout;
