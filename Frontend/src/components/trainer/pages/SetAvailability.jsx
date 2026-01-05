import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';
import api from '../../user/api/axios'
import Calendar from 'react-calendar';
import "react-calendar/dist/Calendar.css";
import "../../user/utils/calendar.css";
import ClipLoader from 'react-spinners/ClipLoader';
import { Coffee, X } from "lucide-react";
import Switch from 'react-switch';
import { Loading1 } from '../../user/utils/Constants';
import Reschedule from '../components/Reschedule';
import Mypopup from '../components/Mypopup';

const SetAvailabilty = () => {
  const [date, setDate] = useState(new Date());
  const [dayName, setDayName] = useState("");
  const [timeLoading, setTimeLoading] = useState(true)
  const [schedules, setSchedules] = useState([]);
  const [selectedTime, setSelectedTime] = useState({});
  const [process, setProcess] = useState(0);
  const [checked, setChecked] = useState(false);
  const [button, setButton] = useState('unavailable');
  const [details, setDetails] = useState();
  const [smallLoading, setSmallLoading] = useState(false)
  const [rescheduleModal, setRescheduleModal] = useState(false)

  const today = new Date();
  today.setDate(today.getDate() - 1);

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
    if (date) {
      setSelectedTime({})
      fetchSchedules()
    }
  }, [date])

  useEffect(() => {
    if (selectedTime && schedules.some((obj) => (obj.timeSlot === selectedTime?.value && obj.status !== "dummy"))) {
      const obj = schedules.find((t) => t.timeSlot === selectedTime.value)
      fetchData(obj._id)
    }
  }, [selectedTime])

  const handleDateChange = (selectedDate) => {
    setDate(selectedDate);

    const name = selectedDate.toLocaleDateString("en-US", { weekday: "long" });
    setDayName(name);
  };

  const fetchSchedules = async () => {
    setTimeLoading(true);
    try {
      const userId = localStorage.getItem("userId")
      const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
      const res = await api.get('/training/schedule', {
        params: {
          trainer: userId || undefined,
          date: formattedDate,  // "2025-09-12"
        }
      });

      if (res.data.success) {
        setSchedules(res.data.schedules);
        setProcess(8 - (res.data?.schedules?.length || 0))

        // set switch state without triggering API
        const allDummy = res.data.schedules.length >= 8 && res.data.schedules.every(obj => obj.status === "dummy");
        setChecked(allDummy);
      }
    }
    catch (err) {
      toast.error("Error while fetching dates, try again");
    } finally {
      setTimeLoading(false);
    }
  };

  const markUnavailable = async () => {
    if (Object.keys(selectedTime).length === 0 && selectedTime.constructor === Object) {
      toast.warn("Please select a time slot")
      return
    }
    try {
      toast.info("Loading please wait..")
      const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
      const res = await api.post(`/training/schedule-dummy`, {
        date: formattedDate,
        timeSlot: selectedTime.value
      });
      if (res.data.success) {
        toast.success("Marked successfully")
        fetchSchedules()
      }
    }
    catch (error) {
      toast.error(error.response?.data?.message || "Error while booking, try again");
    } finally {
      setSelectedTime({})
    }
  }

  const markAvailable = async () => {
    if (Object.keys(selectedTime).length === 0 && selectedTime.constructor === Object) {
      toast.warn("Please select a time slot")
      return
    }
    try {
      toast.info("Loading please wait..")
      const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
      const res = await api.delete(`/training/schedule-dummy`, {
        data: {
          date: formattedDate,
          timeSlot: selectedTime.value
        }
      });
      if (res.data.success) {
        toast.success("Marked as availbale")
        fetchSchedules()
      }
    }
    catch (error) {
      toast.error(error.response?.data?.message || "Error while booking, try again");
    } finally {
      setSelectedTime({})
    }
  }
  const handleSwitchChange = async (value) => {
    if (schedules.some(obj => obj.status !== "dummy")) {
      toast.warn("There is scheduled slot present")
      toast.warn("Please make reschedule it or mark one by one")
      return
    }
    setChecked(value); // update UI immediately
    try {
      const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
      toast.info("Loading please wait...");

      const res = await api.put(`/training/trainer/markLeave`, {
        checked: value,
        date: formattedDate
      });

      if (res.data.success) {
        toast.success("Leave status updated successfully");
        fetchSchedules();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating leave status");
      // rollback UI if API fails
      setChecked(!value);
    }
  }
  const fetchData = async (id) => {
    try {
      setSmallLoading(true)
      const res = await api.get(`/training/schedule/${id}`)
      if (res.data.success) {
        setDetails(res.data.schedule)
      }
    }
    catch (err) {
      toast.error("Error while fetching dates, try again");
    } finally {
      setSmallLoading(false);
    }
  }

  return (
    <div className="px-[30px] mt-[20px]">
      <div className="flex flex-col gap-2">
        <h5 className="text-teal-500 font-semibold text-3xl">Trainer Availability</h5>
        <p className="text-gray-500">Set your availibility and manage your training sessions</p>
        <div className="grid grid-cols-3 p-[30px] max-[480px]:p-[25px] gap-10 max-lg:grid-cols-2 max-lg:gap-5 max-md:grid-cols-1">

          <div className="flex flex-col justify-center items-center h-full max-lg:col-span-2 max-md:col-span-1">
            <Calendar className="big-calendar" onChange={handleDateChange} value={date} locale="en-US" showNeighboringMonth={false} />
            <div className="flex gap-5 flex-wrap justify-center w-full mt-5">
              <div className="flex  justify-center items-center gap-1">
                <span className='bg-red-500 h-1 w-1 rounded-[50%]'></span>
                <p className='text-gray-600 text-[12px]'>Unavailable slots</p>
              </div>
              <div className="flex  justify-center items-center gap-1">
                <span className='bg-green-500 h-1 w-1 rounded-[50%]'></span>
                <p className='text-gray-600 text-[12px]'>Scheduled slots</p>
              </div>
              <div className="flex  justify-center items-center gap-2">
                <span className='bg-white h-1 w-1 rounded-[50%] border-1'></span>
                <p className='text-gray-600 text-[12px]'>Available slots</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col space-y-4 py-4 px-8 max-sm:px-4 bg-gray-100 rounded-lg justify-between min-h-[400px]">
            {date < today ?
              <div className="text-gray-500 min-h-[150px]">
                <p>The date is passed </p>
                <p>Please select upcoming dates</p>
              </div> :
              dayName === "Sunday" ? <div className="text-gray-500 min-h-[150px]">
                <p>The day is Sunday </p>
                <p>Please select Other dates</p>
              </div> :
                timeLoading ?
                  <div className="flex items-center justify-center h-full">
                    <ClipLoader color="#19A684" size={50} />
                  </div>

                  :
                  <div className="flex flex-col gap-5 justify-center">
                    <div className="flex border-2 justify-between border-red-400 bg-red-50 p-4 text-red-400">
                      <div className="flex gap-3 justify-center items-center">
                        <Coffee className="h-7 w-7 text-red-400" />
                        <div className="flex-col">
                          <p className='font-bold'>On Leave</p>
                          <p className='text-[12px]'>Mark entire day as unavailable</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          disabled={timeLoading}
                          onChange={(value) => handleSwitchChange(value)}
                          checked={checked}
                          onColor="#22c55e"
                          offColor="#d1d5db"
                          checkedIcon={false}
                          uncheckedIcon={false}
                          height={20}
                          width={40}
                          handleDiameter={18}
                        />

                      </div>
                    </div>
                    <h3 className="text-lg font-semibold">Select Time</h3>
                    <div className="grid grid-cols-3 gap-3 min-h-[140px]">
                      {times.map((time) => {
                        const exists = schedules.some(obj => obj.timeSlot === time.value);
                        const dummy = schedules.some(obj => (obj.timeSlot === time.value && obj.status === "dummy"))
                        let style = "bg-gray-50 text-gray-400";
                        if (selectedTime.value === time.value) style = "bg-teal-600 text-white "
                        else if (exists) {
                          style = " bg-gradient-to-r from-green-400 to-green-500 text-white"
                          if (dummy) {
                            style = " bg-gradient-to-r from-red-400 to-red-500 text-white"
                          }
                        }
                        else style = "bg-white text-gray-800"
                        return (
                          <button
                            key={time.value}
                            onClick={() => {
                              if (!smallLoading) {
                                setSelectedTime(time);
                                if (dummy) setButton("available");
                                else if (exists) setButton("reschedule")
                                else setButton("unavailable")
                              }
                              else toast.warn("Please wait...")
                            }}
                            className={`px-4 py-2 rounded-[20px] text-sm shadow-sm ${style}`}>
                            {time.title}
                          </button>
                        )
                      })}
                    </div>

                  </div>}
            <div className="h-2"></div>
            {button === "available" ? (<button
              onClick={markAvailable}
              className={`${((Object.keys(selectedTime).length === 0 && selectedTime.constructor === Object))
                ? "bg-gray-200 text-gray-500 font-semibold" :
                "bg-green-400 text-white font-bold"} p-2  rounded-md w-full`}>
              MARK AVAILABALE
            </button>)
              : button === "reschedule" ?
                (<button
                  onClick={() => {smallLoading?toast.warn("Please wait"): setRescheduleModal(true) }}
                  className={`${((Object.keys(selectedTime).length === 0 && selectedTime.constructor === Object))
                    ? "bg-gray-200 text-gray-500 font-semibold" :
                    "bg-yellow-400 text-white font-bold"} p-2  rounded-md w-full`}>
                  RESCHEDULE
                </button>)
                :
                (<button
                  onClick={markUnavailable}
                  className={`${((Object.keys(selectedTime).length === 0 && selectedTime.constructor === Object))
                    ? "bg-gray-200 text-gray-500 font-semibold" :
                    "bg-red-400 text-white font-bold"} p-2  rounded-md w-full`}>
                  MARK UNAVAILABALE
                </button>)}
          </div>
          <div className="flex justify-center items-center px-3 max-md-px-2 max-sm:px-0">
            {smallLoading ? <Loading1 /> :
              (details) &&
              (<div className="flex flex-col bg-[#25C1A3] relative rounded-4xl w-full my-5 h-fit justify-center">
                <div className="absolute flex w-full justify-center items-center top-[-40px]">
                  <div className="p-2 bg-white rounded-[50%]">
                    <img src={
                      details?.user?.profile_pic ??
                      "data:image/png;base64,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"
                    } className="w-[65px] h-[65px] rounded-[50%] object-cover select-none"
                      alt={details?.user?.name ?? ""}
                    />
                  </div>
                </div>
                <div className="flex gap-2.5 flex-col text-white mt-10 justify-center items-center">
                  <h2 className="font-bold text-2xl ">{details?.user?.name ?? "Santhosh TJ"}</h2>
                  <span className="py-2 px-4 bg-[#FCFF6E] text-gray-600 font-semibold rounded-2xl" >Time : {times.find((t) => t.value === details?.timeSlot).title ?? "Time"}</span>
                  <p className="font-semibold">Title : {details?.title ?? "Undefined"} </p>
                  <div className="flex flex-wrap gap-3 justify-center items-center">
                    <p className="font-semibold">ID: {details?.user?.centre_id ?? "KL/ERN/2567"} </p>
                    <span
                      className={`${details?.status === "scheduled" ? "bg-amber-400" : details?.status === "completed" ? "bg-green-400" : "bg-red-400"} px-4 py-1 rounded-[20px] text-center text-sm font-semibold`}>
                      {details?.status === "scheduled" ? "Scheduled" : details?.status === "completed" ? "Completed" : "Absent"}
                    </span>
                  </div>
                  <div className="flex flex-col w-full">
                    <div className="flex w-full justify-center bg-[#0A9177] py-2 flex-col items-center">
                      <p>MOB: +91 {details?.user?.mobile ?? "1234567890"} </p>
                    </div>
                    <div className="flex w-full justify-center bg-[#EEF8F7] py-2 rounded-bl-4xl rounded-br-4xl">
                      <p className="text-[#0A9177]">{details?.user?.email ?? "santho2u@gmail.com"}</p>
                    </div>
                  </div>
                </div>
              </div>)}
          </div>
        </div>

        {rescheduleModal && details &&
          (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-[1300px] p-6 relative animate-fadeIn max-h-[90vh] flex flex-col">
              <button
                onClick={()=>{setRescheduleModal(false);fetchSchedules();setSelectedTime({})}}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
              >
                <X size={22} />
              </button>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
                {"⏰ Reschedule"}
              </h2>
              <div className="overflow-y-auto pr-2 flex-1">
                <Reschedule schedule={details} />
              </div>
            </div>
          </div>)
        }
      </div>
    </div>
  )
}

export default SetAvailabilty
