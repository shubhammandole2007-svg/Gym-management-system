import React from "react";
import { Outlet } from "react-router-dom";
import AdminNavbar from "../src/components/admin/AdminNavbar";
import Footer from "../src/components/Footer";
import "./AdminLayout.css";

const AdminLayout = () => {
  return (
    <div className="admin-layout">
      <AdminNavbar />
      <main className="admin-main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default AdminLayout;
