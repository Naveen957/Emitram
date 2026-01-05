import React, { useEffect, useState } from "react";
import {
    Eye,
    ShieldX,
    Pencil,
    MessageSquare,
    Key,
    Trash2,
    CheckCircle2,
    Clock,
} from "lucide-react";
import StarRating from "../components/StarRatingProps";
import api from "../api/axios"
import { Loading1 } from "../utils/Constants";
import Mypopup from "../utils/Mypopup";
import ViewFull from "./ViewFull";

const TrainingTable = ({ filter = {} }) => {
    const [search, setSearch] = useState("");
    const [openRow, setOpenRow] = useState(null);
    const [training, setTraining] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewAll, setViewAll] = useState(false);
    const [selected, setSelected] = useState(null)

    useEffect(() => {
        fetchTraining();
    }, [JSON.stringify(filter)]);


    const fetchTraining = async () => {
        setLoading(true)
        try {
            const res = await api.get("/training/getall", { params: filter });
            if (res.data.success) {
                setTraining(res.data.training)
            }
        }
        catch (err) {
            toast.error(err.response?.data?.message || "Error while fetching datas, try again");
        } finally {
            setLoading(false);
        }

    }

    // Filter training by search input (checks both user and trainer names)
    const filteredTraining = training.filter((tr) => {
        const userName = tr.user?.name?.toLowerCase() || "";
        const trainerName = tr.trainer?.name?.toLowerCase() || "";
        const query = search.toLowerCase();
        return userName.includes(query) || trainerName.includes(query);
    });


    return (
        <div className="">
            {/* Search + Reset */}
            <div className="flex items-center gap-2 ml-5 m-5 flex-wrap">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by User or Trainer"
                    className="px-3 py-2 border rounded-md w-64 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                    onClick={() => setSearch("")}
                    className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition"
                >
                    Reset
                </button>
            </div>

            {/* Table */}
            <div className="p-4">
                {loading ? <Loading1 /> :
                    <div className="shadow rounded-lg overflow-auto">
                        <table className="min-w-full bg-white">
                            {/* mb-[50px] */}
                            <thead>
                                <tr className="bg-[#19A684] text-white text-sm">
                                    <th className="p-3  text-left border-r">User Profile</th>
                                    <th className="p-3 text-left border-r">Trainer Profile</th>
                                    <th className="p-3 text-left border-r">Rating</th>
                                    <th className="p-4 text-left border-r">Feedback</th>
                                    <th className="p-3 text-left">Status</th>
                                    <th className="p-3 text-left"></th>
                                </tr>
                            </thead>
                            <tbody className="text-sm text-gray-700 ">
                                {filteredTraining.map((tr, i) => (
                                    <tr
                                        key={i}
                                        className="border-b border-b-gray-400 hover:bg-gray-50 transition-colors relative"
                                    >
                                        {/* Profile */}
                                        <td className="p-3">
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <img
                                                    src={tr.user?.profile_pic ?? "/images/profile_pic_placeholder.jpeg"}
                                                    alt={tr.user.name}
                                                    className="w-10 h-10 rounded-full object-cover border"
                                                />
                                                {tr.user?.name ?? ""}
                                            </div>
                                        </td>
                                        {/* Trainer Profile */}
                                        <td className="p-3">
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <img
                                                    src={tr.trainer?.profile_pic ?? "/images/profile_pic_placeholder.jpeg"}
                                                    alt={tr.trainer?.name ?? ""}
                                                    className="w-10 h-10 rounded-full object-cover border"
                                                />

                                                {/* Trainer Name */}
                                                {tr.trainer?.name ?? ""}
                                            </div>
                                        </td>
                                        {/* Rating */}
                                        <td className="p-3">
                                            <StarRating rating={tr.rate ?? 0} />
                                        </td>
                                        {/* Feedback */}
                                        <td className="p-3">{tr.feedback}</td>
                                        {/* Status */}
                                        <td className="p-3">
                                            {tr.status === "completed" ? (
                                                <span className="flex items-center gap-1 text-green-600 font-semibold">
                                                    <CheckCircle2 className="h-5 w-5" />
                                                    Completed
                                                </span>
                                            ) : tr.status === "pending" ? (
                                                <span className="flex items-center gap-1 text-orange-500 font-semibold">
                                                    <Clock className="h-5 w-5" />
                                                    Pending
                                                </span>
                                            ) : (
                                                <span className="text-gray-500">Unknown</span>
                                            )}
                                        </td>

                                        {/* Action menu */}
                                        <td className="p-3 relative">
                                            <button
                                                onClick={() => setOpenRow(openRow === i ? null : i)}
                                                className="p-2 rounded-full hover:bg-gray-100 transition"
                                            >
                                                ⋮
                                            </button>
                                            {openRow === i && (
                                                <div
                                                    className="absolute right-[50px] mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-300 py-2 z-50"
                                                    style={{ top: "0px", marginBottom: "1rem" }} // extra space below
                                                >
                                                    <button onClick={() => { setViewAll(true); setSelected(tr); setOpenRow(null) }} className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-100">
                                                        <Eye className="w-4 h-4 text-blue-500" /> View Schedules
                                                    </button>
                                                    {/* <button className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-100">
                                                        <Pencil className="w-4 h-4 text-green-500" /> Edit Details
                                                    </button> */}
                                                </div>
                                            )}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>}
            </div>
            {viewAll && selected && (
                <Mypopup onClose={() => { setViewAll(false); setSelected(null) }} title={"🗓️ View Full Schedule"} child={<ViewFull itemId={selected._id} />} />
            )}
        </div>
    );
};

export default TrainingTable;
