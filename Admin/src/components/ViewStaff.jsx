import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from '../api/axios';
import {
    Smartphone,
    Mail,
    Edit,
    MessageSquare,
    IndianRupee,
    Calendar,
    X,
    Phone,
    Pen,
    StickyNote
} from "lucide-react";
import { useRef } from "react";
import "leaflet/dist/leaflet.css";
import { Loading1 } from "../utils/Constants";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";
import AddStaff from "../pages/AddStaff";
import Mypopup from "../utils/Mypopup";
import { toast } from "react-toastify";

const ViewStaff = () => {
    const { id: userId } = useParams();
    const [user, setUser] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const pageRef = useRef();
    const [sendmessage, setSendmessage] = useState(false);
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [notifitcationtype, setNotifitcationtype] = useState("");
    const [showProof, setShowProof] = useState(false);



    const fetchUser = async () => {
        if (!userId) {
            setError("User ID missing!");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError("");
        try {
            const res = await api.get(`/staff/get/${userId}`);
            if (res.data.success) {
                const fetchedUser = res.data.staff;
                if (!fetchedUser || !fetchedUser._id) throw new Error("No user found");

                setUser(fetchedUser);
            } else {
                setError("Failed to load user data");
            }

        } catch (err) {
            setError("Failed to load user data");
            toast.error(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userId) {
            fetchUser();
        }
    }, [userId]);


    if (loading) return <div className="w-full h-screen flex justify-center items-center">
        <Loading1 />
    </div>;
    if (error) return <p className="text-center py-6 text-red-500">{error}</p>;
    if (!user) return <p className="text-center py-6 text-red-500">No user found</p>;

    const handleSubmit = async (e) => {
        e.preventDefault();


        if (!title || !message) {
            toast.info("Title and Message are required!");
            return;
        }

        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("message", message);
            formData.append("notifitcationtype", notifitcationtype);
            if (user) {
                const response = await api.post(
                    `/notification/send-message/${user?._id}`,
                    formData,
                );
                toast.success("Message sent successfully!");
            }
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                error.response?.data ||
                error.message ||
                "Server error";

            toast.error("Failed to send message ");
        }
    };
    return (
        <div ref={pageRef} className="w-full my-10 p- max-w-4xl mx-auto bg-[#f5f5f5] rounded-2xl lg:p-10 shadow-lg p-4 sm:p-6">
            {/* Header */}
            <div className="flex flex-wrap justify-between border-b border-gray-300 p-2">
                <div className="flex flex-col sm:flex-row items-center gap-4  pb-4 uppercase">
                    <div className="relative w-[90px] h-[90px] bg-gray-100 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow duration-300 flex-shrink-0">
                        <img
                            src={
                                user.user?.profile_pic
                                ??
                                "/images/profile_pic_placeholder.jpeg"
                            }
                            alt={user?.name || "User"}
                            className="w-[90px] h-[90px] rounded-full border-2 border-white object-cover"
                        />
                        <CheckBadgeIcon className='absolute top-[5px] right-[-8px] w-7 h-7 text-blue-500 max-sm:w-6 max-sm:h-6' />

                    </div>

                    <div className="text-center sm:text-left flex flex-col gap-2">
                        <h2 className="text-xl sm:text-2xl font-semibold flex flex-col sm:flex-row items-center justify-center sm:justify-start text-gray-600 gap-2">
                            <span className="flex items-center gap-2 flex-wrap">
                                {user.user?.name}
                                <span
                                    className={`px-3 py-1 rounded-full text-xs sm:text-sm flex items-center gap-1 ${user.user?.status === "active" ? "bg-[#22C55D] text-white" : "bg-gray-400 text-white"
                                        }`}
                                >
                                    {user.user?.status}
                                </span>

                            </span>
                        </h2>
                        <div className="flex gap-5 flex-wrap items-center">
                            <p className="w-fit sm:mx-0 bg-gray-100 text-xs sm:text-sm text-gray-600 rounded-full">
                                Designation: {user.designation?.name}
                            </p>
                            <p className="w-fit sm:mx-0 bg-white px-3 py-1 text-xs sm:text-sm text-gray-600 rounded-full">
                                Id: {user.staffId}
                            </p>
                        </div>
                    </div>

                </div>
            </div>


            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 sm:py-6">
                {/* Left Side */}
                <div className="space-y-4 p-2 sm:p-4">
                    {/* Contact Info */}
                    <div className="space-y-2 p-2 flex flex-col gap-2">
                        <div className="flex items-center justify-start ">
                            <h3 className="text-base sm:text-lg font-semibold uppercase text-gray-500 flex items-center gap-2">
                                Contact Information
                            </h3>
                        </div>
                        <p className="flex items-center gap-2 text-black text-sm sm:text-base">
                            <Smartphone size={16} className="text-gray-500 flex-shrink-0" /> {user.user?.mobile}
                        </p>
                        <p className="flex items-center gap-2 sm:gap-3 text-black text-sm sm:text-base break-all">
                            <Mail size={16} className="text-gray-500 flex-shrink-0" /> {user.user?.email}
                        </p>
                    </div>

                    {/* Franchise Details */}
                    <div className="space-y-2 p-2 flex flex-col gap-2">
                        <div className="flex items-center justify-start">
                            <h3 className="text-base sm:text-lg font-semibold uppercase text-gray-500 flex items-center gap-2">
                                Other Details
                            </h3>
                        </div>
                        <p className="flex items-center gap-2 sm:gap-3 text-gray-600 text-sm sm:text-base">
                            <IndianRupee size={18} color="#8e908f" /> Salary: <span className="font-semibold">₹{user.salary}</span>
                        </p>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            <Calendar size={16} color="#8e908f" />
                            <span className="px-2 sm:px-4 py-2 bg-gray-200 text-xs sm:text-sm font-semibold text-gray-500 rounded-full">
                                DOJ: {new Date(user.user.created_at).toLocaleDateString()}
                            </span>
                        </div>
                        {user.official_phone && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
                            <Phone size={16} className="text-gray-500 flex-shrink-0" />Office Number : {user.official_phone}
                        </p>)}
                        {user.user.remarks && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
                            <Pen size={16} className="text-gray-500 flex-shrink-0" />Remarks : {user.user.remarks}
                        </p>)}
                    </div>
                </div>

                {/* Right Side */}
                <div className="space-y-4 p-4 sm:p-6 relative">

                    {/* Quick Actions */}
                    <div className="flex flex-col gap-3">
                        <h3 className="text-base sm:text-lg font-semibold uppercase text-gray-500">
                            Quick Actions
                        </h3>
                        <div className="flex flex-col gap-2 sm:gap-3">
                            <button
                                onClick={() => { setIsOpen(true) }}
                                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm"
                            >
                                <Edit size={18} /> Edit Details
                            </button>
                            <button onClick={() => { setSendmessage(true); }} className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm">
                                <MessageSquare size={18} /> Send Message
                            </button>
                            <button
                                onClick={() => setShowProof(true)}
                                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm"
                            >
                                <StickyNote size={18} /> Proof
                            </button>

                        </div>
                    </div>
                </div>
            </div>

            {/* Popup Modal */}
            {sendmessage && (
                <div className="fixed  z-5000  inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm bg-opacity-50">
                    <div className="bg-white rounded-xl shadow-lg w-96 max-w-md p-6 relative animate-fadeIn">
                        <h2 className="text-xl font-semibold mb-4 text-gray-500">Enter Details</h2>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                            <button
                                type="button"
                                onClick={() => setSendmessage(false)}
                                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
                            >
                                <X size={22} />
                            </button>

                            {/* 👇 Dropdown for notifitcationtype */}
                            <select
                                value={notifitcationtype}
                                onChange={(e) => setNotifitcationtype(e.target.value)}
                                className="border-2 border-gray-300 uppercase rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#c5e8df  ]"
                            >
                                <option value="notification">Notification</option>
                                <option value="Promotion">Promotion</option>
                                <option value="system">System</option>
                            </select>

                            <input
                                type="text"
                                placeholder="Enter title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="border-2 border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#c5e8df]"
                            />

                            <textarea
                                placeholder="Enter message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                className="border-2 border-gray-300 rounded-md px-3 py-2 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#c5e8df]"
                            />
                            <div className="flex justify-end gap-3 mt-3">
                                <button
                                    type="button"
                                    onClick={() => setSendmessage(false)}
                                    className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-[#19A684] text-white rounded-lg hover:bg-[#09836a]"
                                >
                                    Send
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-lg w-[95%] max-w-5xl p-6 relative overflow-y-auto max-h-[95vh]">
                        {/* Close */}
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        {/* AddStaff Form inside modal */}
                        <AddStaff
                            initialData={{
                                _id: user._id,
                                userid: user.user?._id ?? "",
                                name: user.user?.name ?? "",
                                mobile: user.user?.mobile ?? "",
                                email: user.user?.email ?? "",
                                status: user.user?.status ?? "",
                                role: user.user?.role ?? "",
                                remarks: user.user?.remarks ?? "",
                                created_at: user.user?.created_at ?? "",
                                profile_pic: user.user?.profile_pic ?? "",
                                designationName: user.designation?.name,
                                designation_role: user.designation?.role,
                                official_phone: user.official_phone,
                                joining_date: user.user?.created_at,
                                salary: user.salary,
                                designation: user.designation?._id,
                                id_proof: user.id_proof
                            }}
                            mode="edit"
                            onSubmitSuccess={() => setIsOpen(false)}
                            onCancel={() => setIsOpen(false)}

                        />
                    </div>
                </div>
            )}

            {showProof && user.id_proof && (
                <Mypopup child={
                    <div className="flex w-full justify-center items-center">
                        <img
                            src={user.id_proof}
                            alt="ID Proof"
                            className="max-w-full h-auto border rounded shadow"
                        />
                    </div>} onClose={() => { setShowProof(false) }} />

            )}
        </div>
    );
};

export default ViewStaff;