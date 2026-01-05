import React, { useEffect, useState } from "react";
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
import { CheckCircleIcon, KeyIcon, TrashIcon, X } from "lucide-react";

const TransactionTable = ({ filter }) => {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [transactions, setTransactions] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  const [isLoading, setIsLoading] = useState(true)
  useEffect(() => {
    fetchTransactions()
  }, [filter])

  const fetchTransactions = async () => {
    setIsLoading(true)
    try {
      const response = await api.get("/staff/financeall", {
        params: filter
      })
      setTransactions(response.data.reports);
    }
    catch (err) {
      toast.error("Something went wrong,Try again")
    }
    finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      const ok = await Confirm1({
        title: "Delete Transaction",
        message: "Do you really want to delete this Transaction?",
        confirmText: "Yes, Delete",
      });

      if (ok) {
        const res = await api.delete(`/staff/finance/${id}`); // pass id in API call

        if (res.data.success) {
          toast.success(res.data.message);

          // remove from state without refetch
          setTransactions((prev) => prev.filter((u) => u._id !== id));
        } else {
          toast.error("Failed to delete user");
        }
      }
    } catch (err) {

      toast.error("Failed to delete user,Try again");
    }
  };

  const columns = [
    {
      header: "#",
      enableSorting: false,
      cell: ({ row }) => row.index + 1, // ✅ gives 1,2,3...
    },
    {
      accessorFn: (row) => row.user?.profile_pic, // for sorting/filtering (if needed)
      id: "profile_pic",
      header: "Profile",
      enableSorting: false,
      cell: ({ row }) => (
        <img
          src={row.original.user?.profile_pic ?? "/images/profile_pic_placeholder.jpeg"}
          alt={row.original.user?.name ?? "User"}
          className="h-10 w-10 rounded-full object-cover"
        />
      ),
    },

    {
      accessorFn: (row) => row.user?.name, // safe access
      id: "name",
      header: "Name",
      enableSorting: true,
    },
    {
      accessorKey: "status",
      header: "Status",
      enableSorting: false,
      cell: ({ row }) => (
        <span
          className={`px-2 py-1 rounded text-xs ${row.original.user?.status === "active"
            ? "bg-green-100 text-green-600"
            : row.original.user?.status === "new"
              ? "bg-blue-100 text-blue-600"
              : "bg-red-100 text-red-600"
            }`}
        >
          {row.original.user?.status === "active"
            ? "Active"
            : row.original.user?.status === "new"
              ? "New"
              : "Inactive"}
        </span>

      ),
    },
    { accessorKey: "amount", header: "Amount", enableSorting: true },
    {
      accessorKey: "created_at",
      header: "Date",
      enableSorting: true,
      cell: ({ getValue }) => {
        const rawDate = getValue();
        if (!rawDate) return "-";
        const date = new Date(rawDate);
        return isNaN(date.getTime()) ? "-" : date.toISOString().split("T")[0];
      },
    },
    { accessorKey: "remarks", header: "Remarks", },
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
                <MenuItem as="button" onClick={() => handleDelete(user._id)} className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                  <TrashIcon className="h-5 w-5" />
                  Delete Transaction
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

  });

  const applyFilters = () => {
    let result = [...transactions];

    if (filters.status) {
      result = result.filter(u => u.status === filters.status);
    }

    if (filters.joining_date) {
      result = result.filter(u => new Date(u.joining_date) === new Date(filters.joining_date));
    }
    return result;
  };

  const filteredTransaction = useMemo(() => applyFilters(), [transactions, filters]);

  const table = useReactTable({
    data: transactions,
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
            className="max-w-80  sm:w-1/2 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#19A684] outline-none"
            style={{"width":"300px"}}
          />


          {/* Filter Button */}
          {/* <button
            onClick={() => setShowFilterModal(true)}
            className="flex items-center gap-2 px-4 py-2 hA684] text-white text-sm rounded-lg hover:bg-[#168c70] transition"
          >
            <FunnelIcon className="h-4 w-4" />
            Filter
          </button> */}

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

                {/* Buttons */}
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={() => setFilters({

                    })}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowFilterModal(false)}
                    className="px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-lg hover:bg-[#168c70]"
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
    </div>
  );
};

export default TransactionTable;
