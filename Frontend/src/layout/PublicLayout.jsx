import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/public/navbar";
import Footer from "../components/public/footer";

export default function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}