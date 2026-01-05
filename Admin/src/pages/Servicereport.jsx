import React, { useState, useEffect } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { RotateCw, Search } from "lucide-react";
import instance from "../api/axios";
import { Fragment } from "react";
import { ChevronDownIcon, CheckIcon } from "@heroicons/react/24/solid";
import {
    Listbox,
    ListboxButton,
    ListboxOptions,
    ListboxOption,
    Transition,
} from "@headlessui/react";
import { toast } from "react-toastify";



export default function ServiceBarChart() {
    const [data, setData] = useState([]);
    const [rawData, setRawData] = useState([]);
    const [spin, setSpin] = useState(false);
    const [days, setDays] = useState(30);
    const [search, setSearch] = useState("");
    const [filtered, setFiltered] = useState([]);
    const [userMode, setUserMode] = useState(false);

    // Fetch all services once
    useEffect(() => {
        instance
            .get("/userserviceget")
            .then((res) => {
                setRawData(res.data.data || []);
                setFiltered(res.data.data || []);
            })
            .catch((err) => {
                toast.error(err.response?.data?.message || err.message);
            });
    }, []);


    // Apply days filter + search filter
    useEffect(() => {
        if (!filtered.length) {
            setData([]);
            return;
        }

        const now = new Date();
        const cutoff = new Date();
        cutoff.setDate(now.getDate() - days);

        // if we are in "user mode" (mobile search), just show that user's services
        if (userMode) {
            const counts = {};
            filtered.forEach((item) => {
                const createdAt = new Date(item.createdAt);
                if (createdAt >= cutoff && createdAt <= now) {
                    const serviceName = item.service?.name || "Unknown";
                    counts[serviceName] = (counts[serviceName] || 0) + 1;
                }
            });

            let formatted = Object.entries(counts).map(([name, count]) => ({
                name,
                Service: count,
            }));

            // ✅ sort and pick top 10 services
            formatted = formatted.sort((a, b) => b.Service - a.Service).slice(0, 10);

            setData(formatted);
            return;
        }

        // otherwise aggregate across all users
        const counts = {};
        filtered.forEach((item) => {
            const createdAt = new Date(item.createdAt);
            if (createdAt >= cutoff && createdAt <= now) {
                const serviceName = item.service?.name || "Unknown";
                counts[serviceName] = (counts[serviceName] || 0) + 1;
            }
        });

        let formatted = Object.entries(counts).map(([name, count]) => ({
            name,
            Service: count,
        }));

        formatted = formatted.sort((a, b) => b.Service - a.Service).slice(0, 10);

        setData(formatted);
    }, [days, filtered, userMode]);

    // Handle search
    const handleSearch = (value) => {
        setSearch(value);

        if (!value) {
            setFiltered(rawData);
            setUserMode(false);
            return;
        }

        // check if search is a mobile number
        const result = rawData.filter(
            (item) =>
                item.user?.mobile?.toString().includes(value) ||
                item.user?.centre_id?.toString().includes(value)
        );

        setFiltered(result);

        // if found user by mobile, enable userMode
        if (result.length > 0 && result[0].user?.mobile?.toString().includes(value)) {
            setUserMode(true);
        } else {
            setUserMode(false);
        }
    };

    return (
        <div className="p-6">
            <div className="pb-6 border-b border-gray-300 mb-4">
                <h1 className="text-2xl font-bold pb-2">Service Report</h1>
                <p className="text-gray-500">
                    Welcome back! Here’s what’s happening with your platform.
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
                {/* Search */}
                <div className="flex items-center w-full sm:w-1/2 lg:w-2/6">
                    <div className="relative w-full">
                        <span className="absolute left-3 top-2 text-gray-400">
                            <Search size={16} />
                        </span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => handleSearch(e.target.value)}
                            placeholder="Search by mobile or centre ID"
                            className="w-full rounded-lg border border-gray-200 pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-gray-400 bg-[#F6FAFD]"
                        />
                    </div>
                </div>

                {/* Days filter + Refresh */}
                <div className="flex gap-3 sm:gap-4">
                    <div className="w-40">
                        <Listbox value={days} onChange={setDays}>
                            <div className="relative">
                                {/* Button */}
                                <ListboxButton className="relative w-full cursor-pointer rounded-xl bg-[#F6FAFD] py-2 pl-3 pr-10 text-left text-sm border border-gray-200 text-gray-700 focus:outline-none focus:ring-1 focus:ring-gray-400">
                                    <span>{days} days</span>
                                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                        <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                                    </span>
                                </ListboxButton>

                                {/* Options */}
                                <Transition
                                    as={Fragment}
                                    leave="transition ease-in duration-100"
                                    leaveFrom="opacity-100 scale-100"
                                    leaveTo="opacity-0 scale-95"
                                >
                                    <ListboxOptions className="absolute mt-1 max-h-60 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg focus:outline-none focus:ring-1 focus:ring-gray-400 text-sm z-10">
                                        {[30, 60, 90, 180, 365].map((day) => (
                                            <ListboxOption
                                                key={day}
                                                value={day}
                                                className={({ active }) =>
                                                    `relative cursor-pointer select-none py-2 pl-10 pr-4 ${active ? "bg-[rgb(var(--brand-primary)/0.1)]  text-[rgb(var(--brand-primary))]" : "text-gray-700"
                                                    }`
                                                }
                                            >
                                                {({ selected }) => (
                                                    <>
                                                        <span
                                                            className={`block truncate ${selected ? "font-medium" : "font-normal"
                                                                }`}
                                                        >
                                                            {day} days
                                                        </span>
                                                        {selected && (
                                                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[rgb(var(--brand-primary))]">
                                                                <CheckIcon className="h-5 w-5" />
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                            </ListboxOption>
                                        ))}
                                    </ListboxOptions>
                                </Transition>
                            </div>
                        </Listbox>
                    </div>


                    <button
                        className="flex-1 sm:flex-none px-2 sm:px-3 py-2 border border-gray-200 rounded-lg text-gray-600 bg-[#F6FAFD] focus:outline-none"
                        onClick={() => {
                            setSpin(true);
                            setTimeout(() => setSpin(false), 400);
                            setSearch("");
                            setFiltered(rawData);
                            setUserMode(false);
                        }}
                    >
                        <RotateCw
                            size={16}
                            className={`transform transition-transform duration-1000 ${spin ? "rotate-[360deg]" : ""
                                }`}
                        />
                    </button>
                </div>
            </div>

            {/* Chart */}
            <div className="w-3/4 p-4 bg-[#F6FAFD] rounded-xl mt-4">
                <h2 className="text-2xl font-bold">
                    {userMode ? "User Services" : "Service Usage"}
                </h2>
                <p className="text-gray-500 pb-4 text-sm">
                    {userMode
                        ? "Services done by this user"
                        : "services usage over time"}
                </p>
                {data.length > 0 ? (
                    <div className="h-[420px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <XAxis dataKey="name" />
                                <YAxis allowDecimals={false} domain={[0, "dataMax + 1"]} />
                                <Tooltip />
                                <Bar dataKey="Service" fill="rgb(var(--brand-primary))" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p className="text-center text-gray-400 mt-10">No data available</p>
                )}
            </div>
        </div>
    );
}
