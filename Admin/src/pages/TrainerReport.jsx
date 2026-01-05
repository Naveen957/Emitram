import React, { useEffect, useState, Fragment } from 'react'
import { ChevronDown, ListRestart, PercentDiamond, Star, UserRoundCheckIcon, UsersRound } from "lucide-react";
import api from '../api/axios'
import { Listbox, ListboxButton, ListboxOptions, ListboxOption, Transition } from '@headlessui/react'
import UserTable from '../components/UserTable';
import StaffContainer from '../components/StaffContainer';
import TransactionTable from '../components/TransactionTable';
import { toast } from 'react-toastify';
import StarRating from '../components/StarRatingProps';
import TrainingTable from '../components/TrainingTable';

const TrainerReport = () => {
    const [days, setDays] = useState("0");
    const [staff, setStaff] = useState([]);
    const [selectedBDO, setSelectedBDO] = useState(null);
    const [tab, setTab] = useState(1);
    const [starRate, setStarRate] = useState(5);

    const [status, setStatus] = useState({
        sessionCompleted: {
            count: 0,
            percentage: "100%"
        },
        customersTrained: {
            count: 0,
            percentage: "+0%"
        },
        totalPendings: {
            count: 0,
            percentage: "100%"
        },
        rating: {
            count: 0.0,
            percentage: "100%"
        },
    })

    useEffect(() => {
        fetchStaff();
    }, []);

    useEffect(() => {
        if (selectedBDO) {
            fetchStatus();
        }
    }, [selectedBDO, days])

    const fetchStatus = async () => {
        try {
            const response = await api.get("/staff/trainer-status", {
                params: { trainer: selectedBDO.userid, days: days === "0" ? undefined : days }
            });
            if (response.data.success) {
                setStatus(response.data.allStatus)
                if (days === "0") {
                    setStarRate(response.data?.allStatus?.rating?.count ?? 5)
                }
            }
        }
        catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    }

    const fetchStaff = async () => {
        try {
            const response = await api.get("/staff/getAll", {
                params: { role: "Trainer", status: "active" }
            });
            setStaff(response.data.staffs || []);
        }
        catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };

    const daysOptions = [
        { id: "0", label: "All" },
        { id: "30", label: "Last 30 days" },
        { id: "60", label: "Last 60 days" },
        { id: "90", label: "Last 90 days" },
        { id: "180", label: "Last 180 days" },
        { id: "365", label: "Last 365 days" },
    ];

    return (
        <div className="p-2 sm:p-4 min-h-screen bg-gray-50">
            <div className="p-2 sm:p-4">
                <h1 className="text-lg xs:text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
                    Trainer Report
                </h1>
                <p className="text-gray-600 font-medium text-sm xs:text-base sm:text-lg mt-2 sm:mt-4">
                    View Trainer Sessions Reports
                </p>
                <div className="flex flex-wrap justify-between items-center">
                    {/* Dropdowns */}
                    <div className="flex flex-wrap mt-5 gap-4">

                        {/* BDO Selection Dropdown */}
                        <div className="relative w-64">
                            <Listbox value={selectedBDO} onChange={setSelectedBDO}>
                                <div className="relative">
                                    <ListboxButton className="relative w-full cursor-pointer rounded-lg border border-gray-300 bg-white py-2.5 pl-3 pr-10 text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 sm:text-sm h-[49px]">
                                        {selectedBDO ? (
                                            <div className="flex items-center gap-2">
                                                <img
                                                    src={selectedBDO.profile_pic || "/images/profile_pic_placeholder.jpeg"}
                                                    alt={selectedBDO.name}
                                                    className="h-7 w-7 rounded-full object-cover"
                                                />
                                                <span className="truncate">{selectedBDO.name}</span>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">Select Trainer</span>
                                        )}
                                        <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                                            <ChevronDown className="h-4 w-4 text-gray-500" />
                                        </span>
                                    </ListboxButton>

                                    <Transition
                                        as={Fragment}
                                        leave="transition ease-in duration-100"
                                        leaveFrom="opacity-100"
                                        leaveTo="opacity-0"
                                    >
                                        <ListboxOptions
                                            className="absolute z-50 mt-2 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                                        >
                                            {staff.length > 0 ? (
                                                staff.map((person) => (
                                                    <ListboxOption
                                                        key={person._id}
                                                        value={person}
                                                        className={({ active }) =>
                                                            `relative cursor-pointer select-none py-2 pl-3 pr-4 rounded-lg mx-1 
                                                        ${active ? 'bg-green-100 text-green-900' : 'text-gray-700'}`
                                                        }
                                                    >
                                                        {({ selected }) => (
                                                            <div className="flex items-center gap-2">
                                                                <img
                                                                    src={person.profile_pic || "/images/profile_pic_placeholder.jpeg"}
                                                                    alt={person.name}
                                                                    className="h-6 w-6 rounded-full object-cover"
                                                                />
                                                                <span className={`${selected ? 'font-semibold text-green-700' : 'font-normal'}`}>
                                                                    {person.name}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </ListboxOption>
                                                ))
                                            ) : (
                                                <div className="px-3 py-2 text-gray-400 text-sm">No staff found</div>
                                            )}
                                        </ListboxOptions>
                                    </Transition>
                                </div>
                            </Listbox>
                        </div>

                        {/* Days Dropdown (Listbox version) */}
                        <div className="relative w-44">
                            <Listbox value={days} onChange={setDays}>
                                <div className="relative">
                                    <ListboxButton className="relative w-full cursor-pointer rounded-lg bg-[rgb(var(--brand-primary))] py-2.5 pl-4 pr-10 text-left shadow-md focus:outline-none focus:ring-2 focus:ring-[#0e6f56] sm:text-sm text-white font-medium h-[49px]">
                                        <span>
                                            {daysOptions.find(d => d.id === days)?.label}
                                        </span>
                                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                            <ChevronDown className="h-4 w-4 text-white" />
                                        </span>
                                    </ListboxButton>

                                    <Transition
                                        as={Fragment}
                                        leave="transition ease-in duration-100"
                                        leaveFrom="opacity-100"
                                        leaveTo="opacity-0"
                                    >
                                        <ListboxOptions
                                            className="absolute z-50 mt-2 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                                        >
                                            {daysOptions.map((option) => (
                                                <ListboxOption
                                                    key={option.id}
                                                    value={option.id}
                                                    className={({ active }) =>
                                                        `relative cursor-pointer select-none py-2 pl-4 pr-4 rounded-lg mx-1 
                                                    ${active ? 'bg-green-100 text-green-900' : 'text-gray-700'}`
                                                    }
                                                >
                                                    {({ selected }) => (
                                                        <span className={`${selected ? 'font-semibold text-[#19A684]' : 'font-normal'}`}>
                                                            {option.label}
                                                        </span>
                                                    )}
                                                </ListboxOption>
                                            ))}
                                        </ListboxOptions>
                                    </Transition>
                                </div>
                            </Listbox>
                        </div>

                        <button
                            onClick={() => {
                                setDays("0");
                                setSelectedBDO(null);
                            }}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                        >
                            <ListRestart className='text-shadow-black' />
                        </button>

                    </div>
                    <div className="flex flex-col items-center px-9">
                        <StarRating rating={starRate} />

                    </div>


                </div>

                <hr className="my-6 border-t border-gray-300 w-full" />

                <div className="w-full overflow-x-auto hide-scrollbar">
                    <div className="flex gap-4 w-max">
                        <StaffContainer title="Session Completed" count={status.sessionCompleted.count} subtitle="Hours completed " persentage={status.sessionCompleted.percentage} icon={UsersRound} />
                        <StaffContainer title="Customers Trained" count={status.customersTrained.count} subtitle="Customers Trained" persentage={status.customersTrained.percentage} icon={UserRoundCheckIcon} />
                        <StaffContainer title="Total Pendings" count={status.totalPendings.count} subtitle="Users are pending" persentage={""} icon={PercentDiamond} color='red' />
                        <div className="p-6 bg-[#FAFDFF] border-2 rounded-xl border-[#F2F3F5] flex flex-col gap-2">
                            <p className="text-gray-400 font-bold">Rating</p>
                            <div className="flex gap-1">
                                <div className="flex flex-col gap-2 min-w-[160px]">
                                    <div className="flex gap-3 items-center">
                                        {/* animated count */}
                                        <p className="text-gray-500 font-bold text-3xl">{status.rating.count}</p>
                                        <span
                                            className={`bg-green-100 p-2 text-sm font-semibold rounded-4xl text-green-600`}
                                        >
                                            {status.rating.percentage}
                                        </span>
                                    </div>
                                    <p className="text-gray-400 text-[12px]">Rate got from users</p>
                                </div>
                                <div
                                    className={`bg-green-100 rounded-md w-12 h-12 flex justify-center items-center`}
                                >
                                    <Star className={`text-green-600 w-6 h-6`} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                <hr className="my-6 border-t border-gray-300 w-full" />

                <div className="flex">
                    <button
                        onClick={() => setTab(1)}
                        className={`px-6 py-3 font-medium text-sm transition relative ${tab === 1
                            ? "text-[#19A684] "
                            : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        Trainings
                        {tab === 1 && (
                            <span className="absolute bottom-0 left-0 w-full h-[3px] bg-[rgb(var(--brand-primary))] rounded-t-md" />
                        )}
                    </button>
                    {/* <button
                        onClick={() => setTab(2)}
                        className={`px-6 py-3 font-medium text-sm transition relative ${tab === 2
                            ? "text-[#19A684] "
                            : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        Users
                        {tab === 2 && (
                            <span className="absolute bottom-0 left-0 w-full h-[3px] bg-[rgb(var(--brand-primary))]  rounded-t-md" />
                        )}
                    </button> */}
                </div>
                {selectedBDO && (days === "0" ?
                    <TrainingTable filter={{ trainer: selectedBDO.userid }} /> :
                    <TrainingTable filter={{ trainer: selectedBDO.userid, days: days }} />)}

                {/* {selectedBDO && (tab === 1 ? (days === "0" ?
                    <TrainingTable filter={{ trainer: selectedBDO.userid }} /> :
                    <TrainingTable filter={{ trainer: selectedBDO.userid, days: days }} />) 
                    : (days === "0" ?
                        <UserTable userfilter={{ role: "user", bdo: selectedBDO._id }} /> :
                        <UserTable userfilter={{ role: "user", bdo: selectedBDO._id, days: days }} />)

                )
                } */}

            </div>
        </div>
    );
};

export default TrainerReport;
