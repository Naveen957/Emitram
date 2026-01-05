import React, { useEffect, useState } from "react";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import instance from "../api/axios";
import { toast } from "react-toastify";

function Ratechart() {
    const [pdfUrl, setPdfUrl] = useState("");

    useEffect(() => {
        const fetchRateChart = async () => {
            try {
                // 👇 this will return the PDF as a file
                const res = await instance.get("/ratechart", {
                    responseType: "blob", // important for PDF
                });

                // Create a URL for the blob
                const fileURL = URL.createObjectURL(res.data);
                setPdfUrl(fileURL);
            } catch (err) {
                toast.error(err.response?.data?.message || err.message);
            }
        };

        fetchRateChart();
    }, []);

    const downloadRateChart = async () => {
        try {
            const res = await instance.get("/ratechart?download=true", {
                responseType: "blob",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
                },
            });

            // Create a temporary URL for the blob
            const url = window.URL.createObjectURL(res.data);

            // Create a temporary link and trigger download
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "ratechart.pdf");
            document.body.appendChild(link);
            link.click();
            link.remove();

            // Free memory
            window.URL.revokeObjectURL(url);
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };


    return (
        <div className="p-5 h-screen w-full">
            <h1 className="text-3xl font-semibold text-[#00BBA7] text-center">Rate Chart</h1>
            <hr className="text-[#00BBA7] mt-5" />

            <div className="text-[#00BBA7] text-center my-6">
                <p>
                    The rates mentioned in the chart below represent the average service
                    charges you can collect from customers for the services you provide.
                    For government services, these charges apply to transactions carried
                    out through citizen login portals of official government websites.
                    Please note that the charges may vary depending on the location and
                    recent updates.
                </p>
            </div>

            <div className="w-full max-w-5xl flex flex-col gap-4 bg-white mb-4 rounded-b-xl mt-4 mx-auto">
                <div className="w-full border border-gray-300 h-[490px] overflow-y-auto rounded-b-xl">
                    <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                        {pdfUrl ? <Viewer fileUrl={pdfUrl} /> : <p className="p-4">Loading PDF...</p>}
                    </Worker>
                </div>
            </div>

            {/* ✅ Center the button */}
            <div className="flex justify-center mt-4 mb-8">
                <button
                    onClick={downloadRateChart}
                    className="bg-[#00BBA7] text-white px-6  rounded-lg w-full sm:w-auto"
                >
                    Download
                </button>
            </div>

        </div>
    );
}

export default Ratechart;
