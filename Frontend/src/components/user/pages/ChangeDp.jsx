import { useRef, useState, useEffect } from "react";
import axios from "axios";
import api from '../api/axios'
import { t } from "i18next";
import { toast } from "react-toastify";




const ProfileCard = () => {
    const fileInputRef = useRef(null);
    const [preview, setPreview] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const fallback = "/fallbackprofile.jpg";



    // 🔹 Fetch user from backend
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get(`/user/current-user`);

                if (res.data?.user?.profile_pic) {
                    setPreview(res.data?.user?.profile_pic);
                }
            } catch (err) {
                toast.error(err.response?.data?.message || err.message);
            }
        };
        fetchUser();
    }, []);

    // Open file input
    const handleChoose = () => fileInputRef.current.click();

    // Preview file
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };
    // Confirm & upload
    const handleConfirm = async () => {
        if (!selectedFile) return toast.warn("Choose an image first!");

        try {
            const formData = new FormData();
            formData.append("profile_pic", selectedFile);
            const userId = localStorage.getItem("userId")
            if (userId) {
                const res = await api.put(
                    `/user/update/${userId}`,
                    formData,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );

                if (res.data?.user?.profile_pic) {


                    setPreview(profile_pic);
                }

                toast.success("Profile updated!");

                window.location.reload();
            }

            setSelectedFile(null);
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };


    return (
        <>
            <div className="flex justify-center">
                <div className="w-[600px]   p-6 space-y-6 m-10">

                    <div className="flex justify-center items-center mt-10">
                        <div className="w-60 h-60 bg-gray-200  border-2 border-[#31C4A8] flex items-center rounded-full overflow-hidden">
                            <div className="w-57 h-57 bg-gray-200 m-1.5 flex border-2 border-[#b5d1cc] items-center rounded-full overflow-hidden">
                                {preview ? (
                                    <img src={preview} alt="profile dp" className="w-full h-full object-cover" />
                                ) : (
                                    <img
                                        src={fallback}
                                        alt="Fallback"
                                        className="w-full h-full object-cover "
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-center gap-2.5">
                        <button
                            onClick={handleChoose}
                            className="w-[180px] h-[40px] rounded-md bg-[#379b84] flex justify-center items-center font-bold text-white"
                        >
                            Change DP
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="w-[180px] h-[40px] rounded-md bg-[#379b84] flex justify-center font-bold items-center text-white"
                        >
                            Confirm DP
                        </button>

                    </div>

                    {/* Hidden input */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                </div>
            </div>
        </>
    );
};

export default ProfileCard;
