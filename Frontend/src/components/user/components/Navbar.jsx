import React, { useState, useEffect } from "react";
import { Bell, Settings, Home, Menu, X, LogOut } from "lucide-react";
import instance from "../api/axios";
import { useNavigate, NavLink, Link } from "react-router-dom";
import { TfiAnnouncement } from "react-icons/tfi";
import Downloadform from "../pages/Downloadform";
import Posters from "../pages/Posters";
import Receipt from "../pages/Reciepts";
import PopupModal from "./PopupModal";
import Userprofile from "../pages/UserProfile";
import { Confirm1 } from "../utils/Constants";


export default function Navbar() {
    const [profilepic, setProfilepic] = useState(""); // store URL string
    const [imgLoaded, setImgLoaded] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [openModal, setOpenModal] = useState(null);
    const fallback = "/fallbackprofile.jpg";
    const [unreadCount, setUnreadCount] = useState(0);
    const userId = localStorage.getItem("userId");


    const navigate = useNavigate();

    const handleLogout = async () => {
        const ok = await Confirm1({
            title: "Logout",
            message: "Do you really want to logout?",
            confirmText: "Yes, Logout",
        });

        if (ok) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("userId");
            setTimeout(() => {
                navigate("/");
            }, 1500)
        }
    };


    useEffect(() => {
        const fetchProfilePic = async () => {
            try {
                const response = await instance.get(`/user/current-user`);
                setProfilepic(response.data.user.profile_pic);

            } catch (err) {
                setProfilepic("");
                console.log(err);

            }
        };
        fetchProfilePic();
    }, []);

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };
    useEffect(() => {
        instance
            .get("/scroll")
            .then((res) => {
                const data = res.data.data

                const sortedmessage = data.sort((a, b) => {
                    return (a.priority || 999) - (b.priority || 999)
                })
                setMessages(sortedmessage)

            })
            .catch((err) => toast.error(err.response?.data?.message || err.message));
    }, []);

    useEffect(() => {
        if (messages.length > 0) {
            const interval = setInterval(() => {
                setCurrentIndex((prev) => (prev + 1) % messages.length);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [messages]);

    useEffect(() => {
        const fetchNotifications = async () => {
            instance
                .get(`notification/count/${userId}`)
                .then((res) => {
                    if (res.data.success) {
                        setUnreadCount(res.data.count);
                    }
                })
                .catch((err) => {
                    toast.error(err.response?.data?.message || err.message);
                });
        };

        fetchNotifications();
    }, [userId]);

    return (
        <div className="relative select-none">
            <nav className="w-full flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 py-2 bg-[#FCFDFF] shadow-sm">
                {/* Logo Section */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    <Link to="/user">
                        <img
                            src="/emithramcsp.png"
                            alt="Logo"
                            className="w-auto h-12 sm:h-14 md:h-16"
                        />
                    </Link>
                </div>

                {/* Desktop/Tablet Middle Section - Show all buttons (768px and above) */}
                <div className="hidden md:flex items-center gap-3 lg:gap-5 flex-grow justify-center">
                    <a onClick={() => { navigate("") }} className="inline-block">
                        <Home className="w-6 h-6 text-[#2FC0AB] cursor-pointer" />
                    </a>

                    <button
                        className=" px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-[#EEF8F7] text-[#2FC0AB] border-2 border-[#B3E5DA] hover:bg-[#64CCB3] hover:text-white"
                        onClick={() => setOpenModal({ component: <Downloadform /> })}
                    >
                        Download Forms
                    </button>


                    <button
                        className="px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-[#EEF8F7] text-[#2FC0AB] border-2 border-[#B3E5DA] hover:bg-[#64CCB3] hover:text-white"
                        onClick={() => setOpenModal({ component: <Posters />, size: "lg" })}
                    >
                        Posters
                    </button>

                    <button
                        className="px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-[#EEF8F7] text-[#2FC0AB] border-2 border-[#B3E5DA] hover:bg-[#64CCB3] hover:text-white"
                        onClick={() => setOpenModal({ component: <Receipt />, size: "ml" })}
                    >
                        Receipt
                    </button>

                    <PopupModal
                        isOpen={!!openModal}
                        onClose={() => setOpenModal(null)}
                        size={openModal?.size || "md"}
                    >
                        {openModal?.component}
                    </PopupModal>

                </div>

                {/* Mobile Middle Section - Only Home Icon (below 768px) */}
                <div className="flex md:hidden items-center flex-grow justify-center">
                    <a href="/user" className="inline-block">
                        <Home className="w-6 h-6 text-[#64CCB3] cursor-pointer" />
                    </a>
                </div>

                {/* Desktop/Tablet Right Section (768px and above) */}
                <div className="hidden md:flex items-center gap-6 lg:gap-8 flex-shrink-0  justify-center align-middle ">
                    <button onClick={() => { navigate("notifications") }} className="relative">
                        <Bell className="w-6 h-6 text-gray-500 cursor-pointer mt-1" />

                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold w-4 h-4 flex items-center justify-center rounded-full">
                                {unreadCount}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={handleLogout}
                    >
                        <LogOut className="w-5 h-5 text-red-500 cursor-pointer" />
                    </button>

                    {/* Profile Image */}
                    <div className="w-12 h-12 relative rounded-full border-3 border-[#E8F5F4] overflow-hidden flex-shrink-0 cursor-pointer"
                        onClick={() => setOpenModal({ component: <Userprofile Click={() => setOpenModal(false)} /> })}
                    >
                        {!imgLoaded && (
                            <img
                                src={fallback}
                                alt="Fallback"
                                className="w-full h-full object-cover "
                            />
                        )}

                        {profilepic && (
                            <img
                                src={profilepic}
                                alt="Profile"
                                className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
                                onLoad={() => setImgLoaded(true)}
                                onError={() => setImgLoaded(false)}
                            />
                        )}
                    </div>
                </div>

                <div className="flex md:hidden items-center gap-3 flex-shrink-0">
                    {/* Profile Image */}
                    <div className="w-10 h-10 relative rounded-full border-3 border-[#E8F5F4] overflow-hidden flex-shrink-0">
                        {!imgLoaded && (
                            <img
                                src={fallback}
                                alt="Fallback"
                                className="w-full h-full object-cover"
                            />
                        )}

                        {profilepic && (
                            <img
                                src={profilepic}
                                alt="Profile"
                                className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
                                onLoad={() => setImgLoaded(true)}
                                onError={() => setImgLoaded(false)}
                            />
                        )}
                    </div>

                    {/* Dropdown Toggle Button */}
                    <button
                        onClick={toggleDropdown}
                        className="p-1 text-gray-500 hover:text-[#64CCB3] transition-colors"
                        aria-label="Menu"
                    >
                        {isDropdownOpen ? (
                            <X className="w-6 h-6" />
                        ) : (
                            <Menu className="w-6 h-6" />
                        )}
                    </button>
                </div>
            </nav>

            {/* Mobile Dropdown Menu (below 768px only) */}
            {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 bg-[#FCFDFF] shadow-lg border-t border-gray-100 z-50 md:hidden">
                    <div className="px-4 py-3 space-y-3">
                        {/* Notifications */}
                        <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                            <Bell className="w-5 h-5 text-gray-500" />
                            <span className="text-sm text-gray-700">Notifications</span>
                        </div>

                        {/* Settings */}
                        <button
                            onClick={handleLogout}
                        >
                            <LogOut className="w-5 h-5 text-red-500 cursor-pointer" />
                        </button>

                        {/* Download Forms Button */}
                        <button className="w-full border border-[#2FC0AB] text-[#2FC0AB] px-2 py-1 rounded-md hover:bg-[#64CCB3] hover:text-white transition font-semibold bg-[#EEF8F7] text-md "
                            onClick={() => setOpenModal({ component: <Downloadform /> })}
                        >
                            Download Forms
                        </button>

                        {/* Posters Button */}
                        <button className="w-full border border-[#2FC0AB] text-[#2FC0AB] px-2 py-1 rounded-md hover:bg-[#64CCB3] hover:text-white transition font-semibold bg-[#EEF8F7] text-md "
                            onClick={() => setOpenModal({ component: <Posters /> })}
                        >
                            Posters
                        </button>
                        <button
                            className="px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-[#EEF8F7] text-[#2FC0AB] border-2 border-[#B3E5DA] hover:bg-[#64CCB3] hover:text-white"
                            onClick={() => setOpenModal({ component: <Receipt /> })}
                        >
                            Receipt
                        </button>
                    </div>
                </div>
            )}
            <div className="w-full flex items-center justify-between py-3 bg-gradient-to-r from-[#24BD6F] to-[#3595C9] shadow-sm">
                <span className="flex items-center gap-2 bg-white font-semibold text-lg text-[#268778] pl-4 pr-2 rounded-r-full">
                    <TfiAnnouncement className="text-2xl " />
                    <span className="pl-2 pr-1">Latest Updates</span>
                </span>

                <div className="flex-1 overflow-hidden">
                    {messages && messages.length > 0 && (
                        <div className="marquee-content">
                            {messages.map((msg, i) => (
                                <span key={i} className="text-white text-lg">
                                    {msg.message} <span className="mx-6 text-white text-xl">•</span>

                                </span>
                            ))}

                            {/* Duplicate for seamless loop */}
                            {messages.map((msg, i) => (
                                <span key={`dup-${i}`} className="text-white text-lg">
                                    {msg.message} <span className="mx-6 text-white text-xl">•</span>


                                </span>
                            ))}
                        </div>
                    )}
                </div>


            </div>
        </div>

    );
}