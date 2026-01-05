import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Pencil, Search, Plus, ChevronDown, Upload, ArrowUpDown, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from "../api/axios";

const ManageCategorie = () => {
  const [categories, setCategories] = useState([]);
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    package: "",
    priority: "",
    image: null,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const [categoryRows, setCategoryRows] = useState([{ name: "", package: "" }]);

  const handleAddCategory = () => {
    setCategoryRows([...categoryRows, { name: "", package: "" }]);
  };

  const handleChange = (index, field, value) => {
    const updated = [...categoryRows];
    updated[index][field] = value;
    setCategoryRows(updated);
  };

  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: "",
    package: "",
    priority: "",
    image: null,
  });
  const navigate = useNavigate();

  const handleSaveCategory = async () => {
    try {
      for (const row of categoryRows) {
        if (!row.name) continue;

        const formData = new FormData();
        formData.append("name", row.name);
        formData.append("package", String(row.package));
        formData.append("priority", String(row.priority));
        if (row.image) {
          formData.append("image", row.image);
        }

        await api.post("/category/categoryadd", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      const { data: updated } = await api.get("/category/categories");
      setCategories(updated);

      setCategoryRows([{ name: "", package: "", priority: "", image: null }]);
      handleCloseModal();

      // ✅ Force page refresh after save
      window.location.reload();

    } catch (error) {
      toast.error(error.response?.data?.message || error.message);

    }
  };


  const handleRefresh = () => {
    window.location.reload();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleFileUpload = (e) => {
    setNewCategory(prev => ({ ...prev, image: e.target.files[0] }));
  };

  const filteredCategories = useMemo(() => {
    if (!Array.isArray(categories)) return [];
    return categories.filter(category =>
      category.name && category.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [categories, searchTerm]);

  const sortedCategories = useMemo(() => {
    if (!sortConfig.key) return filteredCategories;
    return [...filteredCategories].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [filteredCategories, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get("/category/categories");
        setCategories(data.categories || data || []);
      } catch (error) {
        toast.error(error.response?.data?.message || error.message);
      }
    };
    fetchCategories();
  }, []);

  const handleDeleteCategory = async (id) => {
    if (!id) {
      console.error("Category ID is missing");
      return;
    }
    try {
      const { data } = await api.delete(`/category/categorydelete/${id}`);
      setCategories(prev => prev.filter(cat => cat._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };
  const handleOpenEditForm = (category) => {

    // Fallback for _id or id
    setEditCategoryId(category._id || category.id);

    // Put the category into categoryRows (so inputs will show values)
    setCategoryRows([
      {
        name: category.name || "",
        package: category.package || category.packageName || "",
        priority: category.priority || category.order || "",
        image: null, // reset so new file can be uploaded
      },
    ]);

    setIsEditFormOpen(true);
  };



  const handleUpdateCategory = async () => {
    // 1️⃣ Check if categoryRows exists and has a row
    if (!categoryRows || !categoryRows[0]) {
      console.error("No category data to update");
      return;
    }

    const row = categoryRows[0];

    // 2️⃣ Validate required fields
    if (!row.name) {
      console.error("Category name is required");
      return;
    }

    try {
      // 3️⃣ Prepare FormData for API (supports file upload)
      const formDataObj = new FormData();
      formDataObj.append("name", row.name);
      formDataObj.append("package", String(row.package || ""));
      formDataObj.append("priority", String(row.priority || ""));
      if (row.image) formDataObj.append("image", row.image);

      // 4️⃣ Send PUT request to update category
      const { data } = await api.put(`/category/categoryupdate/${editCategoryId}`, formDataObj, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // 5️⃣ Handle response
      if (data.success) {
        // Refresh category list
        const { data: updated } = await api.get("/category/categories");
        setCategories(updated);

        // Reset modal state
        setCategoryRows([{ name: "", package: "", priority: "", image: null }]);
        setEditCategoryId(null);
        setIsEditFormOpen(false);

        window.location.reload();

      } else {
        toast.error("update error");
      }
    } catch (error) {
      toast.error(err.response?.data?.message || err.message);
    }
  };


  // ✅ FIX: add missing handlers
  const handlePackageChange = (id, value) => {
    setCategories(prev =>
      prev.map(cat =>
        cat._id === id || cat.id === id ? { ...cat, package: value } : cat
      )
    );
  };

  const handlePriorityChange = (id, value) => {
    setCategories(prev =>
      prev.map(cat =>
        cat._id === id || cat.id === id ? { ...cat, priority: value } : cat
      )
    );
  };
  return (
    <div className=" bg-gray-50 p-4 h-auto md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mt-10 mb-2">
            Manage Categories
          </h1>
          <p className="text-gray-600 text-sm">
            Manage/Update your categories here.
          </p>
        </div>
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search Category"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 transition-colors"
            />
          </div>
          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className='mt-10 '>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[rgb(var(--brand-primary))] hover:bg-[rgb(var(--brand-primary-hover))] text-white rounded-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add a new category
          </button>
          {/* Modal */}
          {(isModalOpen || isEditFormOpen) && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                {/* Modal Header */}
                <div className="bg-[rgb(var(--brand-primary))] text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
                  <h2 className="text-lg font-medium">
                    {isEditFormOpen ? "Edit Category" : "Add a new category"}
                  </h2>
                  <button
                    onClick={() => {
                      setIsEditFormOpen(false);
                      setIsModalOpen(false);
                    }}
                    className="text-white hover:text-gray-200 transition-colors"
                  >
                    <span className="text-xl font-light">×</span>
                  </button>
                </div>
                {/* Modal Body */}
                <div className="p-6 space-y-4">
                  {categoryRows.map((row, index) => (
                    <div key={index} className="space-y-4 border-b border-gray-200 pb-4 last:border-none last:pb-0">
                      {/* First Row */}
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Category Name"
                          value={row.name}
                          onChange={(e) => handleChange(index, "name", e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border-0 rounded text-sm text-gray-600"
                        />
                        <div className="relative">
                          <select
                            value={row.package}
                            onChange={(e) => handleChange(index, "package", e.target.value)}
                            className="w-full px-3 py-2.5 bg-gray-50 border-0 rounded text-sm text-gray-600 appearance-none"
                          >
                            <option value="">Select Package</option>
                            <option value="1">Package 1</option>
                            <option value="2">Package 2</option>
                            <option value="3">Package 3</option>
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        </div>
                      </div>
                      {/* Second Row */}
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="number"
                          placeholder="Priority"
                          value={row.priority ?? ""}  // fallback to empty string
                          onChange={(e) => handleChange(index, "priority", e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border-0 rounded text-sm text-gray-600"
                        />
                        <div className="relative">
                          <input
                            type="file"
                            id={`icon-upload-${index}`}
                            accept="image/*"
                            onChange={(e) => handleChange(index, "image", e.target.files[0])}
                            className="hidden"
                          />
                          <label
                            htmlFor={`icon-upload-${index}`}
                            className="w-full px-3 py-2.5 bg-gray-50 border-0 rounded text-sm text-gray-400 cursor-pointer hover:bg-gray-100 flex items-center gap-2"
                          >
                            <Upload className="h-4 w-4 text-[rgb(var(--brand-primary))]" />
                            Upload Icon
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                  {/* ➕ Button */}
                  <div className="flex justify-end">
                    <button
                      onClick={handleAddCategory}
                      className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded hover:bg-gray-200 text-sm"
                    >
                      <Plus className="h-4 w-4 text-green-600" />
                    </button>
                  </div>
                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => {
                        setIsEditFormOpen(false);
                        setIsModalOpen(false);
                      }}
                      className="px-4 py-2 bg-gray-400 text-white rounded"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={isEditFormOpen ? handleUpdateCategory : handleSaveCategory}
                      className="px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded"
                    >
                      {isEditFormOpen ? "Update" : "Save"}
                    </button>

                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="w-full max-w-7xl mx-auto mt-10 bg-gray-200 h-0.5"></div>
      </div>
      <div className="flex justify-center sm:justify-start sm:ml-10 mt-10">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto w-full max-w-[902px]">
          <div className="w-full max-w-[900px] mx-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead>
                <tr className="bg-[rgb(var(--brand-primary))] text-white">
                  <th className="px-4 py-3 text-left text-sm font-semibold uppercase border-r border-white">Sl No</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold uppercase border-r border-white">
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-1 hover:text-emerald-100 transition-colors"
                    >
                      Category Name
                      <div className="pl-8">
                        <ArrowUpDown className="h-5 w-5" />
                      </div>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold uppercase border-r border-white">Package</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold uppercase border-r border-white">Priority</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="bg-[#F6FAFD] divide-y divide-gray-200">
                {Array.isArray(sortedCategories) && sortedCategories.length > 0 ? (
                  sortedCategories.map((category, index) => (
                    <tr key={category.id || category._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-3 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{index + 1}</div>
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-start">
                        <div className="text-sm h-8 pt-1 pl-2 border border-gray-300 rounded-md font-medium bg-white text-gray-500">
                          {category.name}
                        </div>
                      </td>
                      <td className="px-6 py-3 text-center">
                        <input
                          type="text"
                          value={category.package || ''}
                          onChange={(e) => handlePackageChange(category.id || category._id, e.target.value)}
                          className="w-19 text-center border rounded-md text-sm border-gray-300 bg-white text-gray-500 py-1"
                        />
                      </td>
                      <td className="px-6 py-3 text-center">
                        <input
                          type="text"
                          value={category.priority || ''}
                          onChange={(e) => handlePriorityChange(category.id || category._id, e.target.value)}
                          className="w-16 text-center border rounded-md text-sm bg-white border-gray-300 text-gray-500 py-1"
                        />
                      </td>
                      <td className="px-6 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEditForm(category)}
                            className="inline-flex items-center justify-center p-2 bg-white border border-gray-300 hover:bg-gray-200 text-black rounded-md"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(category._id)}
                            className="inline-flex items-center justify-center p-2 bg-red-500 hover:bg-red-600 text-white rounded-md"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No categories found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageCategorie;
