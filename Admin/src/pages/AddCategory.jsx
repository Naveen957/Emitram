import React, { useState, useEffect } from "react";
import instance from "../api/axios";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { Pencil, Trash, Plus, ChevronsUpDown, ArrowUpDown } from "lucide-react";

function AddCategory() {
  // state for data
  const [data, setData] = useState([]);

  // states for modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // form fields
  const [categoryName, setCategoryName] = useState("");
  const [priority, setPriority] = useState("");
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // fetch categories
  const fetchCategories = async () => {
    try {
      const res = await instance.get("/postercategory");
      setData(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Add category
  const handleSave = async () => {
    try {
      const res = await instance.post("/postercategory", {
        name: categoryName,
        priority,
      });
      if (res.data.success) {
        fetchCategories();
        setIsAddOpen(false);
        setCategoryName("");
        setPriority("");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Edit category
  const handleUpdate = async () => {
    try {
      const res = await instance.put(`/postercategory/${editId}`, {
        name: categoryName,
        priority: Number(priority),
      });
      if (res.data.success) {
        fetchCategories();
        setIsEditOpen(false);
        setCategoryName("");
        setPriority("");
        setEditId(null);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Delete category
  const handleDelete = async () => {
    try {
      const res = await instance.delete(`/postercategory/${deleteId}`);
      if (res.data.success) {
        fetchCategories();
        setIsDeleteOpen(false);
        setDeleteId(null);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Define columns for TanStack Table
  const columns = [
    {
      accessorFn: (row, idx) => idx + 1,
      id: "slno",
      header: "Sl No",
      cell: (info) => <span>{info.getValue()}</span>,
    },
    {
      accessorKey: "name",
      header: () => (
        <div className="flex items-center justify-center gap-1 cursor-pointer">
          Category <ArrowUpDown size={16} />
        </div>
      ),
      cell: (info) => <span className="text-gray-700">{info.getValue()}</span>,
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: (info) => <span>{info.getValue()}</span>,
    },
    {
      id: "actions",
      header: "Action",
      cell: ({ row }) => (
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => {
              setEditId(row.original._id);
              setCategoryName(row.original.name);
              setPriority(row.original.priority);
              setIsEditOpen(true);
            }}
            className="p-2 bg-white text-black rounded"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => {
              setDeleteId(row.original._id);
              setIsDeleteOpen(true);
            }}
            className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            <Trash size={14} />
          </button>
        </div>
      ),
    },
  ];

  // Create table instance
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="w-full h-screen p-6">
      <h2 className="text-2xl font-bold text-gray-800">Manage Categories</h2>
      <p className="text-gray-500 mb-6">Manage/ Update your categories here.</p>

      {/* Add Category Button */}
      <button
        onClick={() => setIsAddOpen(true)}
        className="flex items-center gap-2 bg-[#19A684] text-white p-2 rounded hover:bg-[#148a6c]"
      >
        <Plus size={18} />
        <span>Add a new Category</span>
      </button>

      {/* ✅ Table */}
      <div className="overflow-x-auto mt-6">
        <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-[#009688] text-white">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-center font-semibold border-r border-white last:border-r-0"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody className="bg-gray-50 text-center">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-gray-200 hover:bg-gray-100"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-2">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ Add Category Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/40 bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-[400px]">
            <div className="bg-[#19A684] text-white px-4 py-3 flex justify-between items-center rounded-t-lg">
              <h2 className="text-lg font-bold">Add a new category</h2>
              <button onClick={() => setIsAddOpen(false)}>✖</button>
            </div>

            <div className="p-6 space-y-4">
              <input
                type="text"
                placeholder="Category Name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#19A684]"
              />
              {/* <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Priority</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
              </select> */}
              <input type="number" value={priority} onChange={(e) => setPriority(e.target.value)}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#19A684]" placeholder="Enter Priority" />
            </div>

            <div className="p-4 flex justify-center gap-4">
              <button
                onClick={handleSave}
                className="bg-[#19A684] text-white px-5 py-2 rounded hover:bg-[#148a6c]"
              >
                Save
              </button>
              <button
                onClick={() => setIsAddOpen(false)}
                className="bg-gray-200 px-5 py-2 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Edit Category Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-black/40 bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-[400px]">
            <div className="bg-[#009688] text-white px-4 py-3 flex justify-between items-center rounded-t-lg">
              <h2 className="text-lg font-bold">Edit Category</h2>
              <button onClick={() => setIsEditOpen(false)}>✖</button>
            </div>

            <div className="p-6 space-y-4">
              <input
                type="text"
                placeholder="Category Name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#19A684]"
              />
              {/* <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Priority</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
              </select> */}
              <input type="number" value={priority} onChange={(e) => setPriority(e.target.value)}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#19A684]" />
            </div>

            <div className="p-4 flex justify-center gap-4">
              <button
                onClick={handleUpdate}
                className="bg-[#009688] text-white px-5 py-2 rounded hover:bg-[#015850]"
              >
                Update
              </button>
              <button
                onClick={() => setIsEditOpen(false)}
                className="bg-gray-200 px-5 py-2 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Delete Confirm Modal */}
      {isDeleteOpen && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-[350px]">
            <div className="bg-red-500 text-white px-4 py-3 flex justify-between items-center rounded-t-lg">
              <h2 className="text-lg font-bold">Delete Category</h2>
              <button onClick={() => setIsDeleteOpen(false)}>✖</button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-center text-gray-700">
                Are you sure you want to delete this category?
              </p>
            </div>

            <div className="p-4 flex justify-center gap-4">
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="bg-gray-200 px-5 py-2 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-500 text-white px-5 py-2 rounded hover:bg-red-600"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddCategory;