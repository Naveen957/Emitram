import React, { useEffect, useState } from "react";
import api from "../../user/api/axios";
import {
    CheckBadgeIcon,
    CalendarIcon,
    ClockIcon,
    PencilIcon,
    ShieldExclamationIcon,
    ArrowPathIcon,
    PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import { Loading1 } from "../../user/utils/Constants";
import { CheckCircleIcon, ClockAlert, EllipsisVerticalIcon, ShieldAlert, X } from "lucide-react";

const ViewFull = ({ itemId }) => {
    const [trainings, setTrainings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [openMenuIndex, setOpenMenuIndex] = useState(null); // 🔑 Track which item menu is open
    const [editModal, setEditModal] = useState(false);
    const [selectedTraining, setSelectedTraining] = useState(null)
    const [title, setTitle] = useState("");
    const [remarks, setRemarks] = useState("");

    useEffect(() => {
        fetchTrainings();
    }, []);

    const fetchTrainings = async () => {
        setIsLoading(true);
        try {
            const res = await api.get(`/training/schedules/get/${itemId}`);
            if (res.data.success) {
                setTrainings(res.data.schedules);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Error while fetching dates, try again");
        } finally {
            setIsLoading(false);
        }
    };

    const handleMenuToggle = (index) => {
        setOpenMenuIndex((prev) => (prev === index ? null : index));
    };

    const scheduleUpdate = async (data, sh) => {
        toast.info("Processing....wait for a moment");
        try {
            if (!sh) {
                return toast.error("Something went wrong, try again");
            }
            const res = await api.put(`/training/schedule/${sh._id}`, data);
            if (res.data.success) {
                toast.success("Updated successfully");
                fetchTrainings();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Error while fetching dates, try again");
        } finally {
            setOpenMenuIndex(null);
            setEditModal(false)
        }
    };

    return (
        <div className="px-4 py-6">
            <h2 className="text-2xl font-semibold text-teal-600 mb-4">Training Details</h2>

            {isLoading ? (
                <div className="w-full flex justify-center items-center">
                    <Loading1 />
                </div>
            ) : trainings.length === 0 ? (
                <p className="text-gray-500 text-center">No training sessions found</p>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {trainings.map((training, index) => (
                        <div
                            key={index}
                            className="bg-white shadow-md rounded-lg p-5 hover:shadow-lg transition duration-300 flex flex-col gap-2 justify-between"
                        >
                            <div className="flex-col flex gap-2">
                                <div className="flex justify-between">
                                    <h3 className="text-lg font-bold text-gray-800 mb-2">
                                        {training.title ?? `Tutorial ${index + 1}`}
                                    </h3>
                                    <div className="relative">
                                        <EllipsisVerticalIcon
                                            className="h-5 w-5 text-black cursor-pointer"
                                            onClick={() => handleMenuToggle(index)}
                                        />

                                        {/* Show menu only for the clicked index */}
                                        {openMenuIndex === index && (
                                            <div className="absolute right-0 top-6 bg-white rounded-xl shadow-lg z-30 w-48">
                                                {training?.status === "scheduled" ? (
                                                    <>
                                                        <button
                                                            onClick={() => scheduleUpdate({ status: "completed" }, training)}
                                                            className="flex gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-gray-700"
                                                        >
                                                            <CheckCircleIcon className="h-5 w-5 text-green-500" />
                                                            Session Completed
                                                        </button>

                                                        <button
                                                            onClick={() => scheduleUpdate({ status: "absent" }, training)}
                                                            className="flex gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-gray-700"
                                                        >
                                                            <ShieldExclamationIcon className="h-5 w-5 text-red-500" />
                                                            Absent
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        onClick={() => scheduleUpdate({ status: "scheduled" }, training)}
                                                        className="flex gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-gray-700"
                                                    >
                                                        <ArrowPathIcon className="h-5 w-5 text-blue-500" />
                                                        Reset to Scheduled
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => {
                                                        setEditModal(true);
                                                        setSelectedTraining(training);
                                                        setOpenMenuIndex(null);
                                                        setTitle(training?.title ?? "")
                                                        setRemarks(training?.remarks ?? "")
                                                    }}
                                                    className="flex gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-gray-700"
                                                >
                                                    <PencilSquareIcon className="h-5 w-5 text-green-500" />
                                                    Edit Session
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Date */}
                                <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                                    <CalendarIcon className="h-5 w-5 text-teal-500" />
                                    <span>
                                        {training.date
                                            ? new Date(training.date).toLocaleDateString("en-GB", {
                                                day: "2-digit",
                                                month: "short",
                                                year: "numeric",
                                            })
                                            : "0-0-0"}
                                    </span>
                                </div>

                                {/* Time */}
                                <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                                    <ClockIcon className="h-5 w-5 text-teal-500" />
                                    <span>{training.timeSlot ?? "10:00"}</span>
                                </div>

                                {/* Remarks */}
                                {training.remarks && (
                                    <div className="flex items-start gap-2 text-gray-600 text-sm mb-2">
                                        <PencilIcon className="h-5 w-5 text-teal-500" />
                                        <span>{training.remarks}</span>
                                    </div>
                                )}

                            </div>

                            {/* Status */}
                            <div className="mt-3 flex items-center gap-2">
                                {training.status === "completed" ? (
                                    <span className="flex items-center gap-1 text-green-600 font-semibold">
                                        <CheckBadgeIcon className="h-6 w-6" />
                                        Completed
                                    </span>
                                ) : training.status === "scheduled" ? (
                                    <span className="flex items-center gap-1 text-orange-400 font-semibold">
                                        <ClockAlert className="h-6 w-6" />
                                        Pending
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1 text-red-600 font-semibold">
                                        <ShieldAlert className="h-6 w-6" />
                                        Absent
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {editModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm ">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-fadeIn">

                        {/* Close Icon */}
                        <button
                            onClick={() => { setEditModal(false); setSelectedTraining(null) }}
                            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
                        >
                            <X size={22} />
                        </button>

                        {/* Title */}
                        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                            ✏️ Edit Schedule
                        </h2>

                        <div className="space-y-4">
                            <input
                                type="text"
                                placeholder="Title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                            <input
                                type="text"
                                placeholder="Remarks"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                        </div>
                        {/* Buttons */}
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => { setEditModal(false); setSelectedTraining(null) }}
                                className="px-5 py-2 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-100 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    scheduleUpdate({ title: title, remarks: remarks }, selectedTraining)
                                }}
                                className="px-5 py-2 rounded-xl bg-[#19A684] text-white font-medium hover:bg-[#0f886c] shadow-md transition"
                            >
                                Update
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ViewFull;
