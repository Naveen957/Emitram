import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../utils/calendar.css"; // 👈 your custom overrides
import { FaWhatsapp, FaRegClock, FaGlobe } from 'react-icons/fa';
import CircularProgress from "../utils/CircularProgress";
import api from '../api/axios'
import { toast, ToastContainer } from "react-toastify";
import { Loading1 } from "../utils/Constants";
import { useNavigate } from "react-router-dom";

const TrainingSchedule = () => {
    const navigate = useNavigate();
    let today = new Date()
    const [date, setDate] = useState(() => {
        const today = new Date();
        today.setDate(today.getDate() + 1); // Add 1 day
        return today;
    });
    const [selectedTime, setSelectedTime] = useState({});
    const [training, setTraining] = useState(null);
    const [schedules, setSchedules] = useState([]);
    const [mainLoading, setMainLoading] = useState(true)
    const [timeLoading, setTimeLoading] = useState(true)
    const [process, setProcess] = useState(0)
    const [booked, setBooked] = useState(false)
    const [tab, setTab] = useState(1)
    const [dayName, setDayName] = useState("");

    const handleDateChange = (selectedDate) => {
        setDate(selectedDate);

        const name = selectedDate.toLocaleDateString("en-US", { weekday: "long" });
        setDayName(name);
    };


    const times = [
        { value: "10:00", title: "10:00 AM" },
        { value: "11:00", title: "11:00 AM" },
        { value: "12:00", title: "12:00 PM" },
        { value: "1:30", title: "1:30 PM" },
        { value: "2:30", title: "2:30 PM" },
        { value: "3:30", title: "3:30 PM" },
        { value: "4:30", title: "4:30 PM" },
        { value: "5:30", title: "5:30 PM" },
    ]

    useEffect(() => {
        if (tab === 2) fetchTraining()
    }, [tab])
    useEffect(() => {
        if (training) {
            setSelectedTime({})
            fetchSchedules()
        }
    }, [training, date])

    const fetchTraining = async () => {
        setMainLoading(true)
        try {
            const res = await api.get('/training/')
            if (res.data.success) {
                setTraining(res.data.training)
                setProcess(res.data.processCount)
            }
        }
        catch (err) {
            toast.error("Error while fetching dates try again")
        }
        finally {
            setMainLoading(false)
        }
    }

    const fetchSchedules = async () => {
        setTimeLoading(true);
        try {
            const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
            const res = await api.get('/training/schedule', {
                params: {
                    trainer: training?.trainer?._id || undefined,
                    date: formattedDate,  // "2025-09-12"
                }
            });

            if (res.data.success) {
                setSchedules(res.data.schedules);
                setBooked(res.data.schedules.some(obj => (obj.trainingId === training?._id && obj.trainer === training?.trainer?._id)))
            }
        }
        catch (err) {
            toast.error("Error while fetching dates, try again");
        } finally {
            setTimeLoading(false);
        }
    };

    const handleBooking = async () => {
        if (Object.keys(selectedTime).length === 0 && selectedTime.constructor === Object) {
            toast.warn("Please select a time slot")
            return
        }
        try {
            toast.info("Loading please wait..")
            const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
            const res = await api.post(`/training/schedule/${training?._id}`, {
                date: formattedDate,
                timeSlot: selectedTime.value
            });
            if (res.data.success) {
                setProcess(process + 1)
                toast.success("Scheduled successfully")
                fetchSchedules()
            }
        }
        catch (error) {
            toast.error(error.response?.data?.message || "Error while booking, try again");
        } finally {
            setSelectedTime({})
        }
    }

    const handleNext = async () => {
        setMainLoading(true)
        try {
            const res = await api.post('/training/')
            if (res.data.success) {
                setTab(2)
            }
        }
        catch (error) {
            toast.error("Error while selecting trainer, try again");
        }
    }
    const handleSubmit = async () => {
        setMainLoading(true)
        if (process < 10) {
            setMainLoading(false)
            toast.warn("Please select 10 slots")
            return
        }
        try {
            const res = await api.put('/training/user/schedule-status/')
            if (res.data.success) {
                setTab(3)  
            }
        }
        catch (error) {
            toast.error("Error while submitting, try again");
        } finally {

        }
    }
    return (
        <>
            {tab === 1 ?
                (<div className="min-h-screen flex-col flex items-center justify-center bg-gray-100 px-[20px]">

                    <div className="max-w-md mx-auto bg-white shadow-lg rounded-xl p-6 flex flex-col items-center text-center space-y-4 sm:p-8">
                        <div className="flex justify-center items-center">
                            <img src="/emithramtlogo.webp" className="w-[300px] mb-4 max-sm:w-[200px]" alt="" />
                        </div>
                        <img src="/schedule.png" alt="Schedule" className="w-32 h-32 object-contain" />
                        <h1 className="text-2xl font-bold text-gray-800">Schedule Your Training</h1>
                        <p className="text-gray-600 text-sm sm:text-base">
                            "You can't expect people to do something well if they were never shown
                            how to do it right."
                        </p>
                        <button
                            onClick={handleNext}
                            className="cursor-pointer bg-gradient-to-r from-[#19A684] to-teal-600 text-white px-6 py-2 rounded-lg hover:from-teal-500 hover:to-teal-700 transition">
                            Schedule Training
                        </button>
                    </div>
                </div>
                )
                :tab === 2 ? (mainLoading ? (
                    <div className="w-full h-screen flex justify-center items-center">
                        <Loading1 />
                    </div>
                ) : (<div className="px-[100px] py-10 max-xl:p-[40px] max-lg:p-[30px] max-sm:p-1">
                    <div className="flex justify-center items-center">
                        <img src="/emithramtlogo.webp" className="w-[300px] mb-4 max-sm:w-[200px]" alt="" />
                    </div>
                    <div className=" p-[30px] border-t-[5px] border-t-teal-500 max-xl:p-[20px]">
                        <div className="flex justify-between">
                            <div></div>
                            <h5 className="text-teal-500 font-semibold text-3xl">Schedule Your Training</h5>
                            <p onClick={()=>{navigate('/user')}} className="text-gray-300 cursor-pointer">skip</p>
                        </div>
                        <div className="grid grid-cols-3 p-[30px] max-[480px]:p-[25px] gap-10 max-lg:grid-cols-2 max-lg:gap-5 max-md:grid-cols-1">
                            <div className="flex flex-col bg-[#19A684] relative rounded-4xl mt-[90px] max-lg:col-span-2 max-md:col-span-1">
                                <div className="absolute w-full flex justify-center items-center  top-[-55px]" >
                                    <div className="flex flex-col w-[80%] bg-gray-100 justify-center items-center rounded-2xl p-4 pt-8">
                                        <img src={
                                            training?.trainer?.profile_pic ??
                                            "data:image/png;base64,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"
                                        } className="w-[60px] h-[60px] rounded-[50%] absolute top-[-30px]"
                                            alt={training?.trainer?.name ?? ""}
                                        />
                                        <div className="text-yellow-400 text-xl">
                                            ★★★★☆
                                        </div>
                                        <p className="max-[450px]:text-[13px]">👋 Hi, I’m <span className="text-teal-600 font-bold">{training?.trainer?.name ?? "Your Trainer"}</span></p>
                                        <p className="max-[450px]:text-[13px]">Your Technical Training</p>
                                        <p className="max-[450px]:text-[13px]">Officer</p>
                                        <hr className="border-t-[2px] border-[#19A684] my-2 w-full" />
                                        <p className="flex gap-1.5 items-center justify-center">
                                            <FaWhatsapp className="text-green-500 text-3xl hover:text-green-600 max-[450px]:text-lg" />
                                            +91 {training?.trainer?.mobile ?? "1234567890"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col justify-center items-center">
                                    <div className="flex gap-2.5 flex-col text-white p-[20px] mt-[150px] ">
                                        <h2 className="font-semibold text-xl">Product Training</h2>
                                        <span className="flex gap-3 items-center">
                                            <FaRegClock className="text-3xl" />
                                            <div className="flex flex-col">
                                                <span className="m-0">1hr/day</span>
                                                <span className="text-[8px]">Duration</span>
                                            </div>
                                        </span>
                                        <span className="flex gap-3 items-center">
                                            <img
                                                src="/anydesk.svg"
                                                alt="AnyDesk"
                                                className="w-8 h-8"
                                            />
                                            <div className="flex flex-col">
                                                <span className="m-0">Anydesk</span>
                                                <span className="text-[8px]">Remote Desktop Tool</span>
                                            </div>
                                        </span>
                                        <span className="flex gap-3 items-center">
                                            <FaGlobe className="text-3xl" />
                                            <div className="flex flex-col">
                                                <span className="m-0">Asia/Kolkata</span>
                                                <span className="text-[8px]">Time Zone</span>
                                            </div>
                                        </span>
                                        <div className="h-[30px]"></div>

                                    </div>
                                </div>

                            </div>
                            <div className="flex flex-col justify-center items-center h-full">
                                {/* <h3 className="text-lg font-semibold mb-4">Pick Training Date</h3> */}
                                <Calendar className="big-calendar" onChange={handleDateChange} value={date} locale="en-US" showNeighboringMonth={false} />
                                {/* <p className="mt-4">Selected Date: {date.toDateString()}</p>
                        <p className="mt-4">
                            Selected Date: {date.toLocaleDateString("en-CA").replace(/-/g, "/")}
                        </p> */}
                                <div className="flex flex-col rounded-2xl border-gray-300 border-1 p-5 text-[12px] text-gray-500 mt-3">
                                    <p>Online Training Instructions ✅</p>
                                    <ol className="list-decimal ml-4">
                                        <li>Please download <span className="text-teal-600 font-semibold">Ultraviewer </span>
                                            or <span className="text-teal-600 font-semibold">Anydesk </span>
                                            before the training session.</li>
                                        <li>Ensure your system is connected to a stable internet connection.</li>
                                        <li>If you wish to reschedule the training, kindly coordinate with the trainer in advance</li>
                                    </ol>
                                </div>
                            </div>
                            <div className="flex flex-col space-y-4 py-4 px-8 max-sm:px-4 bg-gray-100 rounded-lg justify-between">
                                <div className="flex flex-col gap-5 justify-center">
                                    <div className="flex flex-wrap gap-3 items-center">
                                        <CircularProgress totalSteps={10} completedSteps={process} />
                                        <div className="text-xl text-gray-500 font-bold">Selected
                                            <p className="text-sm font-light">Please select remaining</p>
                                        </div>
                                    </div>
                                    <h3 className="text-lg font-semibold">Select Time</h3>
                                    {process >= 10 ? <div className="text-gray-500">
                                        <p>Your selection is completed </p>
                                        <p>Please submit the form and go to user dashboard</p>
                                    </div> :
                                        date <= today ?
                                            <div className="text-gray-500">
                                                <p>The date is passed </p>
                                                <p>Please select upcoming dates</p>
                                            </div> :
                                            dayName === "Sunday" ? <div className="text-gray-500">
                                                <p>The day is Sunday </p>
                                                <p>Please select Other dates</p>
                                            </div> : timeLoading ?
                                                <div className="w-full flex justify-center items-center ">
                                                    <Loading1 />
                                                </div>
                                                :
                                                <div className="grid grid-cols-3 gap-3">
                                                    {times.map((time) => {
                                                        const exists = schedules.some(obj => obj.timeSlot === time.value);
                                                        let style;
                                                        if (booked) {
                                                            if (schedules.some(obj => (obj.timeSlot === time.value && obj.trainingId === training._id))) style = "bg-teal-600 text-white"
                                                            else style = "bg-gray-50 text-gray-400"
                                                        }
                                                        else {
                                                            if (exists) style = "bg-gray-50 text-gray-400"
                                                            else if (selectedTime.value === time.value) style = "bg-teal-600 text-white "
                                                            else style = "bg-white text-gray-800"
                                                        }
                                                        return (
                                                            <button
                                                                key={time.value}
                                                                onClick={booked ? null : exists ? () => toast.warn("Slot is not available") : () => setSelectedTime(time)}
                                                                className={`px-4 py-2 rounded-[20px] text-sm shadow-sm ${style}`}>
                                                                {time.title}
                                                            </button>
                                                        )
                                                    })}
                                                </div>}


                                    {/* 
                            {selectedTime && (
                                <p className="mt-4 text-gray-700">
                                    Selected Time: <span className="font-medium">{selectedTime.title}</span>
                                </p>
                            )}
                            <p className="mt-4">
                                Selected Date: {date.toLocaleDateString("en-CA").replace(/-/g, "/")}
                            </p> */}
                                </div>
                                <button
                                    onClick={handleBooking}
                                    className={`${(Object.keys(selectedTime).length === 0 && selectedTime.constructor === Object)
                                        ? "bg-gray-200 text-gray-500 font-semibold" :
                                        "bg-[#19A684] text-white font-bold"} p-2  rounded-md w-full`}>
                                    BOOK SLOT
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center gap-3.5">
                            <button onClick={() => setTab(1)} className="cursor-pointer px-4 py-3 rounded-[30px] bg-gray-300 text-white font-semibold w-[150px]">
                                &lt;&nbsp;  Back
                            </button>
                            <button onClick={handleSubmit} className="cursor-pointer px-4 py-3 rounded-[30px] bg-[#19A684] text-white font-semibold w-[150px]">
                                Submit&nbsp; &gt;
                            </button>
                        </div>
                    </div>

                    <ToastContainer />
                </div>)):(<div className="min-h-screen flex-col flex items-center justify-center bg-gray-100 px-[20px]">

                <div className="max-w-md mx-auto bg-white shadow-lg rounded-xl p-6 flex flex-col items-center text-center space-y-4 sm:p-8">
                    <div className="flex justify-center items-center">
                        <img src="/emithramtlogo.webp" className="w-[300px] mb-4 max-sm:w-[200px]" alt="" />
                    </div>
                    <img src="/schedule_complete.png" alt="Schedule" className="w-32 h-32 object-contain" />
                    <h1 className="text-2xl font-bold text-gray-800">Your Training Scheduling is completed  </h1>
                    <p className="text-gray-600 text-sm sm:text-base">
                        "Thank you! You’re all set. Our team will reach out to you shortly."
                    </p>
                    <button
                        onClick={()=>navigate('/user')}
                        className="cursor-pointer bg-gradient-to-r from-[#19A684] to-teal-600 text-white px-6 py-2 rounded-lg hover:from-teal-500 hover:to-teal-700 transition">
                        Go To User Dashboard
                    </button>
                </div>
            </div>
                )}
        </>


    );
};

export default TrainingSchedule;
