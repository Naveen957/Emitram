import React from 'react'
import { CheckBadgeIcon, GiftIcon, XMarkIcon } from '@heroicons/react/24/solid';
import { useState } from 'react';
import { useEffect } from 'react';
import api from "../../user/api/axios"
import { Loading1 } from '../../user/utils/Constants'
import CountUp from 'react-countup';
import StarRating from './StarRatingProps';
import { toast } from 'react-toastify';

const WelcomeTrainer = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true)
    const [latest, setLatest] = useState(null);
    const [rate, setRate] = useState(0);
    const [counts, setCounts] = useState({
        sessionCompleted: 0,
        customersTrained: 0,
        totalPendings: 0,
        todaySession: 0
    })
    const [smallLoading, setSmallLoading] = useState(true)

    useEffect(() => {
        fetchUser()
        fetchcounts()
    }, [])

    const fetchcounts = async () => {
        try {
            setSmallLoading(true)
            const res = await api.get("/training/schedules/dash-count")
            if (res.data.success) {
                if (res.data?.latest) setLatest(res.data.latest)
                if (res.data?.avgRate) setRate(res.data?.avgRate)
                setCounts(res.data.counts)

            }
        }
        catch (err) {
            toast.error(err.response?.data?.message || "Error while fetching data, try again");
        } finally {
            setSmallLoading(false)
        }
    }

    const fetchUser = async () => {
        try {
            setLoading(true)
            const res = await api.get("/user/current-user")
            if (res.data.success) {
                setUser(res.data.user)
                setLoading(false)
            }
        }
        catch (err) {
            toast.error(err.response?.data?.message || "server error");
        }
    }

    return (
        <div className=''>
            {loading ?
                <Loading1 />
                : (<div className="grid grid-cols-2 max-[1050px]:grid-cols-1 max-[950px]:p-5 bg-gradient-to-r from-[#3ab5ad] to-[#4dc5bf] p-10 rounded-lg shadow-lg gap-8 place-items-center">
                    <div className="flex flex-col gap-5">
                        <div className="flex gap-6 flex-wrap max-sm:gap-3">
                            <div className="flex flex-col justify-center items-center gap-1">
                                <div className='bg-white p-1 rounded-[50%] flex justify-center items-center'>
                                    <img
                                        className='w-[60px] h-[60px] object-cover max-sm:w-[50px] max-sm:h-[50px] rounded-[50%]'
                                        src={user?.profile_pic ?? "/profile_pic_placeholder.jpeg"} alt="profile" />
                                </div>

                                <StarRating rating={rate} size='text-sm mt-2' />
                            </div>
                            <div className="flex flex-col gap-3">
                                <h1 className='font-bold text-2xl max-xl:text-lg text-white'>Welcome, {user?.name ?? ""}</h1>
                                <div className="flex gap-5 flex-wrap">
                                    <span className='bg-gradient-to-r from-green-500 to-green-500 shadow-sm text-white py-1 px-4 rounded-4xl text-[13px] font-semibold flex justify-center items-center'>ACTIVE</span>
                                    <p className='bg-gray-100 py-1 flex justify-center items-center px-4 rounded-4xl text-[13px] font-semibold shadow-md text-gray-700'>Mobile: {user?.mobile ?? "undifined"}</p>

                                </div>
                                <p className='text-gray-100'> Designation: Technical Training Officer</p>


                            </div>
                        </div>
                        <hr className="my-1 border-t border-gray-300 w-full" />
                        <div className="grid grid-cols-4 gap-4 max-[1180px]:grid-cols-3 max-md:grid-cols-2">
                            <div className="flex justify-center items-center gap-2 bg-white p-4 rounded-lg">
                                <span className='text-2xl font-bold text-[#19A684]'>
                                    <CountUp end={counts.sessionCompleted} duration={1.5} />
                                </span>

                                <p className='text-[10px] text-[#19A684] font-semibold'>Sessions <br />
                                    Completed</p>
                            </div>
                            <div className="flex justify-center items-center gap-2 bg-white p-4 rounded-lg">
                                <span className='text-2xl font-bold text-[#19A684]'>
                                    <CountUp end={counts.customersTrained} duration={1.5} />
                                </span>
                                <p className='text-[10px] text-[#19A684] font-semibold'>Customers <br />
                                    Trained</p>
                            </div>
                            <div className="flex justify-center items-center gap-2 bg-white p-4 rounded-lg">
                                <span className='text-2xl font-bold text-[#19A684]'>
                                    <CountUp end={counts.totalPendings} duration={1.5} />
                                </span>

                                <p className='text-[10px] text-[#19A684] font-semibold'>Total <br />
                                    Pendings </p>
                            </div>
                            <div className="flex justify-center items-center gap-2 bg-white p-4 rounded-lg">
                                <span className='text-2xl font-bold text-[#19A684]'>
                                    <CountUp end={counts.todaySession} duration={1.5} />
                                </span>

                                <p className='text-[10px] text-[#19A684] font-semibold'>Today's <br />
                                    Sessions</p>
                            </div>
                        </div>
                        {/* <p className='text-gray-600'>Access all government services, utilities, and certificates from one
                            secure platform Fast, reliable, and available 24/7.</p> */}
                    </div>
                    {smallLoading ?
                        <Loading1 />
                        : (latest ?
                            <div className="flex bg-gradient-to-r from-[#30A1AE] to-[#3695CB] p-5 gap-5 rounded-2xl relative shadow-2xl h-fit">
                                {/* <XMarkIcon className='absolute text-white top-2 right-2 h-6 w-6 cursor-pointer' /> */}
                                <div className="flex p-4 bg-[#ffffff49] rounded-lg h-fit">
                                    <GiftIcon className="h-[25px] w-[25px] text-white" />
                                </div>
                                <div className="flex flex-col text-white gap-3">
                                    <p className='font-bold text-lg'>🎉 Congratulations</p>
                                    <p>You got a new {latest.rate} star rating from franchise {latest.user.centre_id},<br />
                                        Kodos {user?.name} 👏</p>
                                    <StarRating rating={latest.rate} />
                                </div>
                            </div>
                            : <div className="flex bg-gradient-to-r from-[#30A1AE] to-[#3695CB] p-5 gap-5 rounded-2xl relative shadow-2xl h-fit">
                                {/* <XMarkIcon className='absolute text-white top-2 right-2 h-6 w-6 cursor-pointer' /> */}
                                <div className="flex p-4 bg-[#ffffff49] rounded-lg h-fit">
                                    <GiftIcon className="h-[25px] w-[25px] text-white" />
                                </div>
                                <div className="flex flex-col text-white gap-3">
                                    <p className='font-bold text-lg'>🎉 Welcome to ESTA Family</p>
                                    <p>"Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and most of all, love of what you are doing." – Pelé</p>

                                </div>
                            </div>)}
                </div>)}
        </div>
    )
}

export default WelcomeTrainer
