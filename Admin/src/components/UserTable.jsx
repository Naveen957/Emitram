import React, { Fragment, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from '../api/axios'
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import { Dialog, DialogPanel, DialogTitle, Listbox, ListboxButton, ListboxOption, ListboxOptions, Transition } from "@headlessui/react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender, getPaginationRowModel,
} from "@tanstack/react-table";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import {
  ArrowsUpDownIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowDownTrayIcon
} from "@heroicons/react/24/solid";
import {
  EllipsisVerticalIcon,
  ArrowPathIcon,
  PencilSquareIcon,
  ChatBubbleLeftRightIcon,
  TrashIcon,
  EyeIcon,
  ShieldExclamationIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import { Confirm1, Loading1 } from "../utils/Constants";
import { useMemo } from "react";
import { CheckCircleIcon, ChevronDown, KeyIcon, X, Mail } from "lucide-react";
import Manuallyform from "./Manuallyform";

const UserTable = ({ userfilter, paramStatus = "" }) => {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [sorting, setSorting] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [globalFilter, setGlobalFilter] = useState("");
  const [users, setUsers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPassOpen, setIsPassOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [renewModal, setRenewModal] = useState(false)
  const [amount, setAmount] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [bdo, setBdo] = useState("")
  const [activemode, setActivemode] = useState(false)
  const [sendmessage, setSendmessage] = useState(false);

  const pageSizeOptions = [
    { id: 5, label: "Show 5" },
    { id: 10, label: "Show 10" },
    { id: 20, label: "Show 20" },
    { id: 50, label: "Show 50" },
  ];


  const fetchUsers = async () => {
    try {
      const response = await api.get("/user/getAll", { params: userfilter });
      setUsers(response.data.users);
    } catch (err) {
      toast.error("Something went wrong, try leaching");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await api.get("/staff/getAll", { params: { role: "Staff" } });
      setStaff(response.data.staffs);
    } catch (err) {
      toast.error("err:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchStaff();
  }, [userfilter]);
  const handleExport = async () => {
    try {
      toast.info("Downloading, It may take time");
      const exportFilter = {
        ...filters, ...userfilter,  // centre_id, district, bdo etc.
      };

      const query = new URLSearchParams(exportFilter).toString();

      const res = await api.get(`/user/export-users?${query}`, {
        responseType: "blob", // important for CSV download
      });

      // Create a download link
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "users.csv");
      document.body.appendChild(link);
      link.click();

    } catch (err) {
      toast.error("Failed to export users, try again");
    }
  };
  const handleChangePassword = async () => {
    try {
      if (newPassword !== confirmPassword) {
        toast.error("Missmatch in password")
        return
      }
      const res = await api.put(`/user/change-password/${selectedUser._id}`, { password: newPassword })
      if (res.data.success) {
        toast.success("Password changed successfully")
      }
      else {
        toast.error("Failed to change password, try again later");
      }
      setIsPassOpen(false)
      setNewPassword("")
      setConfirmPassword("")
      setSelectedUser(null)
    }
    catch (err) {
      toast.error("Failed to change password, try again later");
      setIsPassOpen(false)
      setNewPassword("")
      setConfirmPassword("")
      setSelectedUser(null)
    }
  }
  const handleDelete = async (userId) => {
    try {
      const ok = await Confirm1({
        title: "Delete User",
        message: "Do you really want to delete this user?",
        confirmText: "Yes, Delete",
      });

      if (ok) {
        const res = await api.delete(`/user/delete/${userId}`); // pass id in API call

        if (res.data.success) {
          toast.success(res.data.message);

          // remove from state without refetch
          setUsers((prev) => prev.filter((u) => u._id !== userId));
        } else {
          toast.error("Failed to delete user");
        }
      }
    } catch (err) {
      console.error(err.message);
      toast.error("Failed to delete user,Try again");
    }
  };


  const handlesendwelcome = async (userId) => {
    try {
      const res = await api.post("/auth/sendwelcomekit", {
        userId,
      });

      if (res.data.success) {
        toast.success(res.data.message);
      } else {
        toast.error(res.data.message || "Failed to send welcome kit");
      }
    } catch (err) {
      console.error("Send welcome error:", err);
      toast.error("Failed to send welcome kit, Try again");
    }
  };


  const handleRenew = async () => {
    try {
      let body = { status: "active" }
      if (expiryDate === "") {
        toast.warn("give expiry date")
        return
      }
      body.expiry_date = expiryDate
      if (bdo) body.bdo = bdo
      if (amount) body.franchise_fee = amount

      const res = await api.put(`/auth/change-status/${selectedUser._id}`, body);

      if (res.data.success) {
        toast.success("Status updated");
        setUsers((prev) =>
          prev.map((u) =>
            u._id === selectedUser._id
              ? { ...u, status: body.status, expiry_date: body.expiry_date || u.expiry_date }
              : u
          )
        );
      } else {
        toast.error("Failed to update user, try again later");
      }
      setRenewModal(false)
      setSelectedUser(null)
      setAmount("")
      setBdo("")
      setExpiryDate("")
    }
    catch (err) {
      toast.error("Failed to update user, try again later");
      setRenewModal(false)
      setSelectedUser(null)
      setAmount("")
      setBdo("")
      setExpiryDate("")
    }
  }

  // ✅ Change status with expiry date popup
  const handleStatusChange = async (userId, status, exp) => {
    try {
      let body = { status };

      if (status === "active") {
        const defaultDate = exp
          ? new Date(exp).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0];

        const { value: expiryDate } = await Swal.fire({
          title: "Set Expiry Date",
          input: "date",
          inputLabel: "Please select an expiry date",
          inputValue: defaultDate,
          inputAttributes: {
            min: new Date().toISOString().split("T")[0],
          },
          showCancelButton: true,
        });

        if (!expiryDate) {
          toast.info("Action cancelled");
          return;
        }

        body.expiry_date = expiryDate;
      } else {
        const ok = await Confirm1({
          title: "Revoke access",
          message: `Are you sure you want to revoke access for the user`,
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
            u._id === userId
              ? { ...u, status: body.status, expiry_date: body.expiry_date || u.expiry_date }
              : u
          )
        );
      } else {
        toast.error("Failed to update status");
      }
    } catch (err) {
      toast.error("Failed to update user, try again later");
    }
  };

  const columns = [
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
    { accessorKey: "centre_id", header: "Center ID", enableSorting: true },
    { accessorKey: "mobile", header: "Mobile", enableSorting: false },
    {
      accessorFn: (row) => row.location?.place,
      id: "place",
      header: "Place",
      enableSorting: false
    },
    {
      accessorFn: (row) => row.location?.district,
      id: "district",
      header: "District",
      enableSorting: true
    },
    {
      accessorKey: "created_at",
      header: "Created",
      enableSorting: true,
      cell: ({ getValue }) => {
        const rawDate = getValue();
        if (!rawDate) return "-";
        const date = new Date(rawDate);
        return isNaN(date.getTime()) ? "-" : date.toISOString().split("T")[0];
      },
    },
    {
      accessorKey: "expiry_date",
      header: "Expiry",
      enableSorting: true,
      cell: ({ getValue }) => {
        const rawDate = getValue();
        if (!rawDate) return " ";
        const date = new Date(rawDate);
        return isNaN(date.getTime()) ? "-" : date.toISOString().split("T")[0];
      },
    },


    {
      accessorFn: (row) => row.bdo?.name || " ",   // show BDO name
      id: "bdo",
      header: "BDO",
      enableSorting: true,
      cell: ({ row }) => {
        const bdo = row.original.bdo;
        return bdo
          ? `${bdo.name}`
          : " ";
      },
    },
    { accessorKey: "packageName", header: "Package", enableSorting: false },
    { accessorKey: "remarks", header: "Remark", enableSorting: false },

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
                <MenuItem as="button" onClick={() => navigate(`/admin/ViewUser/${user._id}`)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <EyeIcon className="h-5 w-5 text-indigo-500" />
                  View User
                </MenuItem>
                {
                  user.status === "active" ?
                    <MenuItem as="button" onClick={() => { handleStatusChange(user._id, "inactive", user.expiry_date) }} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <ShieldExclamationIcon className="h-5 w-5 text-red-500" />
                      Revoke Access
                    </MenuItem> :
                    user.status === "inactive" ?
                      <MenuItem as="button" onClick={() => { setRenewModal(true); setSelectedUser(user); }} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <ArrowPathIcon className="h-5 w-5 text-blue-500" />
                        Renew ID
                      </MenuItem> :
                      <MenuItem
                        as="button"
                        onClick={() => { setShowForm(true); setActivemode(true); setSelectedUser(user); }}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                        Active User
                      </MenuItem>
                }

                <MenuItem
                  as="button"
                  onClick={() => { setShowForm(true); setSelectedUser(user); }} // replace USER_ID dynamically
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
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
                <MenuItem as="button" onClick={() => handlesendwelcome(user._id)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <Mail className="h-5 w-5 text-blue-500" />

                  Send Welcome Kit
                </MenuItem>
              </div>
              <div className="py-1">
                <MenuItem as="button" onClick={() => handleDelete(user._id)} className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                  <TrashIcon className="h-5 w-5" />
                  Delete Customer
                </MenuItem>
              </div>
            </MenuItems>
          </Menu>
        )
      }
    },
  ];
  const [showFilterModal, setShowFilterModal] = useState(false);

  useEffect(() => {
    setFilters({
      status: paramStatus,
      created_at_from: "",
      created_at_to: "",
      expiry_from: "",
      expiry_to: "",
      centre_id: "",
      place: "",
      district: "",
      bdo: "",
      pin: ""
    })
  }, [paramStatus])

  const [filters, setFilters] = useState({
    status: paramStatus,
    created_at_from: "",
    created_at_to: "",
    expiry_from: "",
    expiry_to: "",
    centre_id: "",
    place: "",
    district: "",
    bdo: "",
    pin: ""
  });

  const applyFilters = () => {
    let result = [...users];

    if (filters.status) {
      result = result.filter(u => u.status === filters.status);
    }

    if (filters.centre_id) {
      result = result.filter(u => u.centre_id?.toString().includes(filters.centre_id));
    }

    if (filters.place) {
      result = result.filter(u => u.location?.place?.toLowerCase().includes(filters.place.toLowerCase()));
    }

    if (filters.district) {
      result = result.filter(u => u.location?.district?.toLowerCase().includes(filters.district.toLowerCase()));
    }

    if (filters.bdo) {
      result = result.filter(u => u.bdo?.name === filters.bdo);
    }

    if (filters.pin) {
      result = result.filter(u => u.pin?.toString().includes(filters.pin));
    }

    if (filters.created_at_from) {
      result = result.filter(u => new Date(u.created_at) >= new Date(filters.created_at_from));
    }
    if (filters.created_at_to) {
      result = result.filter(u => new Date(u.created_at) <= new Date(filters.created_at_to));
    }


    if (filters.expiry_from) {
      result = result.filter(u => new Date(u.expiry_date) >= new Date(filters.expiry_from));
    }
    if (filters.expiry_to) {
      result = result.filter(u => new Date(u.expiry_date) <= new Date(filters.expiry_to));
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
    getPaginationRowModel: getPaginationRowModel(),
  });

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [notifitcationtype, setNotifitcationtype] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();


    if (!title || !message) {
      toast.info("Title and Message are required!");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("message", message);
      formData.append("notifitcationtype", notifitcationtype);
      if (selectedUser) {
        const response = await api.post(
          `/notification/send-message/${selectedUser?._id}`,
          formData,
        );
        toast.success("Message sent successfully!");
      }
      window.location.reload(); // full page reload


    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data ||
        error.message ||
        "Server error";

      toast.error(error.response?.data?.message || error.message);
    }


  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 py-3 mb-4 mt-4 rounded-xl ">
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
                  <input
                    type="text"
                    placeholder="Centre ID"
                    value={filters.centre_id}
                    onChange={(e) => setFilters({ ...filters, centre_id: e.target.value })}
                    className="border p-2 rounded"
                  />
                  <input
                    type="text"
                    placeholder="Place"
                    value={filters.place}
                    onChange={(e) => setFilters({ ...filters, place: e.target.value })}
                    className="border p-2 rounded"
                  />
                  <input
                    type="text"
                    placeholder="District"
                    value={filters.district}
                    onChange={(e) => setFilters({ ...filters, district: e.target.value })}
                    className="border p-2 rounded"
                  />
                  <select
                    value={filters.bdo}
                    onChange={(e) => setFilters({ ...filters, bdo: e.target.value })}
                    className="border p-2 rounded"
                  >
                    <option value="">Select BDO</option>
                    {staff.map((s) => (
                      <option key={s.userid} value={s.name}>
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
                    <option value="new">New</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <input
                    type="number"
                    placeholder="PIN"
                    value={filters.pin}
                    onChange={(e) => setFilters({ ...filters, pin: e.target.value })}
                    className="border p-2 rounded"
                  />

                  {/* Dates */}
                  <div className="flex flex-col">
                    Created :from
                    <input
                      type="date"
                      value={filters.created_at_from}
                      onChange={(e) => setFilters({ ...filters, created_at_from: e.target.value })}
                      className="border p-2 rounded"
                    />
                  </div>
                  <div className="flex flex-col">
                    to
                    <input
                      type="date"
                      value={filters.created_at_to}
                      onChange={(e) => setFilters({ ...filters, created_at_to: e.target.value })}
                      className="border p-2 rounded"
                    />
                  </div>
                  <div className="flex flex-col">
                    Expire :from
                    <input
                      type="date"
                      value={filters.expiry_from}
                      onChange={(e) => setFilters({ ...filters, expiry_from: e.target.value })}
                      className="border p-2 rounded"
                    />
                  </div>
                  <div className="flex flex-col">
                    to
                    <input
                      type="date"
                      value={filters.expiry_to}
                      onChange={(e) => setFilters({ ...filters, expiry_to: e.target.value })}
                      className="border p-2 rounded"
                    />
                  </div>
                </div>

                {/* Buttons */}
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={() => setFilters({
                      status: "", created_at_from: "", created_at_to: "",
                      expiry_from: "", expiry_to: "", centre_id: "",
                      place: "", district: "", bdo: "", pin: ""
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
                status: "", created_at_from: "", created_at_to: "",
                expiry_from: "", expiry_to: "", centre_id: "",
                place: "", district: "", bdo: "", pin: ""
              })
            }}
            className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition"
          >
            Reset
          </button>
        </div>
        {/* Page size */}
        <div className="flex flex-wrap gap-4">
          <Listbox
            value={table.getState().pagination.pageSize}
            onChange={(value) => table.setPageSize(value)}
          >
            <div className="relative min-w-[121px]">
              <ListboxButton className="relative cursor-pointer rounded-lg min-w-[121px] bg-gray-200 text-gray-700  py-2.5 pl-4 pr-10 text-left sm:text-sm font-medium">
                <span>
                  {pageSizeOptions.find((opt) => opt.id === table.getState().pagination.pageSize)?.label}
                </span>
                <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-700" />
                </span>
              </ListboxButton>

              <Transition
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <ListboxOptions className="absolute z-50 mt-2 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                  {pageSizeOptions.map((option) => (
                    <ListboxOption
                      key={option.id}
                      value={option.id}
                      className={({ active }) =>
                        `relative cursor-pointer select-none py-2 pl-4 pr-4 rounded-lg mx-1 ${active ? "bg-green-100 text-green-900" : "text-gray-700"
                        }`
                      }
                    >
                      {({ selected }) => (
                        <span
                          className={`${selected ? "font-semibold text-[rgb(var(--brand-primary))]" : "font-normal"
                            }`}
                        >
                          {option.label}
                        </span>
                      )}
                    </ListboxOption>
                  ))}
                </ListboxOptions>
              </Transition>
            </div>
          </Listbox>

          <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white text-sm rounded-lg hover:bg-[rgb(var(--brand-primary-hover))] transition">
            <ArrowDownTrayIcon className="h-5 w-5 text-white" />
            Export
          </button>
        </div>

      </div>


      {/* 📋 Table */}

      {isLoading ? <Loading1 /> : (
        <div style={{ borderRadius: 16, overflow: "hidden", position: "relative" }}>
          <SimpleBar
            autoHide={false}          // keep bar visible
            scrollbarMaxSize={30}     // ✅ small thumb
            style={{ width: "100%", borderRadius: 16 }}  // ✅ 300px area
          >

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
          </SimpleBar>
          <div className="flex items-center justify-center w-full mt-4 gap-4 bottom-[150px] absolute">
            {/* Prev button */}
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              &lt;
            </button>

            {/* Page Numbers with Ellipsis */}
            <div className="flex gap-2 flex-wrap">
              {(() => {
                const pageCount = table.getPageCount();
                const currentPage = table.getState().pagination.pageIndex;
                const maxVisible = 5; // how many numbers to show around current
                let pages = [];

                // Always show first page
                pages.push(0);

                // Add "..." if currentPage is far from start
                if (currentPage > 2) {
                  pages.push("dots-start");
                }

                // Pages around current
                for (
                  let i = Math.max(1, currentPage - 1);
                  i <= Math.min(pageCount - 2, currentPage + 1);
                  i++
                ) {
                  pages.push(i);
                }

                // Add "..." if currentPage is far from end
                if (currentPage < pageCount - 3) {
                  pages.push("dots-end");
                }

                // Always show last page
                if (pageCount > 1) {
                  pages.push(pageCount - 1);
                }

                return pages.map((p, idx) =>
                  p === "dots-start" || p === "dots-end" ? (
                    <span key={idx} className="px-3 py-1">
                      …
                    </span>
                  ) : (
                    <button
                      key={idx}
                      onClick={() => table.setPageIndex(p)}
                      className={`px-3 py-1 border rounded ${currentPage === p
                        ? "bg-[rgb(var(--brand-primary))] text-white"
                        : "bg-white"
                        }`}
                    >
                      {p + 1}
                    </button>
                  )
                );
              })()}
            </div>

            {/* Next button */}
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              &gt;
            </button>
          </div>

        </div>)}
      {isPassOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm ">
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
                className="px-5 py-2 rounded-xl bg-[rgb(var(--brand-primary))] text-white font-medium hover:bg-blue-700 shadow-md transition"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Edit Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm bg-opacity-50">
          <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#b8cecd] rounded-xl shadow-lg pt-11">
            <button
              onClick={() => { setShowForm(false); setActivemode(false); setSelectedUser(null) }}
              className="absolute top-3 right-6 text-black hover:text-gray-700"
            >
              <X size={22} />
            </button>

            <div className="min-h-screen bg-[#b8cecd] flex justify-center p-4 sm:p-6 lg:p-8">
              <div className="w-full max-w-5xl">
                <div className="">
                  {/* Title */}
                  <h2 className="text-center text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800">
                    e-Mithram User {activemode ? "Activate" : "Edit"}
                  </h2>
                  <p className="text-center text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6 px-2">
                    Please fill in all the required information to complete user  {activemode ? "activate" : "edit"}
                  </p>
                </div>

                <div className="bg-white rounded-xl sm:rounded-2xl shadow-md w-full p-4 sm:p-6 lg:p-8 mt-6 sm:mt-10">
                  {/* Tabs */}
                  <div className="flex justify-center items-center mb-4 sm:mb-6">
                    {/* Manually */}
                    <button
                      className={`px-4 sm:px-6 py-2 font-medium text-sm sm:text-base text-gray-700 border-b-2 border-teal-600
                        `}
                    >
                      Manually
                    </button>
                  </div>

                  <Manuallyform editMode={true} user={selectedUser} closefn={() => { setShowForm(false); setActivemode(false); setSelectedUser(null) }} activeMode={activemode} />
                </div>
              </div>

            </div>
          </div></div>
      )}

      {renewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
            {/* Close button */}
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => { setSelectedUser(null); setRenewModal(false); setBdo(""); setAmount(""); setExpiryDate("") }}
            >
              ❌
            </button>

            <h2 className="text-xl font-bold mb-4">Set Details</h2>

            {/* Expiry Date */}
            <div className="mb-3">
              <label className="block font-semibold mb-1">Expiry Date</label>
              <input
                type="date"
                value={
                  expiryDate ||
                  (selectedUser?.expiry_date
                    ? new Date(selectedUser.expiry_date).toISOString().split("T")[0]
                    : "")
                }
                onChange={(e) => setExpiryDate(e.target.value)}
                className="border rounded px-2 py-1 w-full"
              />
            </div>


            {/* BDO Selection */}
            <div className="mb-3">
              <label className="block font-semibold mb-1">Select BDO</label>
              <select
                value={bdo}
                onChange={(e) => setBdo(e.target.value)}
                className="border rounded px-2 py-1 w-full"
              >
                <option value="">-- Select BDO --</option>
                {staff.map((member) => {
                  if (member.status === "active") {
                    return <option key={member.userid} value={member.userid}>
                      {member.name}
                    </option>
                  }
                }
                )}
              </select>
            </div>

            {/* Amount */}
            <div className="mb-3">
              <label className="block font-semibold mb-1">Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border rounded px-2 py-1 w-full"
                placeholder="Enter amount"
              />
            </div>

            {/* Action buttons */}
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => { setSelectedUser(null); setRenewModal(false); setBdo(""); setAmount(""); setExpiryDate("") }}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleRenew}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>

      )}

      {/* Popup Modal */}
      {sendmessage && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm bg-opacity-50">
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

export default UserTable;


