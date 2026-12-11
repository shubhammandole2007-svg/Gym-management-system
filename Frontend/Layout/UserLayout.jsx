import React from "react";
import { Outlet } from "react-router-dom";
import UserNavbar from "../src/components/User/Usernavbar";
import Footer from "../src/components/Footer";

const UserLayout = () => {
  return (
    <div className="user-layout">
      <UserNavbar />
      <main className="user-main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default UserLayout;
