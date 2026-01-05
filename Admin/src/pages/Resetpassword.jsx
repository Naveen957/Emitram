import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";
import instance from "../api/axios.js";

export default function ResetPassword() {
  const [isResetMode, setIsResetMode] = useState(false);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const [showOld, setShowOld] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async () => {
    if (newPass !== confirmPass) {
      toast.error("Passwords do not match!");
      return;
    }
    if (newPass.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    try {
      const { data } = await instance.put("/user/reset-password", {
        oldPassword: oldPass,
        newPassword: newPass,
        confirmPassword: confirmPass,
      });

      if (data.success) {
        toast.success(data.message || "Password updated successfully!");
        setOldPass("");
        setNewPass("");
        setConfirmPass("");
        setIsResetMode(false);
      } else {
        toast.error(data.message || "Password update failed!");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.statusText ||
        err.message ||
        "Something went wrong!";
      toast.error(msg);
    }
  };

  return (
    <>
      {!isResetMode ? (
        <div className="flex">
          <div className="p-4 rounded-lg w-full max-w-sm">
            <button
              className="bg-[rgb(var(--brand-primary))] text-white py-2 px-4 rounded hover:bg-[rgb(var(--brand-primary-hover))] transition"
              onClick={() => setIsResetMode(true)}
            >
              Reset Password
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-center items-center mt-20">
          <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-gray-400">
              Change Password
            </h2>

            {/* Old Password */}
            <div className="relative mb-3">
              <input
                type="text" 
                placeholder="Old Password"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-gray-400"
                onChange={(e) => setOldPass(e.target.value)}
              />
              <span
                className="absolute right-3 top-2.5 cursor-pointer text-gray-500"
                onClick={() => setShowOld(!showOld)}
              >
                {showOld ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>

            {/* New Password */}
            <div className="relative mb-3">
              <input
                type="text" // you wanted new password visible; change to "password" if needed
                placeholder="New Password"
                className="w-full border border-gray-300 rounded px-3 py-2 mb-3 focus:outline-none focus:ring-1 focus:ring-gray-400"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
              />
            </div>

            {/* Confirm Password */}
            <div className="relative mb-4">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm Password"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
              />
              <span
                className="absolute right-3 top-2.5 cursor-pointer text-gray-500"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>

            <div className="flex justify-between">
              <button
                className="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 transition"
                onClick={handleSubmit}
              >
                Submit
              </button>
              <button
                className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 transition"
                onClick={() => setIsResetMode(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
