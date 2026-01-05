import React, { useEffect, useState } from "react";

const StaffContainer = ({
  title,
  count,
  subtitle,
  persentage,
  icon: Icon,
  color = "green",
  duration = 200, // animation duration (ms)
}) => {
  const [displayCount, setDisplayCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(count, 10);
    if (isNaN(end)) return;

    const incrementTime = 10; // ms
    const step = (end / duration) * incrementTime;

    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        start = end;
        clearInterval(timer);
      }
      setDisplayCount(Math.floor(start));
    }, incrementTime);

    return () => clearInterval(timer);
  }, [count, duration]);

  return (
    <div className="p-6 bg-[#FAFDFF] border-2 rounded-xl border-[#F2F3F5] flex flex-col gap-2">
      <p className="text-gray-400 font-bold">{title}</p>
      <div className="flex gap-1">
        <div className="flex flex-col gap-2 min-w-[160px]">
          <div className="flex gap-3 items-center">
            {/* animated count */}
            <p className="text-gray-500 font-bold text-3xl">{displayCount}</p>
            <span
              className={`bg-${color}-100 p-2 text-sm font-semibold rounded-4xl text-${color}-600`}
            >
              {persentage}
            </span>
          </div>
          <p className="text-gray-400 text-[12px]">{subtitle}</p>
        </div>
        <div
          className={`bg-${color}-100 rounded-md w-12 h-12 flex justify-center items-center`}
        >
          {Icon && <Icon className={`text-${color}-600 w-6 h-6`} />}
        </div>
      </div>
    </div>
  );
};

export default StaffContainer;
