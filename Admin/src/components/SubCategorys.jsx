import React, { useEffect, useState } from "react";
import { Plus, X, Upload, Pencil, Trash2, ArrowUpDown } from "lucide-react";
import instance from '../api/axios';
import { toast } from "react-toastify";
import axios from "axios";


const SubCategorys = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false); // NEW
    const [editingId, setEditingId] = useState(null);
    const [subtools, setSubtools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tools, setTools] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("")

    const [formData, setFormData] = useState({
        name: "",
        priority: "",

    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({ ...formData, [name]: value });
    };
    // ✅ Move fetchSubtools OUTSIDE useEffect
    const fetchSubtools = async () => {
        try {
            const response = await instance.get("/subtools", { params: { toolId: selectedCategory } });
            setSubtools(response.data.data);
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedCategory) {
            fetchSubtools();
        }
    }, [selectedCategory]);

    // ✅ handleSubmit
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (!selectedCategory) {
                toast.warn("Please select tool");
                return;
            }

            if (isEdit && editingId) {
                const response = await instance.put(`/subtools/${editingId}`, {
                    name: formData.name,
                    priority: formData.priority,
                    tool: selectedCategory,
                });

                if (response.data.success) {
                    toast.success("Subtool updated successfully!");
                    setIsOpen(false);
                    setIsEdit(false);
                    setEditingId(null);
                    setFormData({ name: "", priority: "" }); // reset
                    await fetchSubtools(); // refresh table
                    return;
                }
            } else {
                const data = new FormData();
                data.append("name", formData.name);
                data.append("priority", formData.priority);
                data.append("tool", selectedCategory);

                const response = await instance.post("/subtools", data);

                if (response.data.success) {
                    toast.success("Subtool added successfully!");
                    setIsOpen(false);
                    setFormData({ name: "", priority: "" }); // reset
                    await fetchSubtools(); // refresh
                    return; // ✅ stop here
                }
            }

            toast.error("Failed to save subtool"); // only show if success was false
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
        window.location.reload();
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



    // Delete subtool
    const handleDelete = async (id) => {
        toast.error(
            ({ closeToast }) => (
                <div>
                    <p>you want to delete this subtool?</p>
                    <div className="flex gap-2 mt-2">
                        <button
                            className="bg-red-500 text-white px-3 py-1 rounded"
                            onClick={async () => {
                                try {
                                    const res = await instance.delete(`/subtools/${id}`);
                                    if (res.data.success) {
                                        toast.success("Subtool deleted successfully!");
                                        setSubtools((prev) => prev.filter((s) => s._id !== id));
                                    }
                                } catch (err) {
                                    toast.error("Failed to delete subtool");
                                }
                                closeToast(); // close the confirm toast
                            }}
                        >
                            Yes
                        </button>
                        <button
                            className="bg-gray-300 px-3 py-1 rounded"
                            onClick={closeToast}
                        >
                            No
                        </button>
                    </div>
                </div>
            ),
            { autoClose: false } // prevent auto close until user chooses
        );
    };


    return (

        <div className="p-8">
            {/* Header */}
            <div className="mb-5 border-b-2 border-b-gray-300">
                <h1 className="text-3xl font-semibold text-gray-900 mb-2">
                    All Sub-categories
                </h1>
                <p className="text-gray-600 text-sm mb-10">
                    View/manage essential tools here.
                </p>
            </div>
            {/* Category Select + Button */}
            <div className="flex items-center gap-6 mt-15">
                <select
                    className="border w-lg border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                >
                    {tools.map((tool) => (
                        <option key={tool._id} value={tool._id}>
                            {tool.categoryname}
                        </option>
                    ))}
                </select>
                <button
                    type="button"
                    onClick={() => {
                        setIsEdit(false);
                        setIsOpen(true);
                    }}
                    className="bg-[#19A684] text-white px-4 py-2 rounded-md"
                >
                    Add Sub Category
                </button>

                {/* Modal */}
                {isOpen && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
                        <form
                            onSubmit={handleSubmit} // Axios POST
                            className="bg-white rounded-md shadow-lg w-[700px]"
                        >
                            {/* Header */}
                            <div className="flex justify-between items-center bg-[#19A684] text-white px-4 py-3 rounded-t-md">
                                <h3 className="text-lg font-semibold">
                                    {isEdit ? "Edit sub category" : "Add a new sub category"}
                                </h3>
                                <button type="button" onClick={() => setIsOpen(false)}>
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-6 space-y-6">
                                <div className="grid grid-cols-3 gap-4">
                                    {/* Sub-category Name */}
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Sub-category Name"
                                        className="col-span-1 border border-gray-400 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-[#19A684]"
                                    />

                                    {/* Category Name */}
                                    <select
                                        className="col-span-1 border border-gray-400 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-[#19A684]"
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                    >
                                        <option value="">Select a category</option>
                                        {tools.map((tool) => (
                                            <option key={tool._id} value={tool._id}>
                                                {tool.categoryname}   {/* use whatever field you stored in DB */}
                                            </option>
                                        ))}
                                    </select>

                                    {/* Priority */}
                                    <input
                                        type="number"
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleChange}
                                        placeholder="Priority"
                                        className="col-span-1 border border-gray-400 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-[#19A684]"
                                    />
                                </div>
                            </div>
                            {/* Footer */}
                            <div className="flex justify-center gap-4 border-t border-gray-400 px-6 py-4">
                                <button
                                    type="submit"
                                    onClick={() => handleSubmit}
                                    className="bg-[#19A684] text-white px-6 py-2 rounded-md hover:bg-green-700"
                                >
                                    Save
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="bg-gray-100 px-6 py-2 rounded-md hover:bg-gray-200"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
            {/* Table */}
            <div className="mt-13 overflow-x-auto">
                <table className="w-5xl border-2 rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr className="bg-[#19A684] text-white text-left text-sm">
                            <th className="px-4 py-3 w-20 border-r">Sl No</th>
                            <th className="px-4 py-3 border-r">Sub-category Name
                                {/* <div className="pl-8">
                        <ArrowUpDown className="h-5 w-5" />
                      </div> */}
                            </th>
                            <th className="px-4 py-3 border-r">Parent Category</th>
                            <th className="px-4 py-3 border-r">Priority</th>
                            <th className="px-4 py-3">Action</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {subtools.map((subtool, index) => (
                            <tr
                                key={subtool._id}
                                className="border-b border-gray-300 bg-[#F6FAFD] hover:bg-gray-50 transition"
                            >
                                <td className="px-4 py-2">{index + 1}</td>
                                <td className="px-4 py-2 text-gray-700">
                                    <input
                                        type="text"
                                        value={subtool?.name}
                                        readOnly
                                        className="bg-white border border-gray-300 rounded-md px-2 py-1 text-sm w-full"
                                    />
                                </td>
                                <td className="px-4 py-2 text-gray-600">
                                    <input
                                        type="text"
                                        value={subtool.tool?.categoryname}
                                        readOnly
                                        className="bg-white border border-gray-300 rounded-md px-2 py-1 text-sm"
                                    />
                                </td>
                                <td className="px-4 py-2">
                                    <input
                                        type="text"
                                        value={subtool?.priority}
                                        readOnly
                                        className="bg-white border border-gray-300 rounded-md px-2 py-1 text-sm w-16 text-center"
                                    />
                                </td>
                                <td className="px-4 py-2 flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsEdit(true);
                                            setIsOpen(true);
                                            setEditingId(subtool._id);
                                            setFormData({
                                                name: subtool.name,
                                                priority: subtool.priority
                                            });
                                            setSelectedCategory(subtool.tool?._id || "");
                                        }}
                                        className="p-2 rounded-md bg-gray-100 border border-gray-400 hover:bg-gray-200"
                                    >
                                        <Pencil className="w-4 h-4 text-gray-700" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(subtool._id)}
                                        className="p-2 rounded-md bg-red-500 hover:bg-red-600"
                                    >
                                        <Trash2 className="w-4 h-4 text-white" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default SubCategorys