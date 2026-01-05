import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/user/components/Navbar";
import Sidebar from "../components/user/components/Sidebar";


export default function UserLayout() {
  return (

    <div className="flex flex-col h-screen w-full overflow-hidden">
      {/* Navbar always at top */}
      <div className="flex-shrink-0 z-10">
        <Navbar />
      </div>

      {/* Content area: sidebar + main */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar (scrolls independently) */}
        <div className="hide-scrollbar flex-shrink-0 overflow-y-auto">
          <Sidebar />
        </div>

        {/* Main content (scrolls independently) */}
        <main className="flex-1 overflow-y-auto ">
          <Outlet />
        </main>
      </div>
    </div>

  );
}