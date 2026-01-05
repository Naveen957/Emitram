import React, { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faUpload, faRotateLeft, faChevronDown, } from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";
import instance from "../api/axios";

const Notification = () => {
  const [tags, setTags] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [notifitcationtype,setNotifitcationtype] = useState("")
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);

  const handleDivClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(selectedFile.type)) {
      toast.info("Only JPG, JPEG, PNG, Webp files are allowed");
      return;
    }

    if (selectedFile.size > 1024 * 1024) {
      toast.warn("File size should not exceed 1MB");
      return;
    }

    setFile(selectedFile);
  };

  const options = ["All Users", "Pending Renewal", "Disabled Users"];

  const removeTag = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const selectOption = (option) => {
    if (!tags.includes(option)) {
      setTags([...tags, option]);
    }
    setDropdownOpen(false); // close after selecting
  };

  const clearAll = () => {
    setTags([]);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = async () => {
    if (tags.length === 0) {
      toast.warn("Please select at least one category.");
      return;
    }
    if (!title.trim()) {
      toast.warn("Title cannot be empty.");
      return;
    }

    if (!message.trim()) {
      toast.warn("Message cannot be empty.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("message", message);
      formData.append("category", tags[0]);
      formData.append("notifitcationtype", notifitcationtype);
      if (file) {
        formData.append("image", file);
      }

      const res = await instance.post("/notification/send-message", formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      toast.success(res.data.message || "Message sent successfully!");
      setTitle("")
      setMessage("");
      setTags([]);
      setFile(null);
      setNotifitcationtype("notification");
    } catch (err) {
      toast.error("Failed to send message.");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Send Notifications</h1>
      <p className="text-gray-500 mb-6">
        Welcome back! Here’s what’s happening with your platform.
      </p>

      {/* Dropdown + Clear */}
      <div className="flex items-center gap-3 mb-4 relative">
        <div className="relative w-1/4" ref={dropdownRef}>
          <button
            className="w-full flex justify-between items-center border rounded-lg px-3 py-2 text-sm hover:text-gray-600 bg-[#F6FAFD]"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <span className="text-gray-400 hover:text-gray-600 ">
              {tags.length > 0
                ? "Select more categories..."
                : "Select User Category"}
            </span>
            <FontAwesomeIcon icon={faChevronDown} size="sm" />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 mt-2 w-full bg-white border rounded-lg shadow-lg z-10">
              {options.map((option) => (
                <div
                  key={option}
                  className={`px-4 py-2 text-sm cursor-pointer ${tags.includes(option)
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "hover:bg-gray-100"
                    }`}
                  onClick={() =>
                    !tags.includes(option) ? selectOption(option) : null
                  }
                >
                  {option}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          className="p-2 border rounded-lg hover:bg-gray-100"
          onClick={clearAll}
        >
          <FontAwesomeIcon icon={faRotateLeft} size="sm" />
        </button>
      </div>

      {/* Tags */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {tags.map((tag) => (
          <div
            key={tag}
            className="flex items-center gap-2 bg-[rgb(var(--brand-primary))] text-white px-4 py-1 rounded-md text-sm"
          >
            {tag}
            <FontAwesomeIcon
              icon={faXmark}
              size="xs"
              className="cursor-pointer"
              onClick={() => removeTag(tag)}
            />
          </div>
        ))}
      </div>

      {/* message Title */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mb-8">
        {/* Title */}
        <div>
          <label className="block text-gray-700 font-medium mb-2">
            Message Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg p-3 focus:ring-1 focus:ring-black outline-none bg-[#F6FAFD]"
          />
        </div>

        {/* Package */}
        <div>
          <label className="block text-gray-700 font-medium mb-2">
            Select Notification Type
          </label>
          <div className="relative">
            <select
              value={notifitcationtype}
              onChange={(e) => setNotifitcationtype(e.target.value)}
              className="w-1/2 border rounded-lg p-3 focus:ring-1 focus:ring-black outline-none bg-[#F6FAFD]"
            >
              <option value="notification">notification</option>
              <option value="Promotion">Promotion</option>
              <option value="system">system</option>
            </select>
           
          </div>
        </div>
      </div>


      {/* Message + Upload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">

        {/* Message Box */}
        <div >
          <label className="block text-gray-700 font-medium mb-2">
            Your message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full sm:w-full md:w-full h-50 border rounded-lg p-3 focus:ring-1 focus:ring-black outline-none bg-[#F6FAFD]"
          />
        </div>

        {/* Upload */}
        <div>
          <label className="block text-gray-700 font-medium mb-2">
            Upload Photo
          </label>
          <div
            className="w-full sm:w-full md:w-1/2 border-2 border-dashed h-50 rounded-lg p-6 flex flex-col items-center justify-center text-center text-gray-500 cursor-pointer hover:bg-[#F6FAFD]"
            onClick={handleDivClick}
          >
            {!file ? (
              <>
                <FontAwesomeIcon
                  icon={faUpload}
                  size="lg"
                  className="text-[rgb(var(--brand-primary))] mb-2"
                />
                <p className="text-sm">
                  Click to upload or drag and drop <br />
                  <span className="text-gray-400">
                    JPG, JPEG, PNG , Webp (max 1MB, 250 × 250px Preferred)
                  </span>
                </p>
              </>
            ) : (
              <div className="flex flex-col items-center">
                <img
                  src={URL.createObjectURL(file)}
                  alt="Preview"
                  className="mt-2 w-70 h-35 object-cover rounded"
                />
                <button
                  type="button"
                  className="mt-1 text-red-500 text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                >
                  Remove
                </button>

              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileChange}
              accept="image/*"
            />
          </div>

        </div>

      </div>

      {/* Submit */}
      <div className="mt-6">
        <button
          onClick={handleSubmit}
          className="bg-[rgb(var(--brand-primary))] hover:scale-102 transition-transform duration-300 text-white px-6 py-3 rounded-lg"
        >
          Send message to users
        </button>
      </div>
    </div>
  );
};

export default Notification;
