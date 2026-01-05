import React, { useState, useEffect } from 'react'
import { Pencil, Trash2 } from 'lucide-react';
import instance from '../api/axios';
import { Listbox } from "@headlessui/react";
import { CheckIcon, ChevronUpDownIcon } from "@heroicons/react/20/solid";
import { toast } from 'react-toastify';

function Designation() {
    const [data, setData] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({
        name: ""
    })
    const [editId, setEditId] = useState(null);
    const roles = ["Staff", "Trainer"];
    const [selected, setSelected] = useState(roles[0]);

    const Fetchlinks = async () => {
        try {
            instance.get("/designation")
                .then((res) => {
                    setData(res.data.data || [])
                })
        }
        catch (error) {
            res.status(500).json({ message: "error" })
            toast.error(error.response?.data?.message || error.message);
        }
    }

    useEffect(() => {
        Fetchlinks()
    }, [])

    const handlesubmit = async () => {
        try {
            if (editId) {
                await instance.put(`/designation/${editId}`, { name: formData.name, role: selected });

                setData((prev) =>
                    prev.map((d) => (d._id === editId ? { ...d, name: formData.name, role: selected } : d))
                );
            } else {
                const res = await instance.post("/designation", { name: formData.name, role: selected });
                setData((prev) => [...prev, res.data.data]);
            }

            Fetchlinks();

            setShowModal(false);
            setFormData({ name: "" });
            setSelected(roles[0]);
            setEditId(null);
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };
    const handleDelete = async (id) => {
        try {
            await instance.delete(`/designation/${id}`);
            setData((prev) => prev.filter((d) => d._id !== id));
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };


    return (
        <div className='p-6'>
            <div className='text-2xl font-bold'>View Designations</div>
            <p className='text-sm pt-1 pb-6 text-gray-500'>view/edit designations</p>

            <div className="mb-4 sm:mb-6">
                <button
                    className="bg-[rgb(var(--brand-primary))] hover:scale-102 transition-transform duration-300 text-white px-2  py-2  rounded-lg text-xs sm:text-sm w-full sm:w-auto"
                    onClick={() => {
                        setShowModal(true)
                    }}
                >
                    + &nbsp;Add a Designation
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="border-collapse min-w-[500px] w-full max-w-[600px] text-xs sm:text-sm">
                    <thead>
                        <tr className="bg-[rgb(var(--brand-primary))] text-white font-normal">
                            <th className="p-2 sm:p-3 text-left rounded-tl-xl font-normal whitespace-nowrap">
                                Sl No
                            </th>
                            <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">
                                Designation
                            </th>
                            <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">
                                Role
                            </th>
                            <th className="p-2 sm:p-3 text-left rounded-tr-xl border-l border-white font-normal whitespace-nowrap">
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-[#F6FAFD] text-gray-500 ">
                        {data.map((item, index) => (
                            <tr key={item._id} className="border-b border-gray-300 ">
                                <td className="py-2 sm:py-3 px-2 sm:px-4 font-bold">{index + 1}</td>
                                <td className="p-2">
                                    <input
                                        type="text"
                                        value={item.name}
                                        readOnly
                                        className="w-full min-w-0 px-2 py-1 text-xs sm:text-sm font-semibold"
                                    />
                                </td>
                                <td className="p-2">
                                    <input
                                        type="text"
                                        value={item.role}
                                        readOnly
                                        className="w-full min-w-0 px-2 py-1 text-xs sm:text-sm font-semibold"
                                    />
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-4">
                                    <div className="flex items-center justify-center space-x-6">
                                        <button className="p-1.5 sm:p-2 bg-amber-400 rounded-md hover:bg-amber-500"
                                            onClick={() => {
                                                setEditId(item._id);
                                                setFormData({ name: item.name });
                                                setShowModal(true);
                                            }}>
                                            <Pencil size={16} className="text-white" />
                                        </button>
                                        <button className="p-1.5 sm:p-2 bg-red-500 rounded-md hover:bg-red-600"
                                            onClick={() => handleDelete(item._id)

                                            }>
                                            <Trash2 size={16} className="text-white" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {data.length === 0 && (
                            <tr>
                                <td colSpan="7" className="text-center p-4 text-gray-400 rounded-b-lg">
                                    No Designation found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {showModal && (
                <div className="fixed inset-0 bg-black/10 backdrop-blur-xs flex items-center justify-center z-50 text-sm">
                    <div className="bg-white rounded-md shadow-lg w-[400px]">

                        <h2 className="text-xl font-semibold mb-4 text-center bg-[rgb(var(--brand-primary))] py-3 rounded-t-md text-white">
                            {editId ? "Edit Designation" : "Add Designation"}
                        </h2>

                        <div className="px-6 pb-3 ">
                            <div className=" pb-4 mb-4 relative">
                                <div className="grid ">
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="Enter the Designation"
                                        className=" p-2 rounded col-span-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300"
                                    />
                                </div>

                                <div className="mt-4 w-full">
                                    <Listbox value={selected} onChange={setSelected}>
                                        <div className="relative">
                                            {/* Button */}
                                            <Listbox.Button className="w-full cursor-pointer rounded-md border border-gray-200 bg-white py-2 pl-3 pr-10 text-left focus:outline-none focus:ring-1 focus:ring-gray-300">
                                                <span className="block truncate">{selected}</span>
                                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                                    <ChevronUpDownIcon className="h-5 w-5 text-gray-400" />
                                                </span>
                                            </Listbox.Button>

                                            {/* Options */}
                                            <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white py-1 text-base shadow-lg focus:outline-none sm:text-sm">
                                                {roles.map((role, idx) => (
                                                    <Listbox.Option
                                                        key={idx}
                                                        value={role}
                                                        className={({ active }) =>
                                                            `relative cursor-pointer select-none py-2 pl-10 pr-4 ${active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                                                            }`
                                                        }
                                                    >
                                                        {({ selected }) => (
                                                            <>
                                                                <span
                                                                    className={`block truncate ${selected ? "font-medium" : "font-normal"
                                                                        }`}
                                                                >
                                                                    {role}
                                                                </span>
                                                                {selected && (
                                                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-600">
                                                                        <CheckIcon className="h-5 w-5" />
                                                                    </span>
                                                                )}
                                                            </>
                                                        )}
                                                    </Listbox.Option>
                                                ))}
                                            </Listbox.Options>
                                        </div>
                                    </Listbox>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-center pb-6 gap-4 text-sm">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-1 border border-gray-300 rounded bg-[#F6FAFD]"
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-1 bg-green-600 text-white rounded"
                                onClick={handlesubmit}
                            >
                                {editId ? "Update" : "Submit"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>

    )
}

export default Designation