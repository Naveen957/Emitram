import React, { useState } from "react";
import { RotateCw, Plus, X, Send } from "lucide-react";
import instance from '../api/axios.js'
import { toast } from "react-toastify";

function NotificationBanner() {
  const [messages, setMessages] = useState([""]); // start with one input
  const [selectedOptions, setSelectedOptions] = useState([]);

  const options = [
    { value: "all", label: "All Users" },
    { value: "pending", label: "Pending Renewal" },
    { value: "disabled", label: "Disabled Users" },
  ];

  // Add new input
  const handleAddInput = () => {
    setMessages([...messages, ""]);
  };

  // Remove input
  const handleRemoveInput = (index) => {
    const newMessages = messages.filter((_, i) => i !== index);
    setMessages(newMessages);
  };

  // Update input value
  const handleChange = (index, value) => {
    const newMessages = [...messages];
    newMessages[index] = value;
    setMessages(newMessages);
  };

  // Handle option select
  const handleSelect = (e) => {
    const value = e.target.value;
    if (value && !selectedOptions.includes(value)) {
      setSelectedOptions([...selectedOptions, value]);
    }
    e.target.value = ""; // reset dropdown
  };

  // Remove selected option
  const removeOption = (value) => {
    setSelectedOptions(selectedOptions.filter((opt) => opt !== value));
  };

// Submit messages
const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const res = await instance("/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, selectedOptions }),
    });

    const data = await res.json();

    if (data.success) {
      setMessages([""]); // reset messages
      setSelectedOptions([]); // reset filters
    } else {
      toast.error("server error");
    }
  } catch (error) {
      toast.error(error.response?.data?.message || error.message);
  }
};

const handleRefresh = (e)=>{
setSelectedOptions([])
}

  return (
    <div className="flex min-h-screen">
      <div className="flex-1 min-h-screen overflow-y-auto p-4 sm:p-6 bg-gray-100">
        <h1 className="text-xl sm:text-2xl font-bold mb-2">Send Notifications</h1>
        <p className="text-sm sm:text-base text-gray-600 mb-4">
          Welcome back! Here's what's happening with your platform.
        </p>

        {/* Dropdown and refresh button */}
        <div className="flex items-center gap-3 mb-4">
          <select onChange={handleSelect} className="p-2 border rounded-md text-sm sm:text-base">
            <option value="">Select</option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600" onClick={handleRefresh}>
            <RotateCw size={18} />
          </button>
        </div>

        {/* Show selected options as tags */}
        <div className="flex flex-wrap gap-2 mb-6">
          {selectedOptions.map((opt) => {
            const label = options.find((o) => o.value === opt)?.label || opt;
            return (
              <span
                key={opt}
                className="flex items-center gap-1 bg-emerald-600 text-white px-3 py-1 rounded-full text-sm"
              >
                {label}
                <button onClick={() => removeOption(opt)}>
                  <X size={14} />
                </button>
              </span>
            );
          })}
        </div>

        {/* Dynamic message inputs */}
        <div>
          <h2 className="text-base sm:text-lg font-semibold mb-3">Your Messages</h2>
          {messages.map((msg, index) => (
            <div
              key={index}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-3 bg-white p-2 rounded-lg shadow w-full sm:w-fit"
            >
              <input
                type="text"
                value={msg}
                onChange={(e) => handleChange(index, e.target.value)}
                placeholder={`Message ${index + 1}`}
                className="w-full sm:w-[450px] md:w-[450px] lg:w-[450px] p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm sm:text-base" 
              />
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:justify-start">
                {messages.length > 1 && (
                  <button
                    onClick={() => handleRemoveInput(index)}
                    className="p-2 text-red-500 hover:bg-red-100 rounded-full"
                  >
                    <X size={18} />
                  </button>
                )}
                {index === messages.length - 1 && (
                  <>
                    <button
                      onClick={handleAddInput}
                      className="p-2 bg-green-500 text-white rounded-md hover:bg-[rgb(var(--brand-primary-hover))]"
                    >
                      <Plus size={18} />
                    </button>
                    <button
                      onClick={handleSubmit}
                      className="p-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600"
                    >
                      <Send size={18} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default NotificationBanner;