import React from 'react'
import { CheckBadgeIcon } from '@heroicons/react/24/solid';
import { useState } from 'react';
import { useEffect } from 'react';
import api from "../api/axios"
import { Loading1 } from '../utils/Constants';
import { useNavigate } from "react-router-dom";
import { Gift, TriangleAlert, Settings } from "lucide-react";
import { toast } from 'react-toastify';


const WelcomeContainer = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true)
    const [notifications, setNotifications] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchUser()
    }, [])

    const fetchUser = async () => {
        try {
            setLoading(true)
            const res = await api.get("/user/current-user")
            if (res.data.success) {
                setUser(res.data.user)
                setLoading(false)
            }
        }
        catch (err) {
            toast.error(err.response?.data?.message || "server error");
        }
    }

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const storedUserId = localStorage.getItem("userId"); // only from localStorage
                if (!storedUserId) return setNotifications([]);

                const res = await api.get(`/notification/notifications/${storedUserId}`);

                if (res.data.success) {
                    setNotifications(res.data.messages || []);
                } else {
                    setNotifications([]);
                }
            } catch (err) {
                toast.error(err.response?.data?.message || err.message);
                setNotifications([]);
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, []); // ✅ empty dependency array, runs only once

    // Icon mapping: only show specific icons, no default

    const renderIcon = (type) => {
        if (!type) return <Settings className="w-6 h-6  text-white" />; // default

        const t = type.trim().toLowerCase();

        if (t === "promotion") {
            return <Gift className="w-6 h-6 text-yellow-600" />;
        }

        if (t === "services" || t === "service" || t === "system") {
            return <TriangleAlert className="w-6 h-6  text-red-500" />;
        }

        // 🔹 Default fallback (any other type)
        return <Settings className="w-6 h-6  text-white" />;
    };
    return (
        <div className='px-15 pt-5 max-[1250px]:px-10 max-[1100px]:px-7 select-none'>
            {loading ?
                <Loading1 />
                : (<div className="grid grid-cols-2 max-[1050px]:grid-cols-1 max-[950px]:p-5 bg-gradient-to-r from-[#D9EAE9] to-[#bde7e5] p-10 rounded-lg shadow-lg gap-8 place-items-center">
                    <div className="flex flex-col gap-5">
                        <div className="flex gap-6 flex-wrap">
                            <div className="relative">
                                <img
                                    className='w-[60px] h-[60px] max-sm:w-[50px] max-sm:h-[50px] rounded-[50%] object-cover'
                                    src={user?.profile_pic ?? "/fallbackprofile.jpg"} alt="profile" />
                                <CheckBadgeIcon className='absolute top-[-1px] right-[-12px] w-7 h-7 text-blue-500 max-sm:w-6 max-sm:h-6' />
                            </div>
                            <div className="flex flex-col">
                                <h1 className='font-bold text-2xl max-xl:text-lg'>Welcome, {user?.name ?? ""}</h1>
                                <p className='text-gray-600'>Your digital gateway to government services</p>
                            </div>
                        </div>
                        <div className="flex gap-5 flex-wrap">
                            <p className='bg-white py-2 px-4 rounded-4xl text-[13px] font-semibold shadow-sm text-gray-700'>ID: {user?.centre_id ?? "undifined"}</p>
                            <span className='bg-gradient-to-r from-green-400 to-green-500 shadow-sm text-white py-2 px-4 rounded-4xl text-[13px] font-semibold'>ACTIVE</span>
                        </div>
                        <p className='text-gray-600'>Access all government services, utilities, and certificates from one
                            secure platform Fast, reliable, and available 24/7.</p>
                    </div>
                    <div className="flex flex-col gap-4 w-full">
                        {notifications.length > 0 ? (
                            (() => {
                                const latestNotif = notifications[notifications.length - 1]; // last one
                                return (
                                    <div
                                        key={latestNotif._id}
                                        className="flex bg-gradient-to-r from-[#30A1AE] to-[#3695CB] p-5 gap-5 rounded-2xl relative shadow-2xl"
                                    >
                                        <div className="flex p-4 bg-[#ffffff49] rounded-lg h-fit">
                                            <div className="h-[25px] w-[25px] text-white">
                                                {renderIcon(latestNotif.message?.notifitcationtype)}
                                            </div>
                                        </div>

                                        <div className="flex flex-col text-white gap-3">
                                            <p className="font-bold text-lg">
                                                {latestNotif.message?.title || "New Notification"}
                                            </p>
                                            <p>{latestNotif.message?.message}</p>

                                            {/* Button instead of span */}
                                            <button
                                                onClick={() => navigate("/user/notifications")}
                                                className="mt-2 bg-gradient-to-r from-purple-400 to-purple-500 px-5 py-1 w-fit rounded-[20px] text-[13px] cursor-pointer hover:opacity-90"
                                            >
                                                View
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()
                        ) : (
                            <p className="text-white font-medium">No notifications available</p>
                        )}

                    </div>
                </div>)}
        </div>
    )
}

export default WelcomeContainer
