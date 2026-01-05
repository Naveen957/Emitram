import React, { useEffect, useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender, getPaginationRowModel,
} from "@tanstack/react-table";
import { Loading1 } from '../../user/utils/Constants';
import api from '../../user/api/axios'
import { ArrowUpIcon, Clock, EllipsisVerticalIcon, EyeIcon, SquareCheckBig, TrashIcon } from 'lucide-react';
import { ArrowsUpDownIcon } from '@heroicons/react/24/outline';
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import ViewFull from '../components/ViewFull';
import Mypopup from '../components/Mypopup';
import { toast } from 'react-toastify';

const Customers = () => {
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true);
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [viewAll, setViewAll] = useState(false)
  const [selected, setSelected] = useState();

  useEffect(() => {
    fetchUsers()
  }, [])
  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const res = await api.get('/training/view-user')
      if (res.data.success) {
        setUsers(res.data.training)
      }
    }
    catch (err) {
      toast.error(err.response?.data?.message || "Error while fetching dates, try again");
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdate = async (id, newStatus) => {
    try {
      toast.info("Updating, please wait...");

      const res = await api.put(`/training/${id}`, { status: newStatus });

      if (res.data.success) {
        toast.success("Status updated successfully");
        fetchUsers(); // refresh table
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error while updating, try again");
    }
  };


  const columns = [
    {
      accessorFn: (row) =>
        row.user?.profile_pic ||
        (row.user?.profile_pic?.data
          ? `data:${row.user?.profile_pic?.contentType};base64,${row.user?.profile_pic?.data}`
          : null),
      id: "profile_pic",
      header: "Profile",
      enableSorting: false,
      cell: ({ getValue, row }) => (
        <img
          src={getValue() ?? "/profile_pic_placeholder.jpeg"}
          alt={row.original.user?.name ?? "User"}
          className="h-10 w-10 rounded-full object-cover"
        />
      ),
    },
    {
      accessorFn: (row) => row.user?.name,
      id: "name",
      header: "Name",
      enableSorting: true,
    },
    {
      accessorFn: (row) => row.user?.centre_id,
      id: "centre_id",
      header: "Center ID",
      enableSorting: true,
    },
    {
      accessorFn: (row) => row.user?.mobile,
      id: "mobile",
      header: "Mobile",
      enableSorting: false,
    },
    {
      accessorFn: (row) => row.user?.location?.place,
      id: "place",
      header: "Place",
      enableSorting: false,
    },
    {
      accessorFn: (row) => row.user?.location?.district,
      id: "district",
      header: "District",
      enableSorting: true,
    },
    {
      accessorKey: "status",
      header: "Status",
      enableSorting: false,
      cell: ({ row }) => (
        <span
          className={`px-2 py-1 rounded text-xs ${row.original.status === "completed"
            ? "bg-green-100 text-green-600"
            : row.original.status === "pending"
              ? "bg-red-100 text-red-600" :
              "bg-blue-100 text-blue-600"
            }`}
        >
          {row.original.status === "completed"
            ? "Completed"
            : row.original.status === "pending"
              ? "Pending"
              : "New"}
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
                <MenuItem as="button" onClick={() => { setViewAll(true); setSelected(user) }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <EyeIcon className="h-5 w-5 text-indigo-500" />
                  View Trainings
                </MenuItem>
              </div>
              {user.status === "pending" ? (
                <div className="py-1">
                  <MenuItem
                    as="button"
                    onClick={() => handleUpdate(user._id, "completed")}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <SquareCheckBig className="h-5 w-5 text-green-500" />
                    Set Completed
                  </MenuItem>
                </div>
              ) : (
                <div className="py-1">
                  <MenuItem
                    as="button"
                    onClick={() => handleUpdate(user._id, "pending")}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <Clock className="h-5 w-5 text-red-500" />
                    Set Pending
                  </MenuItem>
                </div>
              )}

              {/* <div className="py-1">
                <MenuItem as="button" onClick={() => handleDelete(user._id)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                  <TrashIcon className="h-5 w-5" />
                  Delete Customer
                </MenuItem>
              </div> */}
            </MenuItems>
          </Menu>
        )
      }
    },
  ];


  const table = useReactTable({
    data: users,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="px-[30px] mt-[20px]">
      <div className="flex flex-col gap-2">
        <h5 className="text-teal-500 font-semibold text-3xl">View all your Customers</h5>
        <p className="text-gray-500">Select a training session to view details</p>
        <div className="flex flex-col mt-5 gap-5">
          {/* 🔍 Search & Filter */}
          <div className="flex flex-row items-center gap-3 flex-wrap">
            <input
              type="text"
              placeholder="🔎 Search by name or all other fields..."
              value={globalFilter ?? ""}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="max-w-80 sm:w-1/2 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#19A684] outline-none"
            />
          </div>
          {isLoading ? <Loading1 /> : (
            <div style={{ borderRadius: 16, overflow: "hidden", position: "relative" }}>
              <table className="min-w-full border-gray-200 shadow-lg rounded-2xl mb-30">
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
        {viewAll && (
          <Mypopup onClose={() => { setViewAll(false) }} title={"🗓️ View Full Schedule"} child={<ViewFull itemId={selected._id} />} />
        )}
      </div>
    </div>
  )
}

export default Customers
