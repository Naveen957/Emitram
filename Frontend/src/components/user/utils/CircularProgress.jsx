import React from "react";

const CircularProgress = ({ totalSteps = 10, completedSteps = 5, size = 90 }) => {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (completedSteps / totalSteps) * circumference;
  const remaining = circumference - progress;

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e5e7eb" /* gray background circle */
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#14b8a6" /* teal color progress */
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={remaining}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} /* start from top */
        />
        <text
          x="50%"
          y="50%"
          dominantBaseline="middle"
          textAnchor="middle"
          className="text-sm font-semibold fill-gray-700"
          style={{ fontSize: "1rem" }}
        >
          {completedSteps} of {totalSteps}
        </text>
      </svg>
    </div>
  );
};

export default CircularProgress;
