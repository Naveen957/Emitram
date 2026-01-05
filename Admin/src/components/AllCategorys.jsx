import React, { useState, useEffect } from 'react';
import { Pencil, ArrowUpDown, Trash2, X, Upload } from 'lucide-react';
import instance from '../api/axios';
import { toast } from 'react-toastify';

const AllCategorie = () => {


  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    categoryname: "",
    priority: "",
    description: "", // <-- add this
    icon: null,
  });
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryname, setCategoryname] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("");
  const [icon, setIcon] = useState(null);
  const [message, setMessage] = useState("");
  const [editingTool, setEditingTool] = useState(null);
  const [categories, setCategories] = useState([]);


  // Handle file selection
  const handleFileChange = (e) => {
    setFormData({ ...formData, icon: e.target.files[0] });
  };
  const handleSave = async () => {
    try {
      const data = new FormData();

      // ✅ match backend typo (categorynam)
      if (formData.categoryname) data.append("categoryname", formData.categoryname);
      if (formData.description) data.append("description", formData.description);
      if (formData.priority) data.append("priority", formData.priority);


      if (formData.icon instanceof File) {
        data.append("icon", formData.icon);

      }

      let response;

      if (editingTool && editingTool._id) {
        response = await instance.put(`/tools/${editingTool._id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        response = await instance.post("/tools", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      const savedTool = response.data.data || response.data;

      setCategories((prev) => {
        if (editingTool) {
          return prev.map((cat) =>
            cat._id === savedTool._id ? savedTool : cat
          );
        } else {
          return [...prev, savedTool];
        }
      });

      setFormData({ categoryname: "", description: "", priority: "", icon: null });
      setEditingTool(null);
      fetchTools();
      setIsOpen(false);

    } catch (error) {
      console.error("Error saving:", error.response?.data || error.message);
      setMessage("Failed to save.");
    }
  };



  const handleEdit = (tool) => {
    setEditingTool(tool);
    setFormData({
      categoryname: tool.categoryname || "",        // match backend field
      description: tool.description || "",
      priority: tool.priority || "",
      icon: null,                       // keep null until user selects new file
    });
    setIsOpen(true);
  };

  const fetchTools = async () => {
    try {
      const res = await instance.get("/tools");
      if (res.data.success) {
        setTools(res.data.data);
      } else {
        setError("Failed to fetch tools");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => {

    fetchTools();
  }, []);



  // Delete function
  const deleteTool = async (id, setTools) => {
    try {
      const response = await instance.delete(`/tools/${id}`);
      if (response.data.success) {
        // Update state to remove deleted tool from UI
        setTools(prev => prev.filter(tool => tool._id !== id));
      }
    } catch (error) {
      toast.error(err.response?.data?.message || err.message);

    }
  };

  // Handle button click
  const handleDeleteClick = (id, setTools) => {
    if (window.confirm("Are you sure you want to delete this tool?")) {
      deleteTool(id, setTools);
    }
  };

  return (
    <div className="bg-gray-50 p-6 min-h-screen  ">
      <div className="w-4xl ">
        {/* Header */}
        <div className="mb-5 border-b-2 border-b-gray-300">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
            All Categorys
          </h1>
          <p className="text-gray-600 text-sm mb-10">
            View/manage essential tools here.</p>
        </div>
        {/* Inline Add/Edit Form */}
        <div className="pb-10 pt-10">
          {/* Open Modal Button */}
          <button
            onClick={() => setIsOpen(true)}
            className="px-4 py-2 bg-[#19A684] hover:bg-[#0d9e7c] text-white rounded-lg text-sm"
          >
            + Add New Category
          </button>

          {/* Modal */}
          {isOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="bg-white rounded-lg w-full max-w-2xl shadow-lg relative">
                {/* Header */}
                <div className="flex justify-between items-center bg-[#19A684] text-white px-4 py-3 rounded-t-lg">
                  <h2 className="text-lg font-semibold">Add a new category</h2>
                  <button onClick={() => setIsOpen(false)}>
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {/* Category Name */}
                    <input
                      type="text"
                      placeholder="Category Name"
                      value={formData.categoryname}
                      onChange={(e) =>
                        setFormData({ ...formData, categoryname: e.target.value })
                      }
                      className="border rounded px-3 py-2 text-sm col-span-1 sm:col-span-2"
                    />

                    {/* Description */}
                    <textarea
                      placeholder="Description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      className="border rounded px-3 py-2 text-sm col-span-1 sm:col-span-4 sm:row-start-2"
                      rows={2}
                    />

                    {/* Priority */}

                    <input
                      type="number"
                      placeholder="Priority"
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData({ ...formData, priority: e.target.value })
                      }
                      className="col-span-1 border border-gray-400  rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-[#19A684]"
                    />

                    {/* Upload Icon */}
                    <label className="flex items-center gap-2 border rounded px-3 py-2 text-sm col-span-1 sm:col-span-1 cursor-pointer">
                      <Upload className="h-4 w-4 text-gray-500" />
                      <span>{formData.icon ? formData.icon.name : "Upload Icon"}</span>
                      <input type="file" className="hidden" onChange={handleFileChange} />
                    </label>
                  </div>
                </div>
                {/* Footer */}
                <div className="flex justify-center gap-4 pb-6">
                  <button
                    onClick={handleSave}
                    className="px-6 py-2 bg-[#19A684] text-white rounded hover:bg-[#0d9e7c] text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm"
                  >
                    Cancel
                  </button>
                </div>
                {message && <p className="text-center text-sm text-green-600">{message}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse">
            <thead>
              <tr className="bg-[rgb(var(--brand-primary))] text-white">
                <th className="px-4 py-3 w-[100px] text-left text-sm font-semibold uppercase border-r border-white">Sl No</th>
                <th onClick={() => handleSort("categoryname")}
                  className="px-4 py-3 w-[450px] text-left text-sm font-semibold uppercase border-r border-white cursor-pointer">
                  Category Name <ArrowUpDown className="inline h-4 w-4 ml-1" />
                </th>
                <th onClick={() => handleSort("priority")}
                  className="px-2 py-3 w-[150px] h-[20px] text-center text-sm font-semibold uppercase border-r border-white cursor-pointer">
                  Priority <ArrowUpDown className="inline h-4 w-4 ml-1" />
                </th>
                <th className="px-4 py-3 text-center text-sm font-semibold uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-[#F6FAFD] divide-y divide-gray-200">
              {tools.length > 0 ? (
                tools.map((tool, index) => (
                  <tr
                    key={tool._id}
                    className="bg-[#F6FAFD] hover:bg-gray-50 transition"
                  >
                    <td className="px-4 py-2 text-sm font-medium text-gray-700">
                      {index + 1}.
                    </td>
                    <td className="px-4 py-1 text-sm text-gray-700">
                      <div className="w-[250px] h-[30px] ml-8 mb-3 pt-1 pl-2 bg-white border border-gray-300 rounded-md">
                        {tool.categoryname}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-sm text-center text-gray-700">
                      <div className="w-[50px] h-[30px] ml-8 mb-3 pt-1 bg-white border border-gray-300 rounded-md">
                        {tool.priority}
                      </div>
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-center">
                      <button
                        onClick={() => handleEdit(tool)}
                        className="bg-gray-50 border hover:bg-gray-100 text-gray-600 px-2 py-1 rounded"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteClick(tool._id, setTools)}
                        className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-6 text-center text-gray-500 text-sm"
                  >
                    No tools found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AllCategorie;
