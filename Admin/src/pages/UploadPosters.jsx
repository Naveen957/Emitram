import React, { useState, useEffect } from "react";
import instance from "../api/axios";
import { toast } from "react-toastify";

function UploadPosters() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("");
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await instance.get("/postercategory"); 
        setCategories(res.data);
      } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      }
    };
    fetchCategories();
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.info("Please select an image file");
      return;
    }
    if (!title || !selected) {
      toast.warn("Title and Category are required");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("posterImage", file); // 👈 must match multer field name
      formData.append("title", title);
      formData.append("priority", priority);
      formData.append("category", selected);

      const res = await instance.post("/posters", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      // reset form
      setFile(null);
      setTitle("");
      setPriority("");
      setSelected("");
    } catch (error) {
      toast.error("Upload failed. Please try again.")
    }
  };

  return (
    <div className="max-w-5xl mx-auto bg-white rounded-md p-8">
      <h2 className="text-2xl font-semibold text-gray-800">Upload Posters</h2>
      <p className="text-gray-500 mb-8">Upload your notification posters here</p>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Upload Box */}
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-md p-6 cursor-pointer hover:border-[#19A684] transition">
            <svg
              className="w-12 h-12 text-[#19A684] mb-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4-4m0 0l-4 4m4-4v12"
              />
            </svg>
            <span className="text-gray-600 text-sm">
              {file ? file.name : "Click to upload or drag and drop"}
            </span>
            <span className="text-xs text-gray-400">
              JPG, JPEG, PNG (max 1MB, 1080×830px preferred)
            </span>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
          </label>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add poster title here"
                className="w-full border rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#19A684]"
              />
            </div>

            <div>
              <label className="text-sm text-gray-600">Category</label>
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="w-full border rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#19A684]"
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-600">
                Priority (Optional)
              </label>
              <input
                type="number"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                placeholder="Enter Priority"
                className="w-full border rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#19A684]"
              />
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            type="button"
            onClick={() => {
              setFile(null);
              setTitle("");
              setPriority("");
              setSelected("");
            }}
            className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-[#19A684] text-white px-6 py-2 rounded-md hover:bg-[#0d795f] transition"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
}

export default UploadPosters;
