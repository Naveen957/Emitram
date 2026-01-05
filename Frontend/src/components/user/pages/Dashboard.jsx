import React from "react";
import WelcomeContainer from "../components/WelcomeContainer";
import AvailableService from "./AvailableService";

export default function Dashboard() {
 return (
    <div className="bg-gray-50">
      <WelcomeContainer />
      <AvailableService />
    </div>
  );
}

