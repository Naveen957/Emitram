import React, { useEffect, useState, Fragment } from "react";
import {
  UsersRound,
  UserRoundCheck,
  UserRoundX,
  IndianRupee,
  ChevronDown,
  TrendingUp,
  ChartLine,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Listbox, Transition,ListboxButton } from "@headlessui/react";
import CountUp from "react-countup";
import instance from "../api/axios.js";
import { toast } from "react-toastify";

const dayOptions = [
  { value: "30", label: "30 days" },
  { value: "60", label: "60 days" },
  { value: "90", label: "90 days" },
  { value: "180", label: "180 days" },
  { value: "365", label: "365 days" },
];

function Dashboard() {
  const [days, setDays] = useState("30");
  const [stats, setStats] = useState(null);
  const [graphData, setGraphData] = useState(null);

  // Fetch stats
  useEffect(() => {
    instance
      .get("/user/counts")
      .then((res) => setStats(res.data))
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, []);

  // Fetch graph
  useEffect(() => {
    instance
      .get("/user/graph")
      .then((res) => setGraphData(res.data))
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, []);

  // Chart data builder
  const getChartData = () => {
    if (!graphData) return [];
    switch (days) {
      case "30":
        return Object.entries(graphData.users.weeks)
          .slice(0, 4)
          .map(([_, users], i) => ({
            label: `W${i + 1}`,
            users,
            revenue: Object.values(graphData.revenue.weeks)[i] || 0,
          }));
      case "60":
        return Object.entries(graphData.users.weeks)
          .slice(0, 8)
          .map(([_, users], i) => ({
            label: `W${i + 1}`,
            users,
            revenue: Object.values(graphData.revenue.weeks)[i] || 0,
          }));
      case "90":
        return Object.entries(graphData.users.weeks).map(([_, users], i) => ({
          label: `W${i + 1}`,
          users,
          revenue: Object.values(graphData.revenue.weeks)[i] || 0,
        }));
      case "180":
        return Object.entries(graphData.users.months)
          .slice(0, 6)
          .map(([m, users], i) => ({
            label: m.slice(0, 3),
            users,
            revenue: Object.values(graphData.revenue.months)[i] || 0,
          }));
      case "365":
        return Object.entries(graphData.users.months).map(([m, users], i) => ({
          label: m.slice(0, 3),
          users,
          revenue: Object.values(graphData.revenue.months)[i] || 0,
        }));
      default:
        return [];
    }
  };

  const chartData = getChartData();

  // Reusable stats cards
  const statCards = [
    {
      label: "Active Users",
      value: stats?.totalUsers,
      increment: stats?.active_users.increment[`day_${days}`],
      icon: <UsersRound className="text-green-600 w-4 h-4 sm:w-5 sm:h-5" />,
      color: "green",
      note: `Users active in last ${days} days`,
    },
    {
      label: "Awaiting Approval",
      value: stats?.new_users.count,
      increment: stats?.new_users.increment[`day_${days}`],
      icon: <UserRoundCheck className="text-green-600 w-4 h-4 sm:w-5 sm:h-5" />,
      color: "green",
      note: "New user registrations",
    },
    {
      label: "Disabled Users",
      value: stats?.inactive_users.count,
      increment: -stats?.inactive_users.decrement[`day_${days}`],
      icon: <UserRoundX className="text-red-600 w-4 h-4 sm:w-5 sm:h-5" />,
      color: "red",
      note: "Reduced from last month",
    },
    {
      label: "Total Revenue",
      value: stats?.revenue.amount[`day_${days}`],
      increment: stats?.revenue.increment[`day_${days}`],
      icon: <IndianRupee className="text-green-600 w-4 h-4 sm:w-5 sm:h-5" />,
      color: "green",
      note: `Total revenue in last ${days} days`,
      prefix: "₹",
    },
  ];

  return (
    <div className="flex min-h-screen">
      <div className="flex-1 min-h-screen overflow-y-auto p-3 sm:p-6 bg-gray-100">
        <h1 className="text-xl sm:text-2xl font-bold">Dashboard</h1>

        {/* Welcome + Dropdown */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-3 gap-3">
          <p className="text-gray-600 text-sm">
            Welcome back! Here's what's happening with your platform.
          </p>

          {/* Headless UI Dropdown */}
          <Listbox value={days} onChange={setDays}>
            <div className="relative w-full sm:w-40">
              <ListboxButton className="relative w-full cursor-pointer border border-gray-300 rounded-md px-3 py-2 text-sm text-left focus:outline-none focus:ring-2 focus:ring-green-500 pr-10">
                {dayOptions.find((opt) => opt.value === days)?.label}
                <span className="absolute inset-y-0 right-0 flex items-center bg-green-500 rounded-r-md px-2">
                  <ChevronDown className="w-4 h-4 text-white" />
                </span>
              </ListboxButton>
              <Transition
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <Listbox.Options className="absolute mt-1 w-full bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  {dayOptions.map((opt) => (
                    <Listbox.Option
                      key={opt.value}
                      value={opt.value}
                      className={({ active }) =>
                        `cursor-pointer select-none py-2 px-3 text-sm ${
                          active ? "bg-green-100 text-green-900" : "text-gray-900"
                        }`
                      }
                    >
                      {opt.label}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </Transition>
            </div>
          </Listbox>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 py-6">
          {statCards.map((card, i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow p-4 flex flex-col justify-between"
            >
              <p className="text-gray-500 text-sm">{card.label}</p>
              <div className="flex justify-between items-center mt-2">
                <h2 className="text-xl sm:text-2xl font-bold">
                  {card.prefix || ""}
                  <CountUp
                    start={0}
                    end={card.value || 0}
                    duration={1}
                    separator=","
                  />
                </h2>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      card.color === "green"
                        ? "text-green-600 bg-green-100"
                        : "text-red-600 bg-red-100"
                    }`}
                  >
                    {card.increment}%
                  </span>
                  <span
                    className={`px-2 py-1 rounded-md ${
                      card.color === "green" ? "bg-green-100" : "bg-red-100"
                    }`}
                  >
                    {card.icon}
                  </span>
                </div>
              </div>
              <p className="text-gray-400 text-xs mt-1">{card.note}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        {graphData ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* User Growth */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="text-green-600 w-5 h-5" />
                <h2 className="text-lg font-bold">User Growth</h2>
              </div>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        fontSize: "12px",
                        borderRadius: "6px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="users"
                      stroke="#16a34a"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Revenue */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center gap-2 mb-4">
                <ChartLine className="text-green-600 w-5 h-5" />
                <h2 className="text-lg font-bold">Revenue</h2>
              </div>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        fontSize: "12px",
                        borderRadius: "6px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#16a34a"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">Loading chart data...</div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
