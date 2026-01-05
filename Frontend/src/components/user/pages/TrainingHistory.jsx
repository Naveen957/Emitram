import React, { useEffect, useState } from "react";
import api from "../../user/api/axios";
import {
    CheckBadgeIcon,
    CalendarIcon,
    ClockIcon,
    PencilIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import { Loading1 } from "../../user/utils/Constants";
import { CheckCircleIcon, ClockAlert, EllipsisVerticalIcon, ShieldAlert, X } from "lucide-react";
import Mypopup from "../../trainer/components/Mypopup";

const TrainingHistory = ({ }) => {
    const [trainings, setTrainings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [data, setData] = useState(null);
    const [mainLoading, setMainLoading] = useState(true);
    const [rateModal, setRateModal] = useState(false)
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState("");

    useEffect(() => {
        fetch()
    }, []);

    useEffect(() => {
        if (data)
            fetchTrainings();
    }, [data]);

    const fetch = async () => {
        setMainLoading(true);
        try {
            const res = await api.get(`/training`);
            if (res.data.success) {
                setData(res.data.training)
                if (res.data.training?.feedback) setFeedback(res.data.training?.feedback)
                if (res.data.training?.rate) setFeedback(res.data.training?.rate)
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Error while fetching datas, try again");
        } finally {
            setMainLoading(false);
        }
    }

    const fetchTrainings = async () => {
        setIsLoading(true);
        try {
            const res = await api.get(`/training/schedules/get/${data._id}`);
            if (res.data.success) {
                setTrainings(res.data.schedules);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Error while fetching dates, try again");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFeedback = async () => {
        try {
            const res = await api.put(`/training/${data._id}`, {
                feedback, rate: rating
            });
            if (res.data.success) {
                toast("Successfully rated,Thank you")
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong, try again");
        } finally {
            setRateModal(false)
            fetch()
        }
    }

    return (
        <>
            {mainLoading ? (
                <div className="w-full h-screen flex justify-center items-center">
                    <Loading1 />
                </div>
            ) : (<div className="px-30 max-md:px-15 max-lg:px-20 max-xl:px-25 max-sm:px-10 py-6 mt-7">
                <div className="flex flex-wrap p-5 shadow-lg w-fit rounded-2xl gap-5 bg-gradient-to-r from-blue-400 to-purple-400">
                    <div className="flex flex-col justify-center items-center">
                        <div className="flex h-20 w-20 rounded-[50%]">
                            <img className="w-full h-full object-cover rounded-[50%]"
                                src={data?.trainer?.profile_pic ?? "/profile_pic_placeholder.jpeg "}
                                alt="" />
                        </div>
                        <div className="text-yellow-400 text-md">
                            ★★★★☆
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 justify-center text-white font-semibold">
                        <h1 className="font-bold">{data?.trainer?.name ?? "Trainer"}</h1>
                        <p className=''> Designation: Technical Training Officer</p>
                        <p className=''> Phone: +91 {data?.trainer?.mobile ?? ""}</p>
                        {data && data.trainer && data.status === "completed" && !data.rate &&
                            (<button onClick={() => { setRateModal(true) }} className="mt-2 bg-gradient-to-r from-green-400 to-green-600 text-white cursor-pointer rounded-md w-fit px-5 py-2">Rate Trainer</button>)}
                    </div>
                </div>
                <h2 className="text-2xl font-semibold text-teal-600 my-6">Training Details</h2>
                {rateModal && (
                    <Mypopup
                        onClose={() => setRateModal(false)}
                        title={"🌟 Feedback Form"}
                        child={
                            <div className="flex flex-col justify-center items-center gap-4 px-5 py-2">
                                {/* Star Rating */}
                                <div className="flex items-center gap-3 text-gray-600">
                                    Rating: {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            className={`text-[50px] ${star <= rating ? "text-yellow-400" : "text-gray-300"
                                                }`}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>

                                {/* Feedback Textarea */}
                                <textarea
                                    rows={4}
                                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-teal-400 focus:outline-none"
                                    placeholder="Write your feedback..."
                                    value={feedback}
                                    onChange={(e) => setFeedback(e.target.value)}
                                />

                                {/* Submit Button */}
                                <button
                                    onClick={handleFeedback}
                                    className="bg-teal-600 text-white py-2 px-4 rounded-lg hover:bg-teal-700 transition"
                                >
                                    Submit Feedback
                                </button>
                            </div>
                        }
                    />
                )}

                {isLoading ? (
                    <div className="w-full flex justify-center items-center">
                        <Loading1 />
                    </div>
                ) : trainings.length === 0 ? (
                    <p className="text-gray-500 text-center">No training sessions found</p>
                ) : (
                    <div className="grid gap-4 grid-cols-5 max-[450px]:grid-cols-1 max-xl:grid-cols-4 max-lg:grid-cols-3 max-md:grid-cols-2 max-sm:grid-cols-1 ">
                        {trainings.map((training, index) => (
                            <div
                                key={index}
                                className="bg-white shadow-md rounded-lg p-5 hover:shadow-lg transition duration-300 flex flex-col gap-2 justify-between"
                            >
                                <div className="flex-col flex gap-2">
                                    <div className="flex flex-wrap justify-between">
                                        <h3 className="text-lg font-bold text-gray-800 mb-2">
                                            {training.title ?? `Tutorial ${index + 1}`}
                                        </h3>
                                    </div>

                                    {/* Date */}
                                    <div className="flex flex-wrap items-center gap-2 text-gray-600 text-sm mb-1">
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
                                    <div className="flex flex-wrap items-center gap-2 text-gray-600 text-sm mb-1">
                                        <ClockIcon className="h-5 w-5 text-teal-500" />
                                        <span>{training.timeSlot ?? "10:00"}</span>
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    {training.status === "completed" ? (
                                        <span className="flex items-center gap-1 text-green-600 font-semibold">
                                            <CheckBadgeIcon className="h-6 w-6" />
                                            Completed
                                        </span>
                                    ) : training.status === "scheduled" ? (
                                        <span className="flex flex-wrap items-center gap-1 text-orange-400 font-semibold">
                                            <ClockAlert className="h-6 w-6" />
                                            Pending
                                        </span>
                                    ) : (
                                        <span className="flex flex-wrap  items-center gap-1 text-red-600 font-semibold">
                                            <ShieldAlert className="h-6 w-6" />
                                            Absent
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>)}
        </>

    );
};

export default TrainingHistory;
