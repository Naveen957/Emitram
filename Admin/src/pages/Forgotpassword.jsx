import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import instance from "../api/axios";
import {toast} from "react-toastify"

export default function ForgotPasswordFlow() {
  const navigate = useNavigate();
  const [step, setStep] = useState("mobile"); 
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [timer, setTimer] = useState(0);
  const [message, setMessage] = useState("");

  // Countdown effect
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

 const requestOtp = async () => {
  try {
    const res = await instance.post("/auth/forgot-password", {
      mobile,
    });

    setMessage(res.data.message);
    setStep("otp");
    setTimer(60); // 60 seconds countdown
  } catch (err) {
    setMessage(err.response?.data?.message || "Error sending OTP");
  }
};

// Verify OTP
const verifyOtp = async () => {
  try {
    const res = await instance.post("/auth/verify-otp", {
      mobile,
      otp,
    });

    setMessage(res.data.message);
    setStep("reset");
  } catch (err) {
    setMessage(err.response?.data?.message || "Error verifying OTP");
  }
};

// Reset Password
const resetPassword = async () => {
  try {
    const res = await instance.post("/auth/reset-password", {
      mobile,
      newPassword,
    });

    setMessage(res.data.message);
    toast.success("Password reset successful. Please log in with your new password.");
    setStep("mobile");
    navigate("/"); 

  } catch (err) {
    setMessage(err.response?.data?.message || "Error resetting password");
  }
};

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">

    <div className="max-w-sm mx-auto p-6 bg-white rounded-xl shadow-md ">
      <h2 className="text-xl font-bold mb-4">Forgot Password</h2>
      {message && <p className="text-sm text-gray-600 mb-2">{message}</p>}

      {step === "mobile" && (
        <>
          <input
            type="text"
            placeholder="Enter Mobile Number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="border p-2 w-full rounded mb-3"
          />
          <button
            onClick={requestOtp}
            className="bg-blue-600 text-white px-4 py-2 rounded w-full"
          >
            Send OTP
          </button>
        </>
      )}

      {step === "otp" && (
        <>
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="border p-2 w-full rounded mb-3"
          />

          <button
            onClick={verifyOtp}
            className="bg-green-600 text-white px-4 py-2 rounded w-full"
          >
            Verify OTP
          </button>

          {timer > 0 ? (
            <p className="text-sm text-gray-500 mt-2">
              Resend OTP in {timer}s
            </p>
          ) : (
            <button
              onClick={requestOtp}
              className="mt-2 bg-blue-600 text-white px-4 py-2 rounded w-full"
            >
              Resend OTP
            </button>
          )}
        </>
      )}

      {step === "reset" && (
        <>
          <input
            type="password"
            placeholder="Enter New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="border p-2 w-full rounded mb-3"
          />
          <button
            onClick={resetPassword}
            className="bg-purple-600 text-white px-4 py-2 rounded w-full"
          >
            Reset Password
          </button>
        </>
      )}
    </div>
    </div>
  );
}
