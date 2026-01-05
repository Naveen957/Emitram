import React, { useState } from "react";
import api from "../api/axios"; // Your axios setup
import { toast } from "react-toastify";
import ClipLoader from "react-spinners/ClipLoader";

const Importform = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [response, setResponse] = useState(null)
    const [loading, setLoading] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.name.endsWith(".csv")) {
            setSelectedFile(file);
        } else {
            toast.error("Please select a valid CSV file");
            setSelectedFile(null);
        }
    };


    const handleImport = async () => {
        if (!selectedFile) {
            toast.error("Please select a CSV file first");
            return;
        }

        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            setLoading(true)
            toast.info("Processing... Please wait.");
            const response = await api.post("/user/import-csv", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (response.data.success) {
                setResponse(response.data);
                toast.success("CSV imported successfully!");

                if (response.data.errorCsv) {
                    const blob = new Blob([response.data.errorCsv], { type: "text/csv" });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "error.csv";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                }

                setSelectedFile(null); // Clear file after successful import
            } else {
                toast.error("Import failed");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Import failed");
        } finally {
            setLoading(false)
        }
    };
    const handleErrorCsv = () => {
        if (response.errorCsv) {
            const blob = new Blob([response.errorCsv], { type: "text/csv" });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "error.csv";
            document.body.appendChild(a);
            a.click();
            a.remove();
        }
    }

    return (
        <>
            {/* Instructions */}
            <p className="text-sm text-gray-600 mb-6 text-center">
                Import CSV of Customers and enroll them into eMithram. <br />
                <a
                    href="/dummy.csv"
                    download="dummy.csv"
                    className="text-[rgb(var(--brand-primary))] underline"
                >
                    Click here
                </a>{" "}

                to download sample CSV before uploading. <br />
                Please read instructions carefully before uploading.
            </p>

            {/* Upload Section */}
            <div className="flex justify-center mb-8 items-center gap-4 flex-wrap">
                <label
                    htmlFor="csvUpload"
                    className="px-6 py-2 rounded-md bg-gray-200 text-gray-700 cursor-pointer hover:bg-gray-300 transition"
                >
                    Select CSV
                </label>
                <input
                    type="file"
                    id="csvUpload"
                    accept=".csv"
                    className="hidden"
                    onChange={handleFileChange}
                />

                {/* Show Selected File Name */}
                {selectedFile && (<span className="text-sm text-gray-700">
                    Selected file:{" "}
                    <span className="font-medium text-gray-900">
                        {selectedFile ? selectedFile.name : "No file selected"}
                    </span>
                </span>)}

                {loading ? <button
                    type="button"
                    onClick={() => { }}
                    className="px-6 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700"
                >
                    <div className="flex items-center justify-center w-5">
                        <ClipLoader color="#FFFFFF" size={20} />
                    </div>
                </button> : <button
                    type="button"
                    onClick={handleImport}
                    className="px-6 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700"
                >
                    Import
                </button>
                }

            </div>
            {response && (
                <div className="mt-4 p-4 bg-gray-100 rounded flex flex-col justify-center items-center gap-1.5">
                    <p className="text-green-600">Inserted Users: {response.inserted}</p>
                    <p className="text-red-600">Failed Rows: {response.failed}</p>
                    {response.errorCsv && (<button
                        type="button"
                        onClick={handleErrorCsv}
                        className="px-6 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700"
                    >
                        Download Error CSV
                    </button>)}
                </div>
            )}
        </>
    );
};

export default Importform;
