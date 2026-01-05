import React, { useState, useEffect } from "react";
import api from "../api/axios"
import { Pencil, Trash, Upload } from "lucide-react";
import {toast} from "react-toastify"

function ViewPosters() {
  const [categories, setCategories] = useState([]);     // ✅ categories from backend
  const [activeTab, setActiveTab] = useState("");       // active category
  const [posters, setPosters] = useState([]);

  // modals
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingPoster, setEditingPoster] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [posterToDelete, setPosterToDelete] = useState(null);

  // ✅ Fetch categories
  useEffect(() => {
    api
      .get("/postercategory")
      .then((res) => {
        setCategories(res.data);
        // set default activeTab as first category
        if (res.data.length > 0) {
          setActiveTab(res.data[0].name);
        }
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, []);

  // ✅ Fetch posters
  useEffect(() => {
    api
      .get("/posters")
      .then((res) => {
        if (res.data.success) setPosters(res.data.data);
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, []);

  // ✅ Filter by selected category
  const filteredPosters = posters.filter(
    (poster) => poster.category === activeTab
  );

  // ... keep your handleUpdatePoster + handleDeletePoster logic unchanged ...
  const handleUpdatePoster = async () => {
    try {
      const formData = new FormData();
      formData.append("title", newTitle);
      if (newImage) {
        formData.append("image", newImage); // IMPORTANT: "image" matches upload.single("image")
      }

      const res = await api.put(
        `/posters/${editingPoster._id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res.data.success) {
        // ✅ Update posters state locally so UI feels instant
        setPosters((prev) =>
          prev.map((poster) =>
            poster._id === editingPoster._id
              ? {
                ...poster,
                title: newTitle,
                img: newImage ? URL.createObjectURL(newImage) : poster.img,
              }
              : poster
          )
        );

        setIsEditOpen(false); // close popup
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleDeletePoster = async () => {
    try {
      if (!posterToDelete) return;

      const res = await api.delete(
        `/posters/${posterToDelete._id}`
      );

      if (res.data.success) {
        // ✅ Remove poster from state
        setPosters((prev) => prev.filter((p) => p._id !== posterToDelete._id));
        setIsDeleteOpen(false);
        setPosterToDelete(null);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };
  return (
    <div className="p-6">
      {/* Header */}
      <h2 className="text-2xl font-bold text-gray-800">View All Posters</h2>
      <p className="text-gray-500 mb-6">
        View your <span className="font-semibold">{activeTab}</span> here
      </p>

      {/* ✅ Dynamic Tabs */}
      <div className="flex space-x-3 mb-6 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => setActiveTab(cat.name)}
            className={`px-5 py-2 rounded-lg font-medium transition-colors ${activeTab === cat.name
                ? "bg-teal-500 text-white"
                : "bg-teal-100 text-teal-600"
              }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Posters Grid (same as before) */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {filteredPosters.length > 0 ? (
          filteredPosters.map((poster) => (
            <div key={poster._id} className="bg-white shadow rounded-lg overflow-hidden flex flex-col">
              {/* Poster Image */}
              <img src={poster.img} alt={poster.title || "Poster"} className="w-full object-cover" />
              {/* Poster Title */}
              <h1 className="text-[#00BBA7] text-center py-2 bg-green-50">
                {poster.title}
              </h1>
              {/* Actions ... keep same Edit & Delete Modal code ... */}
              <div className="flex p-2">
                <button
                  className="flex-1 flex items-center justify-center gap-1 bg-[#00BBA7] text-white py-1 rounded text-sm"
                  onClick={() => {
                    setEditingPoster(poster);
                    setNewTitle(poster.title);
                    setIsEditOpen(true);
                  }}
                >
                  <Pencil size={14} /> Edit
                </button>
                {isEditOpen && (
                  <div className="fixed inset-0 bg-black/40 bg-opacity-50 flex justify-center items-center">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-116">
                      <h2 className="text-xl font-bold text-center text-teal-600 mb-4 border-b border-green-200">
                        Edit Poster
                      </h2>

                      <label className="block mb-2 font-medium">
                        Upload Poster
                      </label>
                      <div className="relative w-full">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setNewImage(e.target.files[0])}
                          className="w-full border rounded p-2 pr-10 mb-3 border-[#009689] cursor-pointer"
                        />
                        <Upload
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#009689] pointer-events-none"
                          size={20}
                        />
                      </div>

                      <label className="block mb-2 font-medium">
                        Change Title
                      </label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        className="w-full border rounded p-2 mb-4 border-[#009689]"
                      />

                      <div className="flex gap-6 justify-center">
                        <button
                          onClick={() => setIsEditOpen(false)}
                          className="bg-pink-600 text-white px-4 py-2 rounded"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleUpdatePoster}
                          className="bg-[#009689] text-white px-4 py-2 rounded"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  className="flex-1 flex items-center justify-center gap-1 bg-red-500 hover:bg-red-600 text-white py-1 rounded text-sm"
                  onClick={() => {
                    setPosterToDelete(poster);
                    setIsDeleteOpen(true);
                  }}
                >
                  <Trash size={14} /> Delete
                </button>
                {isDeleteOpen && (
                  <div className="fixed inset-0 bg-black/40 bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-[440px] relative">
                      {/* Close button top-right */}
                      <button
                        className="absolute top-3 right-3 text-gray-600 hover:text-gray-800"
                        onClick={() => setIsDeleteOpen(false)}
                      >
                        ✖
                      </button>

                      <h2 className="text-xl font-bold text-center text-[#009689] mb-4 border-b border-[#009689]">
                        Delete Poster
                      </h2>
                      <p className="text-center text-gray-600 mb-6">
                        Are you sure you want to delete the poster?
                      </p>

                      {/* Action buttons */}
                      <div className="flex justify-center gap-8">
                        <button
                          onClick={() => setIsDeleteOpen(false)}
                          className="bg-pink-600 px-6 py-2 rounded text-white hover:bg-pink-700"
                        >
                          No
                        </button>
                        <button
                          onClick={handleDeletePoster}
                          className="border-[#009689] border   px-6 py-2 rounded text-[#009689]"
                        >
                          Yes
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 col-span-full text-center">
            No posters found in {activeTab} category
          </p>
        )}
      </div>
    </div>
  );
}

export default ViewPosters;