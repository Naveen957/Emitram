import React, { useState, useEffect } from "react";
import { Bell, Settings, Home, Menu, X, LogOut } from "lucide-react";
import instance from "../../user/api/axios";
import { useNavigate, NavLink, Link } from "react-router-dom";
import { toast } from "react-toastify";

export default function Navbar() {
    const [profilepic, setProfilepic] = useState(""); // store URL string
    const [imgLoaded, setImgLoaded] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const fallback = "/fallbackprofile.jpg"; // public folder fallback
    const navigate = useNavigate();

    const handleLogout = async () => {
        const ok = window.confirm("Do you really want to logout?");

        if (ok) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("userId");
            toast.info("Logged out successfully");
            navigate("/");
        }
    };

    useEffect(() => {
        const fetchProfilePic = async () => {
            try {
                const response = await instance.get(`/user/get-profile-pic`, { responseType: "blob" });
                const imgUrl = URL.createObjectURL(response.data);
                setProfilepic(imgUrl);
            } catch (err) {
                setProfilepic(""); 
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
            .catch((err) =>toast.error(err.response?.data?.message || err.message));
    }, []);

    useEffect(() => {
        if (messages.length > 0) {
            const interval = setInterval(() => {
                setCurrentIndex((prev) => (prev + 1) % messages.length);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [messages]);



    return (
        <div className="relative">
            <nav className="w-full flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 py-2 bg-[#FCFDFF] shadow-sm">
                {/* Logo Section */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    <Link to="/user">
                        <img
                            src="/emithramcsp.png"   // ✅ make sure path is correct (in public/)
                            alt="Logo"
                            className="w-auto h-12 sm:h-14 md:h-16"
                        />
                    </Link>
                </div>

                {/* Desktop/Tablet Right Section (768px and above) */}
                <div className="hidden md:flex items-center gap-6 lg:gap-8 flex-shrink-0 ">
                    <div className="relative">
                        <button
                            onClick={() => { navigate("notifications") }}>
                            <Bell className="w-6 h-6 text-gray-500 cursor-pointer" />
                        </button>
                    </div>
                    <button
                        onClick={handleLogout}
                    >
                        <LogOut className="w-5 h-5 text-red-500 cursor-pointer" />
                    </button>

                    {/* Profile Image */}
                    <div className="w-12 h-12 relative rounded-full border-3 border-[#E8F5F4] overflow-hidden flex-shrink-0 cursor-pointer"
                        onClick={() => { }}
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
                        <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer" onClick={handleLogout}>
                            <LogOut className="w-5 h-5 text-red-500 cursor-pointer" />
                            <span className="text-sm text-gray-700">Logout</span>
                        </div>
                        {/* <button
                            onClick={handleLogout}
                        >
                            
                        </button> */}
                    </div>
                </div>
            )}
            <div className="w-full flex items-center justify-between py-2 bg-gradient-to-r from-[#24BD6F] to-[#3595C9] shadow-sm">
            </div>
        </div>

    );
}