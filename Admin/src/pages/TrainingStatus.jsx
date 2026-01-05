import React, { useState } from "react";
import TrainingTable from "../components/TrainingTable";

const TrainingStatus = () => {
    return (
        <div className="m-10 max-md:m-6 max-lg:max-8 max-sm:m-4">
            <div className="m-10 ml-5">
                <p className="font-bold text-2xl">Training Status</p>
                <p className="text-gray-500">
                    Welcome back! Here’s what’s Training staf with your platform.
                </p>
            </div>
            <TrainingTable/>
        </div>
    );
};

export default TrainingStatus;
