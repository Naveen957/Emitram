import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import api from '../api/axios'
import { IoMdHome } from "react-icons/io";
export default function Login() {
    const navigate = useNavigate();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        const role = localStorage.getItem("role");
        if (token && role) {
            if (role === "user") navigate("/user");
            else if (role === "Trainer") navigate("/trainer/dashboard");
        }
    }, [navigate]);

    const handleSubmit = (e) => {
        e.preventDefault();
        login(phone, password)

    };
    const login = async (mobile, password) => {
        try {
            const res = await api.post(
                `/auth/login`,
                { mobile, password },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = res.data;

            if (data.success) {
                toast.success("Login Success");
                localStorage.setItem("accessToken", data.accessToken);
                localStorage.setItem("userId", data.user._id);
                localStorage.setItem("role", data.role);
                if (data.role === "user") {
                    // localStorage.setItem("agreementSigned", data.user.agreementSigned);

                    if (!data.user.agreementSigned) {
                        setTimeout(() => {
                            navigate("/agreement")
                        }, 1500);
                    } else if (!data.user.trainingScheduled) {
                        setTimeout(() => {
                            navigate("/schedule-training")
                        }, 1500);
                    }
                    else {
                        setTimeout(() => {
                            navigate("/user")
                        }, 1500);
                    }
                } else if (data.role === "Trainer") {
                    setTimeout(() => {
                        navigate("/trainer/dashboard")
                    }, 1500);
                }
            } else {
                throw new Error(data.message || "Login failed");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br bg-[#F3FFFF] ">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className=" p-8  w-full max-w-md ">
                {/* Header */}

                <button
                    type="submit"
                    className="flex items-center justify-center py-2 px-6 bg-[#25C1A3] hover:bg-[#16947b] text-white font-semibold rounded-lg shadow-lg transition duration-300 mb-6 mx-auto"
                    onClick={() => navigate('/')}
                >
                    <IoMdHome className="inline-block mr-2 text-2xl" />
                    Home
                </button>


                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Phone Input */}
                    <div>

                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Login ID"
                            className="w-full px-4 py-3  border border-gray-300 focus:ring-1 focus:ring-[#25C1A3] focus:outline-none"
                            required
                        />
                    </div>

                    {/* Password Input */}
                    <div>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full px-4 py-3  border border-gray-300 focus:ring-1 focus:ring-[#25C1A3] focus:outline-none"
                            required
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full py-3 bg-[#25C1A3] hover:bg-[#16947b] text-white font-semibold rounded-xl shadow-lg transition duration-300"
                    >
                        Sign In
                    </button>
                </form>
                <p className="mt-10 px-11 font-semibold text-sm text-[#c5ced1]" >Copyright © 2025 | ESTA Enterprises Pvt. Ltd</p>
            </div>

        </div>
    );
}