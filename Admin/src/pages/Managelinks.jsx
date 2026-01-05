import React, { useState, useEffect } from 'react';
import { ArrowUpDown, RotateCw, Trash2, Pencil, Search } from 'lucide-react';
import instance from '../api/axios';
import { toast } from 'react-toastify';
import {
    Listbox,
    ListboxButton,
    ListboxOptions,
    ListboxOption,
    Transition,
} from "@headlessui/react";
import { CheckIcon, ChevronUpDownIcon, ArrowUpTrayIcon } from "@heroicons/react/20/solid";
import { Fragment } from "react";



function Managelinks() {
    const [links, setLinks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingLinkId, setEditingLinkId] = useState(null);
    const [formList, setFormList] = useState([{
        name: "",
        link: "",
        package: "",
        priority: "",
        category: "",
    }]);
    const [searchText, setSearchText] = useState("");
    const [sortOrder, setSortOrder] = useState("asc");
    const [spin, setSpin] = useState(false);



    // Fetch categories
    useEffect(() => {
        instance
            .get("/category/categories")
            .then((res) => {
                setCategories(res.data.categories || []);
            })
            .catch((err) => {
                toast.error(err.response?.data?.message || err.message);
            });
    }, []);

    // Fetch links
    const fetchLinks = async () => {
        try {
            const res = await instance.get("/servicelinkget");
            setLinks(res.data.data.services || []);
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };

    useEffect(() => {
        fetchLinks();
    }, []);

    // Handle input change
    const handleChange = (index, e) => {
        const { name, value } = e.target;
        const updatedForms = [...formList];
        updatedForms[index][name] = value;
        setFormList(updatedForms);
    };

    // Add another group of inputs
    const handleAddForm = () => {
        setFormList([
            ...formList,
            { name: "", link: "", package: "", priority: "", category: "" },
        ]);
    };

    const removeField = (index) => {
        setFormList(formList.filter((_, i) => i !== index));
    };

    // Handle add / update
    // Handle add / update
    const handleSubmit = async () => {
        try {
            const updatedLinks = [];

            for (const data of formList) {
                const formData = new FormData();
                formData.append("name", data.name);
                formData.append("link", data.link);
                formData.append("package", data.package);
                formData.append("priority", Number(data.priority));
                formData.append("category", data.category);
                if (data.icon) formData.append("icon", data.icon);

                if (editingLinkId) {
                    // 🔹 Update existing
                    const res = await instance.put(`/servicelinkupdate/${editingLinkId}`, formData, {
                        headers: { "Content-Type": "multipart/form-data" },
                    });

                    updatedLinks.push(res.data.updatedLink);
                } else {
                    // 🔹 Add new
                    const res = await instance.post("/servicelinkadd", formData, {
                        headers: { "Content-Type": "multipart/form-data" },
                    });

                    updatedLinks.push(res.data.newLink);
                }
            }

            // ✅ Update state instantly
            setLinks((prev) => {
                if (editingLinkId) {
                    return prev.map((link) =>
                        link._id === editingLinkId ? { ...link, ...updatedLinks[0] } : link
                    );
                } else {
                    return [...prev, ...updatedLinks];
                }
            });

            toast.success(editingLinkId ? "Link updated successfully!" : "Links added successfully!");
            setShowModal(false);
            setEditingLinkId(null);
            setFormList([{ name: "", link: "", package: "", priority: "", category: "" }]);

        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };




    const handleEdit = (row) => {
        setFormList([
            {
                name: row.name,
                link: row.link,
                package: row.package,
                priority: row.priority,
                category: row.category?._id || "",
                icon: null,
                iconUrl: row.iconUrl || "",
            },
        ]);
        setEditingLinkId(row._id);
        setShowModal(true);
    };
    // Delete link
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this link?")) return;
        try {
            const res = await instance.delete(`/servicelinkdelete/${id}`);
            if (res.data.success) {
                toast.success("Link deleted successfully!");
                fetchLinks();
            } else {
                toast.error(res.data.message);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };

    const filteredLinks = links.filter(link => {
        const search = searchText.toLowerCase();

        // split name and category into words
        const nameWords = link.name?.toLowerCase().split(" ") || [];
        const categoryWords = link.category?.name?.toLowerCase().split(" ") || [];

        // check if any word starts with search
        return (
            nameWords.some(word => word.startsWith(search)) ||
            categoryWords.some(word => word.startsWith(search))
        );
    });
    const handleSort = () => {
        const sortedLinks = [...links].sort((a, b) => {
            if (sortOrder === "asc") {
                return a.name.localeCompare(b.name);
            } else {
                return b.name.localeCompare(a.name);
            }
        });
        setLinks(sortedLinks);
        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    };
    return (
        <div className="flex">
            <div className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold">Manage Links</h1>
                <p className="text-gray-500 mb-4 sm:mb-6 mt-1 text-xs sm:text-sm md:text-base">
                    Manage/Update Your Service Link here
                </p>

                <div className="mb-4 sm:mb-6">
                    <button
                        className="bg-[rgb(var(--brand-primary))] hover:scale-102 transition-transform duration-300 text-white px-2 sm:px-5 py-1 sm:py-2 rounded-lg text-xs sm:text-sm w-full sm:w-auto"
                        onClick={() => {
                            setShowModal(true);
                            setEditingLinkId(null);
                            setFormData({ name: "", link: "", package: "", priority: "", category: "" });
                        }}
                    >
                        + &nbsp; Add a New Link
                    </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="flex items-center w-full sm:w-1/2 lg:w-2/6">
                        <div className="relative w-full">
                            <span className="absolute left-3 top-2 text-gray-400">
                                <Search size={16} />
                            </span>
                            <input
                                type="text"
                                placeholder="Search Link or Category"
                                className="w-full rounded-lg border border-gray-200 pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-[#F6FAFD]"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 sm:gap-4">
                        {/* <button className="flex-1 sm:flex-none px-2 sm:px-3 py-2 border rounded-lg hover:text-gray-600 text-gray-400 bg-[#F6FAFD] flex items-center justify-center">
                            <Filter size={16} />
                        </button> */}

                        <button
                            className="flex-1 sm:flex-none px-2 sm:px-3 py-2 border border-gray-200 rounded-lg hover:text-gray-500 text-gray-400 bg-[#F6FAFD]"
                            onClick={() => {
                                setSearchText("");
                                setSpin(true);
                                setTimeout(() => setSpin(false), 400);
                            }}
                        >
                            <RotateCw size={16}
                                className={`transform transition-transform duration-1000 ${spin ? "rotate-[360deg]" : ""
                                    }`} />
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto max-w-full">
                        <table className="w-full border-collapse min-w-[600px] text-xs sm:text-sm">
                            <thead>
                                <tr className="bg-[rgb(var(--brand-primary))] text-white font-normal">
                                    <th className="p-2 sm:p-3 text-left rounded-tl-xl font-normal whitespace-nowrap">Sl No</th>
                                    <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">
                                        <div className="flex items-center justify-between w-full">
                                            <span>Link Text</span>
                                            <ArrowUpDown
                                                size={16}
                                                className="ml-2 cursor-pointer text-white hover:scale-110 transition"
                                                onClick={handleSort}
                                            />
                                        </div>
                                    </th>
                                    <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">Link Address</th>
                                    <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">Package</th>
                                    <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">Priority</th>
                                    <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">Category</th>
                                    <th className="p-2 sm:p-3 text-left rounded-tr-xl border-l border-white font-normal whitespace-nowrap">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-[#F6FAFD] text-gray-500">
                                {Array.isArray(filteredLinks) && filteredLinks.map((row, index) => (
                                    <tr key={row._id} className="border-b border-gray-300">
                                        <td className="py-2 sm:py-3 px-2 sm:px-4 font-bold">{index + 1}</td>
                                        <td className="p-2">
                                            <input
                                                type="text"
                                                defaultValue={row.name}
                                                readOnly
                                                className="w-full min-w-0 px-2 py-1 text-xs sm:text-sm bg-white rounded-md border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <input
                                                type="text"
                                                defaultValue={row.link}
                                                readOnly
                                                className="w-full min-w-0 px-2 py-1 text-xs sm:text-sm bg-white rounded-md border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <select
                                                value={row.package}
                                                disabled
                                                className="border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300 rounded-md px-2 py-1 w-full min-w-0 bg-white text-xs sm:text-sm appearance-none cursor-default"
                                            >
                                                <option value={row.package}>{row.package}</option>
                                            </select>
                                        </td>
                                        <td className="p-2">
                                            <input
                                                type="number"
                                                defaultValue={row.priority}
                                                className="w-14 sm:w-16 px-2 py-1 text-xs sm:text-sm bg-white rounded-md border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <select
                                                value={row.category?.name}
                                                disabled
                                                className="border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300 rounded-md px-2 py-1 w-full min-w-0 bg-white text-xs sm:text-sm appearance-none cursor-default"
                                            >
                                                <option value={row.category?.name}>{row.category?.name}</option>
                                            </select>
                                        </td>
                                        <td className="py-2 sm:py-3 px-2 sm:px-4">
                                            <div className="flex items-center justify-center space-x-2">
                                                <button className="p-1.5 sm:p-2 bg-white rounded-md hover:bg-gray-200"
                                                    onClick={() => handleEdit(row)}>
                                                    <Pencil size={16} className="text-gray-400" />
                                                </button>
                                                <button className="p-1.5 sm:p-2 bg-red-500 rounded-md hover:bg-red-600"
                                                    onClick={() => handleDelete(row._id)}>
                                                    <Trash2 size={16} className="text-white" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {links.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="text-center p-4 text-gray-400">
                                            No links found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 text-sm">
                    <div className="bg-white rounded-xl shadow-lg w-[700px]">

                        {/* Header Section with bg color */}
                        <h2 className="text-xl font-semibold mb-4 text-center bg-[rgb(var(--brand-primary))] py-3 rounded-t-xl text-white">
                            {editingLinkId ? "Edit Link" : "Add a new link"}
                        </h2>

                        <div className="px-6 pb-3 ">
                            {formList.map((field, index) => (
                                <div key={index} className="border-b border-gray-300 pb-4 mb-4 relative">
                                    {/* Row 1 */}
                                    <div className="grid grid-cols-3 gap-3">
                                        <input
                                            type="text"
                                            name="name"
                                            value={field.name}
                                            onChange={(e) => handleChange(index, e)}
                                            placeholder="Enter the link name"
                                            className="border p-2 rounded col-span-2"
                                        />

                                        <Listbox
                                            value={field.package}
                                            onChange={(val) =>
                                                handleChange(index, { target: { name: "package", value: val } })
                                            }
                                        >
                                            <div className="relative col-span-1">
                                                {/* Button styled like your select */}
                                                <ListboxButton
                                                    className={`border p-2 rounded w-full text-sm flex justify-between items-center ${field.package === "" ? "text-gray-400" : "text-black"
                                                        }`}
                                                >
                                                    {field.package || "Package"}
                                                    <ChevronUpDownIcon className="w-4 h-4 text-gray-400" />
                                                </ListboxButton>

                                                {/* Options dropdown */}
                                                <Transition
                                                    as={Fragment}
                                                    leave="transition ease-in duration-100"
                                                    leaveFrom="opacity-100"
                                                    leaveTo="opacity-0"
                                                >
                                                    <ListboxOptions className="absolute mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-40 overflow-auto text-sm">
                                                        <ListboxOption
                                                            value="package1"
                                                            className={({ active }) =>
                                                                `cursor-pointer select-none px-2 py-1 ${active ? "bg-blue-100 text-blue-800" : "text-gray-700"
                                                                }`
                                                            }
                                                        >
                                                            {({ selected }) => (
                                                                <div className="flex justify-between items-center">
                                                                    Package 1
                                                                    {selected && <CheckIcon className="w-4 h-4 text-blue-600" />}
                                                                </div>
                                                            )}
                                                        </ListboxOption>

                                                        <ListboxOption
                                                            value="package2"
                                                            className={({ active }) =>
                                                                `cursor-pointer select-none px-2 py-1 ${active ? "bg-blue-100 text-blue-800" : "text-gray-700"
                                                                }`
                                                            }
                                                        >
                                                            {({ selected }) => (
                                                                <div className="flex justify-between items-center">
                                                                    Package 2
                                                                    {selected && <CheckIcon className="w-4 h-4 text-blue-600" />}
                                                                </div>
                                                            )}
                                                        </ListboxOption>

                                                        <ListboxOption
                                                            value="package3"
                                                            className={({ active }) =>
                                                                `cursor-pointer select-none px-2 py-1 ${active ? "bg-blue-100 text-blue-800" : "text-gray-700"
                                                                }`
                                                            }
                                                        >
                                                            {({ selected }) => (
                                                                <div className="flex justify-between items-center">
                                                                    Package 3
                                                                    {selected && <CheckIcon className="w-4 h-4 text-blue-600" />}
                                                                </div>
                                                            )}
                                                        </ListboxOption>
                                                    </ListboxOptions>
                                                </Transition>
                                            </div>
                                        </Listbox>

                                    </div>

                                    {/* Row 2 */}
                                    <div className="grid grid-cols-3 gap-3 mt-3">
                                        <input
                                            type="text"
                                            name="link"
                                            value={field.link}
                                            onChange={(e) => handleChange(index, e)}
                                            placeholder="Enter the URL"
                                            className="border p-2 rounded col-span-2"
                                        />

                                        <input
                                            type="number"
                                            name="priority"
                                            value={field.priority}
                                            onChange={(e) => handleChange(index, e)}
                                            placeholder="Priority"
                                            className="border p-2 rounded col-span-1"
                                        />
                                    </div>

                                    {/* Row 3 */}
                                    <div className="grid grid-cols-[1fr_1fr_auto] gap-3 mt-3">
                                        {/* Category Listbox */}
                                        <Listbox
                                            value={field.category}
                                            onChange={(val) =>
                                                handleChange(index, { target: { name: "category", value: val } })
                                            }
                                        >
                                            <div className="relative">
                                                <ListboxButton
                                                    className={`border p-2 rounded w-full text-sm ${field.category === "" ? "text-gray-400" : "text-black"
                                                        } flex justify-between items-center`}
                                                >
                                                    {field.category
                                                        ? categories.find((cat) => cat._id === field.category)?.name
                                                        : "Select Category"}
                                                    <ChevronUpDownIcon className="w-4 h-4 text-gray-400" />
                                                </ListboxButton>

                                                <Transition
                                                    as={Fragment}
                                                    leave="transition ease-in duration-100"
                                                    leaveFrom="opacity-100"
                                                    leaveTo="opacity-0"
                                                >
                                                    <ListboxOptions className="absolute mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-40 overflow-auto text-sm">
                                                        {categories.map((cat) => (
                                                            <ListboxOption
                                                                key={cat._id}
                                                                value={cat._id}
                                                                className={({ active }) =>
                                                                    `cursor-pointer select-none px-2 py-1 ${active ? "bg-blue-100 text-blue-800" : "text-gray-700"
                                                                    }`
                                                                }
                                                            >
                                                                {({ selected }) => (
                                                                    <div className="flex justify-between items-center">
                                                                        <span>{cat.name}</span>
                                                                        {selected && <CheckIcon className="w-4 h-4 text-blue-600" />}
                                                                    </div>
                                                                )}
                                                            </ListboxOption>
                                                        ))}
                                                    </ListboxOptions>
                                                </Transition>
                                            </div>
                                        </Listbox>

                                        {/* Upload input + icon */}
                                        <div className="relative">
                                            <input
                                                type="text"
                                                readOnly
                                                value={field.icon?.name || (field.iconUrl ? field.iconUrl.split("/").pop() : "")}
                                                placeholder="Upload Icon"
                                                className="border rounded w-full pr-8 p-2 text-xs text-gray-600"
                                            />

                                            <label className="absolute inset-y-0 right-2 flex items-center cursor-pointer">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            if (file.size > 1024 * 1024) {
                                                                toast.info("File size must be less than 1MB");
                                                                return;
                                                            }
                                                            handleChange(index, { target: { name: "icon", value: file } });
                                                        }
                                                    }}
                                                />
                                                <ArrowUpTrayIcon className="text-black w-5 h-5" />
                                            </label>
                                        </div>

                                        {/* Remove Button */}
                                        <div className='justify-end'>
                                            <button
                                                type="button"
                                                onClick={() => removeField(index)}
                                                className="flex items-center justify-center w-8 h-8 border rounded bg-red-500 text-white text-sm"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    </div>
                                </div>

                            ))}
                        </div>

                        {/* Add button */}
                        < div className="flex justify-end px-6 pb-3" >
                            <button
                                type="button"
                                onClick={handleAddForm}
                                className="flex items-center justify-center w-8 h-8 border rounded bg-green-600 text-white text-sm"
                            >
                                +
                            </button>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-center pb-6 gap-4 text-sm">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-1 border rounded"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="px-4 py-1 bg-green-600 text-white rounded"
                            >
                                {editingLinkId ? "Update" : "Save"}
                            </button>
                        </div>
                    </div>
                </div>
            )}


        </div>
    );
}

export default Managelinks;


