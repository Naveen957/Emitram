import React, { useEffect, useState, Fragment } from 'react'
import { ChevronDown, IndianRupee, ListRestart, UserRoundCheck, UserRoundCheckIcon, UsersRound, UsersRoundIcon } from "lucide-react";
import api from '../api/axios'
import { Listbox, ListboxButton, ListboxOptions, ListboxOption, Transition } from '@headlessui/react'
import UserTable from '../components/UserTable';
import StaffContainer from '../components/StaffContainer';
import TransactionTable from '../components/TransactionTable';
import { toast } from 'react-toastify';

const SalesReport = () => {
    const [days, setDays] = useState("0");
    const [staff, setStaff] = useState([]);
    const [selectedBDO, setSelectedBDO] = useState(null);
    const [tab, setTab] = useState(1);

    const [status, setStatus] = useState({
        newFranchise: {
            count: 0,
            percentage: "100%"
        },
        awaitingApproval: {
            count: 0,
            percentage: "+0%"
        },
        totalRevenue: {
            count: 0,
            percentage: "100%"
        },
        momRevenue: {
            count: 0,
            percentage: "100%"
        },
        renewal: {
            count: 0,
            percentage: "100%"
        }
    })

    useEffect(() => {
        fetchStaff();
    }, []);

    useEffect(() => {
        if (selectedBDO) {
            fetchStatus();
        }
    }, [selectedBDO])

    const fetchStatus = async () => {
        try {
            const response = await api.get("/staff/bdo-stats", {
                params: { bdo: selectedBDO.userid, days: days === "0" ? undefined : days }
            });
            if (response.data.success) {
                setStatus(response.data.stats)
            }
        }
        catch (err) {
        toast.error(err.response?.data?.message || err.message);
        }
    }
    const downloadReport = async (bdoId, days) => {
        toast.info("Downloading....Please wait")
        let params = days === undefined ? `bdo=${bdoId}` : `bdo=${bdoId}&days=${days}`
        try {
            const response = await api.get(
                `/staff/bdo-sales-report?${params}`,
                {
                    responseType: "blob", // 👈 important (PDF is binary)
                }
            );

            // Create a blob from the PDF stream
            const file = new Blob([response.data], { type: "application/pdf" });

            // Create download link
            const fileURL = URL.createObjectURL(file);
            const link = document.createElement("a");
            link.href = fileURL;
            link.download = "bdo-sales-report.pdf";
            link.click();
        } catch (err) {
            toast.error("Failed to download report");
        }
    };

    const fetchStaff = async () => {
        try {
            const response = await api.get("/staff/getAll", {
                params: { status: "active" }
            });

            const filtered = (response.data.staffs || []).filter(
                s =>
                    s.designation_role?.toLowerCase() === "staff" 
            );

            setStaff(filtered);
        } catch (err) {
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
                    BDO / BDM Sales Report
                </h1>
                <p className="text-gray-600 font-medium text-sm xs:text-base sm:text-lg mt-2 sm:mt-4">
                    View BDO Sales Reports
                </p>
                <div className="flex flex-wrap justify-between">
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
                                            <span className="text-gray-400">Select BDO</span>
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
                                                        key={person.userid}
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

                    {selectedBDO && (<div className="mt-6">
                        <button onClick={() => downloadReport(selectedBDO.userid, days === "0" ? undefined : days)} className='bg-[rgb(var(--brand-primary))] p-3 text-white rounded-lg font-medium'>
                            Download
                        </button>
                    </div>)}
                </div>

                <hr className="my-6 border-t border-gray-300 w-full" />

                <div className="w-full overflow-x-auto hide-scrollbar">
                    <div className="flex gap-4 w-max">
                        <StaffContainer title="Number of New Franchise" count={status.newFranchise.count} subtitle="Users increased by this bdo" persentage={status.newFranchise.percentage} icon={UsersRound} />
                        <StaffContainer title="Awaiting Approval" count={status.awaitingApproval.count} subtitle="New user registrations" persentage={status.awaitingApproval.percentage} icon={UserRoundCheckIcon} />
                        <StaffContainer title="Total Revenue" count={status.totalRevenue.count} subtitle="Users increased by this bdo" persentage={status.totalRevenue.percentage} icon={IndianRupee} />
                        <StaffContainer title="MOM Revenue" count={status.momRevenue.count} subtitle="Last Month vs This Month Revenue" persentage={status.momRevenue.percentage} icon={IndianRupee} />
                        <StaffContainer title="Renewal" count={status.renewal.count} subtitle="Renewed franchises" persentage={status.renewal.percentage} icon={UsersRoundIcon} />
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
                        Transactions
                        {tab === 1 && (
                            <span className="absolute bottom-0 left-0 w-full h-[3px] bg-[rgb(var(--brand-primary))] rounded-t-md" />
                        )}
                    </button>
                    <button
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
                    </button>
                </div>

                {selectedBDO && (tab === 1 ? (days === "0" ?
                    <TransactionTable filter={{ bdo: selectedBDO.userid }} /> :
                    <TransactionTable filter={{ bdo: selectedBDO.userid, days: days }} />) : (days === "0" ?
                        <UserTable userfilter={{ role: "user", bdo: selectedBDO.userid }} /> :
                        <UserTable userfilter={{ role: "user", bdo: selectedBDO.userid, days: days }} />)

                )
                }

            </div>
        </div>
    );
};

export default SalesReport;
