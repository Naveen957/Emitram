import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { t } from "i18next";
import { toast } from "react-toastify";

function Posters() {
  const [activeTab, setActiveTab] = useState("");
  const [posters, setPosters] = useState([]);
  const [categories, setCategories] = useState([]);

  // Fetch categories
  useEffect(() => {
    api
      .get("/postercategory")
      .then((res) => {
        setCategories(res.data);
        if (res.data.length > 0) setActiveTab(res.data[0].name);
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, []);

  // Fetch posters
  useEffect(() => {
    const fetchPosters = async () => {
      try {
        const res = await api.get("/posters");
        if (res.data.success && res.data.data.length > 0) {
          const postersData = res.data.data.map((poster) => ({
            ...poster,
            img: poster.img, // use backend img field
            category: poster.category || "Uncategorized",
          }));
          setPosters(postersData);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchPosters();
  }, []);

  const filteredPosters = posters.filter((p) => p.category === activeTab);

  const handleDownload = async (posterId) => {
    try {
      const userId = localStorage.getItem('userId')
      const response = await api.get(
        `/poster/full/${posterId}?userId=${userId}`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `poster-${posterId}.png`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="w-full bg-white rounded-xl overflow-hidden h-[95vh]">
      {/* Header */}
      <div className="px-10 pt-8 pb-6">
        <div className="border-b border-[#c2f0e6]">
          <h2 className="text-3xl font-semibold p-6 text-[#25C1A3] text-center">
            Download Notification Posters
          </h2>
          <div className="flex justify-center">
            <div className="w-52 h-1 bg-[#25C1A3]"></div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-4 flex items-center justify-center gap-3">
        {categories.map((cat) => (
          <button
            key={cat.name}
            onClick={() => setActiveTab(cat.name)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-shadow shadow-sm ${activeTab === cat.name
              ? "bg-[#25C1A3] text-white"
              : "bg-emerald-50 text-[#25C1A3] border border-emerald-100"
              }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Posters Grid */}
      <div className="px-8 py-8 max-h-[70vh] overflow-auto hide-scrollbar">
        {filteredPosters.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {filteredPosters.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-lg shadow-sm flex flex-col overflow-hidden"
              >
                <div className="p-3">
                  <div className="rounded-lg overflow-hidden bg-gray-50">
                    <img
                      src={p.img || ""}
                      alt={p.title}
                      className="w-full h-48 object-cover block"
                    />
                  </div>
                </div>
                <div className="px-4 pb-4 pt-0 flex-1 flex flex-col justify-end">
                  <div className="text-ms text-[#25C1A3] text-center mb-3">
                    {p.title}
                  </div>
                  <button
                    onClick={() => handleDownload(p._id)}
                    className="block text-center bg-[#25C1A3] hover:bg-[#14b696] text-white rounded-md px-4 py-2 font-medium"
                  >
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">Loading posters...</p>
        )}
      </div>
    </div>
  );
}

export default Posters;
