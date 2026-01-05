import React, { useState, useEffect } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import api from "../api/axios";
import { toast } from "react-toastify";

const Scrollnotification = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("");
  const [scrolls, setScrolls] = useState([]);
  const [scrollId, setScrollId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(""); // keep only description


  // Fetch all scrolls
  const fetchScrolls = async () => {
    try {
      const response = await api.get("/scroll");
      const data = response.data;
      setScrolls(data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message); }
  };

  useEffect(() => {
    fetchScrolls();
  }, []);

  // Open modal with selected scroll
  const handleEditClick = (scroll) => {
    setTitle(scroll.title);
    setPriority(scroll.priority);
    setMessage(scroll.message || ""); // <-- make sure this is here
    setScrollId(scroll._id || scroll.id);
    setIsOpen(true);
  };


  // Update scroll
  const handleUpdate = async () => {
    if (!scrollId) return;
    setLoading(true);
    try {
      const response = await api.put(`/scroll/${scrollId}`, {
        title,
        priority,
        message,
      });

      setIsOpen(false);
      fetchScrolls(); // refresh table
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete scroll
  const handleDelete = async (id) => {
    if (!id) return;

    try {
      const response = await api.delete(`/scroll/${id}`);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };


  // Create scroll
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/scroll", {
        title,
        priority,
        message,
      });
      // Reset form fields
      setTitle("");
      setPriority("");
      setMessage("");

      // Refresh scroll list
      fetchScrolls();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Scroll Notifications</h1>
      <p className="text-gray-500 mb-6">Send scroll notifications to the users.</p>

      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-3 mb-4 relative">
          <div className="relative w-1/4">
            <label className="block text-gray-700 font-medium mb-2">Scroll Title</label>
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-400 rounded px-3 py-2 bg-[#FFFFFF] text-sm focus:outline-none focus:ring focus:ring-gray-300"
              required
            />
          </div>

          <div className="relative w-1/4">
            <label className="block text-gray-700 font-medium mb-2">Scroll Priority</label>
            <input
              type="text"
              placeholder="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full border border-gray-400 rounded px-3 py-2 bg-[#FFFFFF] text-sm focus:outline-none focus:ring focus:ring-gray-300"
              required
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Scroll notification message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-[400px] sm:w-[90%] md:w-1/2 h-50 border-2 border-[#87d1c0] rounded-lg p-3 focus:ring-1 focus:ring-[#80d0bd] outline-none bg-[#EFEFEF]"
              required
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2 bg-[#19A684] text-white rounded-lg hover:bg-[#118268]"
          >
            Send to users
          </button>

          <div className="w-full h-[1px] bg-gray-300 mt-2"></div>
        </div>
      </form>

      {/* Scroll Table */}
      <div className="overflow-x-auto flex justify-start mt-20">
        <table className="w-[800px] max-w-full border-collapse rounded-lg overflow-hidden shadow-md text-sm">
          <thead>
            <tr className="bg-[#19A684] text-white uppercase border ">
              <th className="px-3 py-2 text-left border border-r-emerald-50 ">Sl No</th>
              <th className="px-3 py-2 text-left border border-r-emerald-50 ">Scroll Title</th>
              <th className="px-3 py-2 text-left border border-r-emerald-50">Priority</th>
              <th className="px-3 py-2 text-left border ">Action</th>
            </tr>
          </thead>

          <tbody className="bg-gray-100">
            {scrolls.map((scroll, i) => (
              <tr key={scroll._id || i} className="border-b border-b-gray-300">
                <td className="px-3 py-2">{i + 1}</td>
                <td className="px-3 py-2">
                  <div className="px-4 py-2 w-[300px] text-gray-500 bg-gray-50 rounded border border-gray-300 text-start text-sm hover:bg-gray-200">
                    {scroll.title}
                  </div>
                </td>
                <td className="px-3 py-2">
                  <div className="px-4 py-2 bg-gray-50 rounded border border-gray-300 text-center text-sm hover:bg-gray-200">
                    {scroll.priority}
                  </div>
                </td>
                <td className="px-3 py-2 flex gap-2">
                  <button
                    className="p-2 bg-gray-50 rounded hover:bg-gray-200 border border-gray-300"
                    onClick={() => handleEditClick(scroll)}
                  >
                    <Pencil size={14} className="text-gray-600" />
                  </button>
                  <button
                    onClick={() => handleDelete(scroll._id)}
                    className="p-2 bg-red-500 rounded hover:bg-red-600"
                  >
                    <Trash2 size={14} className="text-white" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
          <div className="bg-[#e9eef2] w-[400px] rounded-lg shadow-lg overflow-hidden">
            <div className="flex justify-between items-center bg-[#19A684] text-white px-4 py-4">
              <h2 className="font-semibold ml-20">Edit Scroll Notification</h2>
              <button onClick={() => setIsOpen(false)}>
                <X size={18} className="text-white" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-400 rounded px-3 py-2 bg-[#FFFFFF] text-sm focus:outline-none focus:ring focus:ring-teal-300"
              />
              <input
                type="text"
                placeholder="Priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border border-gray-400 rounded px-3 py-2 bg-[#FFFFFF] text-sm focus:outline-none focus:ring focus:ring-teal-300"
              />

              <textarea
                type="text"
                placeholder="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)} // <-- update state on change
                rows={5}
                className="w-full border border-gray-400 rounded px-3 py-2 bg-[#FFFFFF] text-sm focus:outline-none focus:ring focus:ring-teal-300"
              />
            </div>

            <div className="flex justify-center gap-4 p-4">
              <button
                onClick={handleUpdate}
                disabled={loading || !scrollId}
                className="bg-green-500 text-white px-4 py-1 rounded hover:bg-green-600"
              >
                {loading ? "Updating..." : "Update"}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="bg-[#FFFFFF] px-4 py-1 rounded border border-gray-300 hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scrollnotification;
