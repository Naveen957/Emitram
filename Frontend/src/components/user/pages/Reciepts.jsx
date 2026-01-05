import React, { useState, useEffect } from "react";
import instance from "../api/axios";
import { BsPrinterFill } from "react-icons/bs";
import { MdDelete } from "react-icons/md";
import { toast } from "react-toastify";


function Receipts() {
    const [name, setName] = useState("");
    const [mobile, setMobile] = useState("");
    const [rows, setRows] = useState([]);
    const [serviceName, setServiceName] = useState("");
    const [amount, setAmount] = useState("");

    const userId = localStorage.getItem("userId");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await instance.get(`/userserviceget/${userId}`);
                if (res.data.success) {
                    const data = res.data.data;
                    setName(data.customername);
                    setMobile(data.phone);
                }
            } catch (error) {
                toast.error(error.response?.data?.message || error.message);
            }
        };
        fetchData();
    }, [userId]);

    // Add service to rows
    const handleAdd = () => {
        if (!serviceName || !amount) return;
        setRows([...rows, { servicename: serviceName, amount: Number(amount) }]);
        setServiceName("");
        setAmount("");
    };

    // Remove service from rows
    const handleRemove = (index) => {
        setRows(rows.filter((_, i) => i !== index));
    };

    // Update a row
    const handleRowChange = (index, field, value) => {
        const newRows = [...rows];
        if (field === "amount") value = Number(value);
        newRows[index][field] = value;
        setRows(newRows);
    };

    // Calculate total
    const total =
        rows.reduce((sum, row) => sum + Number(row.amount || 0), 0) +
        (serviceName && amount ? Number(amount) : 0);

    const makeReciept = async () => {
        try {
            const allServices = [...rows];
            if (serviceName && amount) {
                allServices.push({ servicename: serviceName, amount: Number(amount) });
            }

            if (allServices.length === 0) {
                toast.warn("Add at least one service!");
                return;
            }

            // Request PDF blob from backend
            const res = await instance.post("/payments", {
                user: userId,
                customerName: name,
                phone: mobile,
                service: allServices
            }, { responseType: "blob" });

            // Create Blob and URL
            const blob = new Blob([res.data], { type: "application/pdf" });
            const url = window.URL.createObjectURL(blob);

            // Open PDF in new tab/window
            const pdfWindow = window.open(url);
            if (pdfWindow) {
                pdfWindow.onload = () => {
                    pdfWindow.focus();
                    pdfWindow.print();
                };
            } else {
                toast.info("Please allow popups to print the receipt.");
            }

            handleNew(); // reset form

        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };



    const handleNew = () => {
        setName("");
        setMobile("");
        setRows([]);
        setServiceName("");
        setAmount("");
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col  p-6 ">
            <div >
                <div className="bg-[#19A684] text-white text-center py-4 rounded-t-lg ">
                    <h1 className="text-2xl font-semibold">Generate Receipts</h1>
                </div>

                <div className="p-6 space-y-4 border border-gray-300">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Name:</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="mt-1 w-full px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Mobile:</label>
                            <input
                                type="text"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value)}
                                className="mt-1 w-full px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Service Name:</label>
                            <input
                                type="text"
                                value={serviceName}
                                onChange={(e) => setServiceName(e.target.value)}
                                className="mt-1 w-full px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#19A684]"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Amount:</label>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="mt-1 w-full px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#19A684]"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Total:</label>
                            <input
                                type="text"
                                value={total}
                                readOnly
                                className=" w-full px-3 py-2 border rounded-lg bg-gray-100"
                            />
                        </div>
                        <div className="flex gap-4 mt-5">
                            <button
                                onClick={handleAdd}
                                className="px-2  bg-[#19A684] text-white rounded-lg hover:bg-[#139d7d]"
                            >
                                + Add
                            </button>
                            <button
                                onClick={makeReciept}
                                className="px-2 py-2 bg-[#19A684] text-white rounded-lg hover:bg-[#139d7d]"
                            >
                                <span>
                                    <BsPrinterFill className="inline mr-1 mb-1" /> Print
                                </span>
                            </button>
                        </div>
                    </div>

                    {rows.length > 0 && (
                        <table className="w-full mt-4 border border-gray-300  overflow-hidden">
                            <thead>
                                <tr className="bg-gray-300">
                                    <th className="px-4 py-2">Service Name</th>
                                    <th className="px-4 py-2">Amount</th>
                                    <th className="px-4 py-2">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row, index) => (
                                    <tr key={index} className="border-t border-gray-300">
                                        <td className="px-4 py-2">
                                            <input
                                                type="text"
                                                value={row.servicename}
                                                onChange={(e) => handleRowChange(index, "servicename", e.target.value)}
                                                className="w-full bg-white border border-gray-300 px-2 py-1 rounded-lg"
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                value={row.amount}
                                                onChange={(e) => handleRowChange(index, "amount", e.target.value)}
                                                className="w-full bg-white border border-gray-300 px-2 py-1 rounded-lg"
                                            />
                                        </td>
                                        <td className="px-4 py-2 text-center">
                                            <button
                                                onClick={() => handleRemove(index)}
                                                className="px-2 py-1 bg-red-500 text-white rounded"
                                            >
                                                <MdDelete className="inline mb-1" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    <div className="flex justify-center">
                        <button
                            onClick={handleNew}
                            className="px-4 py-1 bg-sky-400 text-white rounded-lg hover:bg-sky-500"
                        >
                            New
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Receipts;
