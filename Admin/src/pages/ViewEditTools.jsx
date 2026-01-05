import React, { useState, useEffect, useRef } from "react";
import instance from "../api/axios";
import { Edit, Trash2, ImageIcon, Upload } from "lucide-react";
import { toast } from "react-toastify";

function ViewEditTools() {
  const [tools, setTools] = useState([]);
  const [selectedTool, setSelectedTool] = useState("");
  const [subtools, setSubtools] = useState([]);
  const [filteredSubtools, setFilteredSubtools] = useState([]);
  const [toollinks, setToolLinks] = useState([]);
  const [selectedSubtool, setSelectedSubtool] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Modal form states
  const [toolName, setToolName] = useState("");
  const [toolLink, setToolLink] = useState("");
  const [priority, setPriority] = useState("");
  const [file, setFile] = useState(null);

  const fileInputRef = useRef(null);

  // Fetch tools
  useEffect(() => {
    instance
      .get("/tools")
      .then((res) => {
        if (res.data.success) {
          setTools(res.data.data);
          if (res.data.data.length > 0) setSelectedTool(res.data.data[0]._id);
        }
      })
  }, []);

  // Fetch subtools
  useEffect(() => {
    instance
      .get("/subtools")
      .then((res) => {
        if (res.data.success) setSubtools(res.data.data);
      })
      .catch((err) =>toast.error(err.response?.data?.message || err.message));
  }, []);

  // Fetch tool links
  useEffect(() => {
    instance
      .get("/toollinks")
      .then((res) => {
        if (res.data.success) setToolLinks(res.data.data);
      })
      .catch((err) => {toast.error(err.response?.data?.message || err.message); });
  }, []);

  // Filter subtools based on selected tool
  useEffect(() => {
    if (selectedTool) {
      const filtered = subtools.filter(
        (st) => st.tool === selectedTool || st.tool._id === selectedTool
      );
      setFilteredSubtools(filtered);
      setSelectedSubtool(""); // reset subtool when tool changes
    } else {
      setFilteredSubtools([]);
    }
  }, [selectedTool, subtools]);

  // Filter links based on selected subtool
  const filteredLinks = selectedSubtool
    ? toollinks.filter((link) => {
      if (!link.subtool) return false;
      const subtoolId =
        typeof link.subtool === "string" ? link.subtool : link.subtool._id;
      return String(subtoolId) === String(selectedSubtool);
    })
    : [];

  // File upload handlers
  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  // Save new tool link
  const handleSave = async () => {
    if (!toolName || !toolLink || !selectedSubtool) {
      toast.warn("Please fill all required fields");
      return;
    }

    const formData = new FormData();
    formData.append("name", toolName);
    formData.append("link", toolLink);
    formData.append("priority", priority);
    formData.append("subtool", selectedSubtool);
    if (file) formData.append("image", file);

    try {
      let res;
      if (isEditMode && editingId) {
        res = await instance.put(`/toollinks/${editingId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        res = await instance.post("/toollinks", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      if (res.data.success) {
        toast.success(
          isEditMode
            ? "Tool link updated successfully!"
            : "Tool link saved successfully!"
        );

        setShowModal(false);
        setToolName("");
        setToolLink("");
        setPriority("");
        setFile(null);
        setSelectedTool("");
        setSelectedSubtool("");
        setIsEditMode(false);
        setEditingId(null);

        // refresh links list (replace or add)
        if (isEditMode) {
          setToolLinks((prev) =>
            prev.map((link) =>
              link._id === res.data.data._id ? res.data.data : link
            )
          );
        } else {
          setToolLinks((prev) => [...prev, res.data.data]);
        }
      }
    } catch (err) {
      toast.error("sever error");
    }
  };

  const handleDelete = (id) => {
    toast.error(({ closeToast }) => (
      <div>
        <span>Delete this tool link?</span>
        <div className="flex gap-2 mt-2">
          <button
            className="bg-red-500 text-white px-2 py-1 rounded text-sm"
            onClick={async () => {
              try {
                const res = await instance.delete(`/toollinks/${id}`);
                if (res.data.success) {
                  setToolLink((prev) => prev.filter((link) => link._id !== id));
                  toast.success("Tool link deleted successfully");
                }
              } catch{
                toast.error("Failed to delete tool link");
              }
              closeToast();
            }}
          >
            Yes
          </button>
          <button
            className="bg-gray-300 px-2 py-1 rounded text-sm"
            onClick={closeToast}
          >
            No
          </button>
        </div>
      </div>
    ), { autoClose: false });
  };

  const handleEdit = (tool) => {
    setToolName(tool.name);
    setToolLink(tool.link);
    setPriority(tool.priority || "");
    setSelectedSubtool(
      typeof tool.subtool === "string" ? tool.subtool : tool.subtool?._id
    );
    setSelectedTool(
      typeof tool.subtool?.tool === "string"
        ? tool.subtool.tool
        : tool.subtool?.tool?._id
    );
    setFile(null); // optional: if they want to re-upload

    setEditingId(tool._id);
    setIsEditMode(true);
    setShowModal(true);
  };

  return (
    <div className="w-full p-4">
      {/* Header */}
      <div className="border-b border-gray-300">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold">All Tools</h1>
        <p className="text-gray-500 mb-4 sm:mb-6 mt-1 text-xs sm:text-sm md:text-base">
          View/manage essential tools here.
        </p>
      </div>

      {/* Add new button */}
      <div className="sm:mb-6 pt-6">
        <button
          onClick={() => setShowModal(true)}
          className="bg-[rgb(var(--brand-primary))] hover:scale-102 transition-transform duration-300 text-white px-2 sm:px-5 py-1 sm:py-2 rounded-lg text-xs sm:text-sm w-full sm:w-auto"
        >
          + &nbsp; Add New Tools
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40">
          <div className="bg-white rounded-lg shadow-lg w-[550px]">
            {/* Modal Header */}
            <div className="bg-teal-600 text-white px-4 py-3 flex justify-between items-center rounded-t-lg">
              <h2 className="text-lg font-semibold">
                {isEditMode ? "Edit tool" : "Add a new tool"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-white text-xl"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <input
                type="text"
                placeholder="Tool Name"
                value={toolName}
                onChange={(e) => setToolName(e.target.value)}
                className="border rounded px-3 py-2 w-full"
              />

              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={handleButtonClick}
                  className="border rounded px-3 py-2 text-gray-600 flex items-center justify-between w-full"
                >
                  {file ? file.name : "Upload Icon"}
                  <Upload color="#009689" className="ml-2" />
                </button>
              </div>

              <input
                type="text"
                placeholder="Tool Link"
                value={toolLink}
                onChange={(e) => setToolLink(e.target.value)}
                className="border rounded px-3 py-2 w-full"
              />

              <input
                type="number"
                placeholder="Priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="border rounded px-3 py-2 w-full"
              />

              {/* Tool Dropdown */}
              <select
                className="border rounded px-3 py-2 w-full"
                value={selectedTool}
                onChange={(e) => setSelectedTool(e.target.value)}
              >
                <option value="">Select Category</option>
                {tools.map((tool) => (
                  <option key={tool._id} value={tool._id}>
                    {tool.categoryname}
                  </option>
                ))}
              </select>

              {/* Subtool Dropdown */}
              <select
                className="border rounded px-3 py-2 w-full"
                value={selectedSubtool}
                onChange={(e) => setSelectedSubtool(e.target.value)}
              >
                <option value="">Select Sub Category</option>
                {filteredSubtools.map((sub) => (
                  <option key={sub._id} value={sub._id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-center gap-4 pb-6">
              <button
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded"
                onClick={handleSave}
              >
                Save
              </button>
              <button
                className="border border-gray-300 px-6 py-2 rounded"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tool category dropdown */}
      <div className="w-64 mt-6">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Category
        </label>
        <select
          className="w-full rounded-md border border-teal-300 bg-gray-50 px-3 py-2 text-sm text-black shadow-sm focus:border-teal-500 focus:ring focus:ring-teal-200 focus:ring-opacity-50"
          value={selectedTool}
          onChange={(e) => setSelectedTool(e.target.value)}
        >
          {tools.map((tool) => (
            <option key={tool._id} value={tool._id}>
              {tool.categoryname}
            </option>
          ))}
        </select>
      </div>

      {/* Subtools */}
      <div className="flex flex-wrap gap-3 pt-6">
        {filteredSubtools.length > 0 ? (
          filteredSubtools.map((sub) => (
            <button
              key={sub._id}
              onClick={() => setSelectedSubtool(sub._id)}
              className={`px-3 py-1.5 text-sm rounded-md border ${selectedSubtool === sub._id
                  ? "bg-teal-500 text-white"
                  : "border-teal-400 text-teal-500 hover:bg-teal-50"
                }`}
            >
              {sub.name}
            </button>
          ))
        ) : (
          <p className="text-gray-400 text-sm">No subtools available</p>
        )}
      </div>

      {/* Tool Links */}
      <div className="p-6">
        {selectedSubtool ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredLinks.length > 0 ? (
              filteredLinks.map((item) => (
                <div
                  key={item._id}
                  className="bg-teal-500 text-white rounded-xl shadow-lg flex flex-col"
                >
                  <div className="p-4 flex justify-center items-center">
                    {item.image ? (
                      <img
                        src={`data:${item.image?.contentType};base64,${item.image?.data}`}
                        alt={item.name}
                        className="w-24 h-24 object-contain"
                      />
                    ) : (
                      <ImageIcon className="w-24 h-24 text-white opacity-70" />
                    )}
                  </div>
                  <div className="bg-white text-teal-600 text-center px-2 py-1 text-xs font-medium">
                    {item.name || "Uploaded Image"}
                  </div>
                  <div className="grid grid-cols-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="bg-teal-600 text-white py-2 flex justify-center items-center gap-1 hover:bg-teal-700 rounded-bl-xl"
                    >
                      <Edit size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="bg-pink-600 text-white py-2 flex justify-center items-center gap-1 hover:bg-pink-700 rounded-br-xl"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm">
                No links available for this subtool
              </p>
            )}
          </div>
        ) : (
          <p className="text-gray-400 text-sm">Select a subtool to see links</p>
        )}
      </div>
    </div>
  );
}

export default ViewEditTools;
