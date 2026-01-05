import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import Navbar from "../components/trainer/components/Navbar";
import WelcomeTrainer from "../components/trainer/components/WelcomeTrainer"
import { ToastContainer } from "react-toastify";



export default function TrainerLayout() {
  const navItems = [
    { label: "Upcoming Sessions", path: "dashboard" },
    { label: "View all customers", path: "customers" },
    { label: "Add a new session", path: "new-session" },
    { label: "Set Availability", path: "set-availability" },
  ];
  return (
    <div className="flex flex-col h-screen w-full">
      {/* Navbar always at top */}
      <div className="flex-shrink-0 z-10">
        <Navbar />
      </div>
      <div className="px-12 py-7 max-sm:px-3 max-sm:py-2 bg-[#F3FFFF]">
        <div className="p-7 bg-white">
          <WelcomeTrainer />
          <div className="flex mt-10 max-sm:mt-4 flex-wrap max-sm:grid max-sm:grid-cols-2 max-sm:gap-2 max-sm:place-items-center">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.path}
                className="px-3 py-2 font-semibold text-md transition relative max-md:text-sm max-sm:text-[13px]"
              // onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                {({ isActive }) => (
                  <div>
                    <span className={`${isActive ? "text-[#19A684]" : "text-gray-500 hover:text-gray-700"} whitespace-nowrap px-[0%]`}>
                      {item.label}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-[4px] bg-[#19A684] rounded-t-3xl" />
                    )}
                  </div>
                )}
              </NavLink>
            ))}
          </div>
          <div className=" pt-5 pb-10">
            <Outlet />
          </div>
        </div>
      </div>
      <div className="flex py-[50px] bg-[#F3FFFF] w-full"></div>
      <ToastContainer />
    </div>


  );
}