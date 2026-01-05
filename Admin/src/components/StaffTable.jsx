import React, { useEffect, useState } from "react";
import AddStaff from '../pages/AddStaff';
import { toast } from "react-toastify";
import api from '../api/axios'
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    flexRender,
} from "@tanstack/react-table";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import {
    ArrowsUpDownIcon,
    ArrowUpIcon,
    ArrowDownIcon,
} from "@heroicons/react/24/solid";
import {
    EllipsisVerticalIcon,
    ArrowPathIcon,
    PencilSquareIcon,
    ChatBubbleLeftRightIcon,
    EyeIcon,
    ShieldExclamationIcon,
    FunnelIcon,
} from "@heroicons/react/24/outline";
import { Confirm1, Loading1 } from "../utils/Constants";
import { useMemo } from "react";
import { CheckCircleIcon, KeyIcon, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const StaffTable = ({ userfilter }) => {
    const navigate = useNavigate();
    const [sorting, setSorting] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [globalFilter, setGlobalFilter] = useState("");
    const [sendmessage, setSendmessage] = useState(false);
    const [isOpen, setIsOpen] = useState(false)

    const [users, setUsers] = useState([]);
    const [designation, setDesignation] = useState([]);
    const [isLoading, setIsLoading] = useState(true)
    useEffect(() => {
        fetchUsers()
        fetchDesignation()
    }, [userfilter])

    const [isPassOpen, setIsPassOpen] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const fetchUsers = async () => {
        try {
            const response = await api.get("/staff/getAll", {
                params: userfilter
            })
            setUsers(response.data.staffs);
        }
        catch (err) {
            toast.error("Something went wrong,Try again")
        }
        finally {
            setIsLoading(false)
        }
    }
    const fetchDesignation = async () => {
        try {
            const response = await api.get("/designation",)
            setDesignation(response.data.data);
        }
        catch (err) {
            toast.error("err:", err);
        }
    }
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [notifitcationtype, setNotifitcationtype] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();


        if (!title || !message) {
            toast.warn("Title and Message are required!");
            return;
        }

        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("message", message);
            formData.append("notifitcationtype", notifitcationtype);
            if (selectedUser) {
                const response = await api.post(
                    `/notification/send-message/${selectedUser?.userid}`,
                    formData,
                );
                toast.success("Message sent successfully!");
            }
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                error.response?.data ||
                error.message ||
                "Server error";

      toast.error(error.response?.data?.message || error.message);
        }
        finally {
            setSelectedUser(null);
            setSendmessage(false);
        }
    };
    const handleStatusChange = async (name, userId, status, exp) => {
        try {
            let body = { status };
            if (status === "inactive") {
                const ok = await Confirm1({
                    title: "Revoke access",
                    message: `Are you sure you want to revoke access for the user ${name}`,
                    confirmText: "Revoke",
                });
                if (!ok) {
                    toast.info("Status updation cancelled");
                    return
                }
            }
            const res = await api.put(`/auth/change-status/${userId}`, body);
            if (res.data.success) {
                toast.success("Status updated");
                setUsers((prev) =>
                    prev.map((u) =>
                        u.userid === userId ? { ...u, status: body.status } : u
                    )
                );
            } else {
                toast.error("Failed to update status");
            }
        } catch (err) {
            toast.error("Failed to update user, try again later");
        }
    };
    const handleChangePassword = async () => {
        try {
            if (newPassword !== confirmPassword) {
                toast.error("Missmatch in password")
                return
            }
            const res = await api.put(`/user/change-password/${selectedUser.userid}`, { password: newPassword })
            if (res.data.success) {
                toast.success("Password changed successfully")
            }
            else {
                toast.error("Failed to change password, try again later");
            }
            setIsPassOpen(false)
            setNewPassword("")
            setConfirmPassword("")
        }
        catch (err) {
            toast.error("Failed to change password, try again later");
            setIsPassOpen(false)
            setNewPassword("")
            setConfirmPassword("")
        }
    }

    const columns = [
        {
            header: "#",
            enableSorting: false,
            cell: ({ row }) => row.index + 1, // ✅ gives 1,2,3...
        },
        {
            accessorKey: "profile_pic",
            header: "Profile",
            enableSorting: false,
            cell: ({ row }) => (
                <img
                    src={row.original.profile_pic ?? "/images/profile_pic_placeholder.jpeg"}
                    alt={row.original.name}
                    className="h-10 w-10 rounded-full object-cover"
                />
            ),
        },
        { accessorKey: "name", header: "Name", enableSorting: true },
        {
            accessorKey: "status",
            header: "Status",
            enableSorting: false,
            cell: ({ row }) => (
                <span
                    className={`px-2 py-1 rounded text-xs ${row.original.status === "active"
                        ? "bg-green-100 text-green-600"
                        : row.original.status === "new"
                            ? "bg-blue-100 text-blue-600"
                            : "bg-red-100 text-red-600"
                        }`}
                >
                    {row.original.status === "active"
                        ? "Active"
                        : row.original.status === "new"
                            ? "New"
                            : "Inactive"}
                </span>

            ),
        },
        { accessorKey: "designation_name", header: "Designation", enableSorting: false },
        {
            accessorKey: "joining_date",
            header: "DOJ",
            enableSorting: true,
            cell: ({ getValue }) => {
                const rawDate = getValue();
                if (!rawDate) return "-";
                const date = new Date(rawDate);
                return isNaN(date.getTime()) ? "-" : date.toISOString().split("T")[0];
            },
        },
        { accessorKey: "staffid", header: "Staff Id", enableSorting: false },
        { accessorKey: "mobile", header: "Mobile", enableSorting: false },
        { accessorKey: "email", header: "Email", enableSorting: false },
        {
            accessorKey: "actions",
            header: "",
            enableSorting: false,
            cell: ({ row }) => {
                const user = row.original;
                return (

                    <Menu as="div" className="relative inline-block text-left border-none">
                        <MenuButton className="p-2 hover:bg-gray-100 rounded-full">
                            <EllipsisVerticalIcon className="h-5 w-5 text-gray-600" />
                        </MenuButton>

                        <MenuItems
                            className="absolute right-0 z-50 mt-2 w-48 bg-white shadow-lg rounded-xl 
             ring-1 ring-gray-200 ring-opacity-5 divide-y divide-gray-100 
             overflow-hidden focus:outline-none"
                        >
                            <div className="py-1">
                                <MenuItem as="button" onClick={() => navigate(`/admin/ViewStaff/${user.userid}`)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                    <EyeIcon className="h-5 w-5 text-indigo-500" />
                                    View Staff
                                </MenuItem>
                                {
                                    user.status === "active" ?
                                        <MenuItem as="button" onClick={() => { handleStatusChange(user.name, user.userid, "inactive", user.expiry_date) }} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                            <ShieldExclamationIcon className="h-5 w-5 text-red-500" />
                                            Revoke Access
                                        </MenuItem> :
                                        user.status === "inactive" ?
                                            <MenuItem as="button" onClick={() => { handleStatusChange(user.name, user.userid, "active", user.expiry_date) }} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                                <ArrowPathIcon className="h-5 w-5 text-blue-500" />
                                                Set Active
                                            </MenuItem> :
                                            <MenuItem
                                                as="button"
                                                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                            >
                                                <CheckCircleIcon className="h-5 w-5 text-green-500" />
                                                Active User
                                            </MenuItem>
                                }


                                <MenuItem as="button" onClick={() => { setSelectedUser(user); setIsOpen(true) }} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                    <PencilSquareIcon className="h-5 w-5 text-green-500" />
                                    Edit Details
                                </MenuItem>

                                <MenuItem as="button" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                    onClick={() => {
                                        setSendmessage(true);
                                        setSelectedUser(user);
                                    }}
                                >
                                    <ChatBubbleLeftRightIcon className="h-5 w-5 text-purple-500" />
                                    Send Message
                                </MenuItem>


                                <MenuItem as="button" onClick={() => { setSelectedUser(user); setIsPassOpen(true) }} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                    <KeyIcon className="h-5 w-5 text-red-500" />

                                    Change Password
                                </MenuItem>
                            </div>
                        </MenuItems>
                    </Menu>
                )
            }
        },
    ];
    const [showFilterModal, setShowFilterModal] = useState(false);


    const [filters, setFilters] = useState({
        status: "",
        designation: "",
        joining_date: ""
    });

    const applyFilters = () => {
        let result = [...users];

        if (filters.status) {
            result = result.filter(u => u.status === filters.status);
        }
        if (filters.designation) {
            result = result.filter(u => u.designation === filters.designation);
        }
        if (filters.designation) {
            result = result.filter(u => u.designation === filters.designation);
        }
        if (filters.joining_date) {
            result = result.filter(u => new Date(u.joining_date) === new Date(filters.joining_date));
        }
        return result;
    };

    const filteredUsers = useMemo(() => applyFilters(), [users, filters]);

    const table = useReactTable({
        data: filteredUsers,
        columns,
        state: { sorting, globalFilter },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
    });



    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-3 mb-4 rounded-xl bg-[#F6FAFD]">
                {/* 🔍 Search & Filter */}
                <div className="flex flex-row items-center gap-3 flex-wrap">
                    <input
                        type="text"
                        placeholder="Search by name or all other fields..."
                        value={globalFilter ?? ""}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        className="max-w-80 sm:w-1/2 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#19A684] outline-none"
                    />


                    {/* Filter Button */}
                    <button
                        onClick={() => setShowFilterModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white text-sm rounded-lg hover:bg-[rgb(var(--brand-primary-hover))] transition"
                    >
                        <FunnelIcon className="h-4 w-4" />
                        Filter
                    </button>

                    {/* Modal */}
                    <Dialog open={showFilterModal} onClose={() => setShowFilterModal(false)} className="relative z-50">
                        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
                        <div className="fixed inset-0 flex items-center justify-center p-4">
                            <DialogPanel className="relative mx-auto max-w-lg bg-white p-6 rounded-2xl shadow-lg">
                                {/* Close Button */}
                                <button
                                    onClick={() => setShowFilterModal(false)}
                                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>

                                <DialogTitle className="text-lg font-semibold mb-4">Filter Users</DialogTitle>

                                {/* Inputs */}
                                <div className="grid grid-cols-2 gap-4">
                                    <select
                                        value={filters.bdo}
                                        onChange={(e) => setFilters({ ...filters, designation: e.target.value })}
                                        className="border p-2 rounded"
                                    >
                                        <option value="">Select Designation</option>
                                        {designation.map((s) => (
                                            <option key={s._id} value={s.name}>
                                                {s.name}
                                            </option>
                                        ))}
                                    </select>

                                    <select
                                        value={filters.status}
                                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                        className="border p-2 rounded"
                                    >
                                        <option value="">Status</option>
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>

                                {/* Buttons */}
                                <div className="mt-4 flex justify-end gap-2">
                                    <button
                                        onClick={() => setFilters({
                                            status: "",
                                            designation: "",
                                            joining_date: ""
                                        })}
                                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                    >
                                        Reset
                                    </button>
                                    <button
                                        onClick={() => setShowFilterModal(false)}
                                        className="px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-lg hover:bg-[rgb(var(--brand-primary-hover))]"
                                    >
                                        Apply
                                    </button>
                                </div>
                            </DialogPanel>
                        </div>
                    </Dialog>


                    <button
                        onClick={() => {
                            setGlobalFilter("");
                            setFilters({
                                status: "",
                                designation: "",
                                joining_date: ""
                            })
                        }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition"
                    >
                        Reset
                    </button>
                </div>
            </div>


            {/* 📋 Table */}
            {isLoading ? <Loading1 /> : (<div className="overflow-x-auto overflow-visible rounded-2xl hide-scrollbar">
                <table className="min-w-full border-gray-200 shadow-lg rounded-2xl mb-64">
                    <thead className="bg-[rgb(var(--brand-primary))] text-white">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id} className="h-12.5">
                                {headerGroup.headers.map((header) => {
                                    let stickyClass = "";
                                    if (header.column.id === "profile_pic") {
                                        stickyClass = "sticky left-0 z-20 bg-[rgb(var(--brand-primary))] w-16";
                                    } else if (header.column.id === "name") {
                                        stickyClass = "sticky left-16 z-20 bg-[rgb(var(--brand-primary))] min-w-[100px] sm:min-w-[140px] md:min-w-[160px]";
                                    }

                                    return (
                                        <th
                                            key={header.id}
                                            onClick={header.column.getToggleSortingHandler()}
                                            className={`px-4 py-2 text-left text-sm font-semibold select-none cursor-pointer ${stickyClass}`}
                                        >
                                            <div className="flex items-center gap-1">
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                                {header.column.getCanSort() && (
                                                    <>
                                                        {header.column.getIsSorted() === "asc" && <ArrowUpIcon className="w-4 h-4" />}
                                                        {header.column.getIsSorted() === "desc" && <ArrowDownIcon className="w-4 h-4" />}
                                                        {!header.column.getIsSorted() && <ArrowsUpDownIcon className="w-4 h-4 opacity-50" />}
                                                    </>
                                                )}
                                            </div>
                                        </th>
                                    );
                                })}
                            </tr>
                        ))}
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">
                        {table.getRowModel().rows.map((row) => (
                            <tr key={row.id} className="hover:bg-gray-50">
                                {row.getVisibleCells().map((cell) => {
                                    let stickyClass = "";
                                    if (cell.column.id === "profile_pic") {
                                        stickyClass = "sticky left-0 z-10 bg-white w-16";
                                    } else if (cell.column.id === "name") {
                                        stickyClass = "sticky left-16 z-10 bg-white min-w-[100px] sm:min-w-[140px] md:min-w-[160px]";
                                    }

                                    return (
                                        <td key={cell.id} className={`px-4 py-2 text-sm text-gray-700 whitespace-nowrap ${stickyClass}`}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>

                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>)}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-lg w-[95%] max-w-5xl p-6 relative overflow-y-auto max-h-[95vh]">
                        {/* Close */}
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        {/* AddStaff Form inside modal */}
                        <AddStaff
                            initialData={selectedUser}
                            mode="edit"
                            onSubmitSuccess={() => setIsOpen(false)}
                            onCancel={() => setIsOpen(false)}

                        />
                    </div>
                </div>
            )}

            {/* Password Modal */}
            {isPassOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-fadeIn">

                        {/* Close Icon */}
                        <button
                            onClick={() => { setSelectedUser(null); setIsPassOpen(false) }}
                            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
                        >
                            <X size={22} />
                        </button>

                        {/* Title */}
                        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                            🔒 Update Password
                        </h2>

                        {/* Inputs */}
                        <div className="space-y-4">
                            <input
                                type="text"
                                placeholder="New Password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                            <input
                                type="text"
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                        </div>

                        {/* Buttons */}
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => { setSelectedUser(null); setIsPassOpen(false) }}
                                className="px-5 py-2 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-100 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleChangePassword}
                                className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-md transition"
                            >
                                Update
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* messgae Modal */}
            {sendmessage && (
                <div className="fixed z-500 inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm bg-opacity-50">
                    <div className="bg-white rounded-xl shadow-lg w-96 max-w-md p-6 relative animate-fadeIn">
                        <h2 className="text-xl font-semibold mb-4 text-gray-500">Enter Details</h2>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                            <button
                                type="button"
                                onClick={() => setSendmessage(false)}
                                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
                            >
                                <X size={22} />
                            </button>

                            {/* 👇 Dropdown for notifitcationtype */}
                            <select
                                value={notifitcationtype}
                                onChange={(e) => setNotifitcationtype(e.target.value)}
                                className="border-2 border-gray-300 uppercase rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#c5e8df  ]"
                            >
                                <option value="notification">Notification</option>
                                <option value="Promotion">Promotion</option>
                                <option value="system">System</option>
                            </select>

                            <input
                                type="text"
                                placeholder="Enter title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="border-2 border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#c5e8df]"
                            />

                            <textarea
                                placeholder="Enter message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                className="border-2 border-gray-300 rounded-md px-3 py-2 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#c5e8df]"
                            />
                            <div className="flex justify-end gap-3 mt-3">
                                <button
                                    type="button"
                                    onClick={() => setSendmessage(false)}
                                    className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-[#19A684] text-white rounded-lg hover:bg-[#09836a]"
                                >
                                    Send
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default StaffTable;
