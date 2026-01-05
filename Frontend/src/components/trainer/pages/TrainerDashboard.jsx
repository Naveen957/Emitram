import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../../user/utils/calendar.css"; // 👈 your custom overrides
import CircularProgress from "../../user/utils/CircularProgress";
import api from '../../user/api/axios'
import { toast } from "react-toastify";
import { Loading1 } from "../../user/utils/Constants";
import { X } from "lucide-react";
import Mypopup from "../components/Mypopup"
import { ArrowPathIcon, CalendarIcon, CheckCircleIcon, ClockIcon, EllipsisVerticalIcon, PencilSquareIcon, ShieldExclamationIcon } from '@heroicons/react/24/outline';
import ViewFull from "../components/ViewFull";
import Reschedule from "../components/Reschedule";

const TrainerDashboard = () => {
  const [date, setDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState({});
  const [viewAll, setViewAll] = useState(false)
  const [schedules, setSchedules] = useState([]);
  const [smallLoading, setSmallLoading] = useState(false)
  const [timeLoading, setTimeLoading] = useState(true)
  const [process, setProcess] = useState(0)
  const [completed, setCompleted] = useState(0)
  const [dayName, setDayName] = useState("");
  const [details, setDetails] = useState();
  const [editModal, setEditModal] = useState(false);
  const [title, setTitle] = useState("");
  const [remarks, setRemarks] = useState("");
  const [rescheduleModal, setRescheduleModal] = useState(false)

  const handleDateChange = (selectedDate) => {
    setDate(selectedDate);

    const name = selectedDate.toLocaleDateString("en-US", { weekday: "long" });
    setDayName(name);
  };
  const times = {
    "10:00": "10:00 AM",
    "11:00": "11:00 AM",
    "12:00": "12:00 PM",
    "1:30": "1:30 PM",
    "2:30": "2:30 PM",
    "3:30": "3:30 PM",
    "4:30": "4:30 PM",
    "5:30": "5:30 PM"
  }
  useEffect(() => {
    if (date) {
      setSelectedTime({})
      fetchSchedules()
    }
  }, [date])

  useEffect(() => {
    if (selectedTime._id) {
      fetchData(selectedTime._id)
    }
  }, [selectedTime])

  const fetchSchedules = async () => {
    setIsMenuOpen(false);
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
        const datas = res.data.schedules.filter((obj) => obj.status !== "dummy")
        setSchedules(datas);
        setProcess(datas.length)
        setCompleted(res.data.schedules.filter(e => e.status === "completed").length)
        if (datas.length !== 0) {
          setSelectedTime(datas[0]);
        }
      }
    }
    catch (err) {
      toast.error("Error while fetching dates, try again");
    } finally {
      setTimeLoading(false);
    }
  };

  const fetchData = async (id) => {
    try {
      setSmallLoading(true)
      setIsMenuOpen(false);
      const res = await api.get(`/training/schedule/${id}`)
      if (res.data.success) {
        setDetails(res.data.schedule)
        setTitle(res.data.schedule?.title ?? "")
        setRemarks(res.data.schedule?.remarks ?? "")
      }
    }
    catch (err) {
      toast.error("Error while fetching dates, try again");
    } finally {
      setSmallLoading(false);
    }
  }

  const scheduleUpdate = async (data) => {
    toast.info("Processing....wait for a moment")
    try {
      const res = await api.put(`/training/schedule/${details._id}`, data)
      if (res.data.success) {
        toast.success("Updated successfully")
        fetchData(selectedTime._id)
      }
    }
    catch (error) {
      toast.error(error.response?.data?.message || "Error while fetching dates, try again");
    }
    finally {
      setIsMenuOpen(false);
      setEditModal(false)
    }
  }

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleMenuToggle = () => {
    setIsMenuOpen((prev) => !prev);
  };

  return (
    <div className="px-[30px] mt-[20px]">
      <div className="flex flex-col gap-2">
        <h5 className="text-teal-500 font-semibold text-3xl">Upcoming Training Schedule</h5>
        <p className="text-gray-500">Select a training session to view details</p>
      </div>
      <div className="grid grid-cols-3  gap-10 max-lg:grid-cols-2 max-lg:gap-5 max-md:grid-cols-1 pt-7">

        <Calendar className="big-calendar max-lg:col-span-2 max-md:col-span-1" onChange={(date) => {
          if (!smallLoading) handleDateChange(date);
          else toast.warn("Please wait...")
        }} value={date} locale="en-US" showNeighboringMonth={false} />

        <div className="flex flex-col space-y-4 py-4 px-8 max-sm:px-4 bg-gray-100 rounded-lg justify-between">
          {dayName === "Sunday" ?
            <div className="flex flex-col gap-5 justify-center">
              <div className="text-gray-500">
                <h3 className="text-lg text-black font-semibold">Schedules</h3>
                <p>The day is Sunday </p>
              </div>
            </div> :
            timeLoading ?
              <div className="w-full flex justify-center items-center ">
                <Loading1 />
              </div>
              :
              <div className="flex flex-col gap-5 justify-center">
                <div className="flex flex-wrap gap-3 items-center">
                  <CircularProgress totalSteps={process} completedSteps={completed} />
                  <div className="text-xl text-gray-500 font-bold">Completed
                    <p className="text-sm font-light flex flex-wrap">Please complete your training</p>
                  </div>
                </div>
                <h3 className="text-lg font-semibold">Schedules</h3>
                <div className="grid grid-cols-3 gap-3">
                  {schedules.map((time) => {
                    let style = "bg-white text-gray-800"; // default
                    if (selectedTime?._id === time._id) {
                      style = "bg-teal-600 text-white"; // selected
                    }
                    else if (time.status === "completed") {
                      style = "bg-gradient-to-r from-green-400 to-green-500 text-white";
                    } else if (time.status === "absent") {
                      style = "bg-gradient-to-r from-red-400 to-red-500 text-white";
                    }
                    return (
                      <button
                        key={time._id}
                        onClick={() => {
                          if (!smallLoading) setSelectedTime(time);
                          else toast.warn("Please wait...")
                        }}
                        className={`px-4 py-2 rounded-[20px] text-sm shadow-sm ${style}`}
                      >
                        {times[time.timeSlot]}
                      </button>
                    )
                  })}
                </div>
              </div>}
        </div>
        <div className="flex justify-center items-center px-3 max-md-px-2 max-sm:px-0">
          {smallLoading ? <Loading1 /> : details&&
            (<div className="flex flex-col bg-[#25C1A3] relative rounded-4xl w-full my-5 h-fit justify-center">
              <div className="absolute flex w-full justify-center items-center top-[-40px]">
                <div className="p-2 bg-white rounded-[50%]">
                  <img src={
                    details?.user?.profile_pic ??
                    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOAAAADhCAMAAADmr0l2AAABKVBMVEXo4e9odqr///8AAAD0hGL3s2nq4/Bjcqj5h2Rkc6js5PFhcKfn3+77iGX7tWb0gl/39Pnw6/Rgc6z08Pft6PP0gFv9tmVreaznfV3sgF/o5PTdeFnzjXDZ3On18/j1fVbyk3rb1uiGgp7JzuCzutOJlLvEvsqhnKZ4QTAtGBJpOSrOcFNHJh2FSDWqXESBi7fXpXn2qWd0e6XCwdrrrm6ci5V5hbOVnsJ9eYCKho67tcFtanGbVD46IBcfEQ1cMiXrz9TwppilWULp2OK7ZUvtvbrsxsejp8n1jWOxlIvvsGziqnN6fqGQhpq6mIcYFxliX2VNS082NDcnJihTUFVvNR8/PUGNbmrvsKbXxs4mFRDyknfxnIerprEWBgD1n2bMn32jjpHCnIS/ORI7AAAQ80lEQVR4nN2dCVsaSRrHm8O+Qa4AQmSCgDGgYkTBJF4TzZB4xEyyOzubyTXz/T/EVvV9VXd1HUD2/zxzGQfr53vW0dVCdiEqlTrVarVsCfxrp1RazE8WuH56qVQt10RB0HVBgH+3Zf6XIIq1cpUzKDfAUsdAs9hQMv4UYHa4YXIBLFVrgp6AFsDUhRofWzIHhHBgyLhsHkrwFwdItoClsqiTwLmQulhmy8gQENCRo3nFlJEZYFWksFxQulhlNS42gKUajWNGq8bGjCwAgfGY48HUysSM9IBl9myuyssGLHHFMxApPZUOsMw+9CIQlwZY5hF6YelUiOSA1UXA2SJPN6SAJUZFHVdiZ6GApdpi8aAI6yIRYHUxweeXrhP5KQHgor3TlUhgxPSA5SVYz1H6fJoWcHnmM5XaiCkBq4uo7HHS01aMdIBLSJ5h1bgBllhO+cilp3LTFIDVlcCDSlMw8AG5zxvSCD+bYgOuRPi5UhkDrkj4udIFzEDEA1w5PnxCLMAS2RhUqJqqsiVzhUWIA0iUPsWasP3i5NWrkxdft3U+kFjJFAOQiE/tnjzkbD18+BpgFA3rLoIwGZBk5i6qT3MBvdoWVedPhe2XT58+fUlv2mTCREAiPv1VkA/o96+CgaN2X/xhfenjyTYlYiJhEiDRyov4IYIPIr5URVU/8X3twzZfwgTADsnPVF9E80Gc7vankPPqVIgJhPGARPVB3UbyReuBzojx1SIWkKz+qb+nBMzlvvIjjAMk5HuZmi+Xe8mNMA6QbPauniTzhEXjpbpIBkjaf34kAfxIzhdPiAYknP+JXRI+kEupnBS9jIEEJN56SJtDbdGlUmSxQAESTiAIioStf1EB6qhEgwIkXv4USQEpMykqDBGANeIJrth9SGbhYUIEYTQgzQKaSJRFobh0pZGAJZoFCjVqJoGlF3SA0WEYCUi1/6B+JQX8RLnvEemkUYCUK6A6KSCtj0aulkYAElcIS2S9GhSlj0Y2pRGAtBtkpL0MbR6FwgGkX6L3mXB3uLc3PMMDfKD+0WEnDQHSOqjgK4Wn7XyhIMv59uk3HMJt6u3VkJOGAMlLvCt7Te2iWchbkuVTDMCXNUonDZf7ICDRIkxI5qrTTkHOuyq0kx311dPtLuNltiAgoy146KTDvF9yEycUH15RFot4QFbns9SXufOmHCS8wAAEOhFofs3lWEBGfDAM/10I8OU3nuEB5v7QKQgDHZsfkOEZmNaX9Wa77VovLxc2zjEBc39Q/GC9hgZkUCJsqU8vzgDPvuWmzeHuxXAHl4+ypykhAVmUCEuiOdBTE1Dex2cz9V9yQr8JvYBUs6SAWv85G57uX2/Y4bd3sXuGG4JQJzTLiCUEIEMDCqJcMFoYpwpCYWZRqE80z8/UogEZRqAgXv4SzKEAci+FCalWgkuRgCyPEbb+fJSXA3VQlkcpAJ/SANYiAdnhAcAn6/n9az/h9YacIgppgtBrQheQ6SHzq7x8ncu1/f45LKRIph+oGrZyBCDLg6Ct3x7BgNvwGvAzbL4xJ4Y56slvGLDD8qgPCEF5N3fhadbkdi53nSYKKQGrIUC2Z9FAnwaqvAFozpmgd7bNfyzCRd0VNhuQZZEHIfgYhuBIhpYbGrlGHubODNBrTECqJCO4/ZoNyPSoeetyHYTguRGCZyZY/lluzzQoxrwXiqZMAOnlACDTs+atN49A1zKUTZd8DS1ohKA1rzjFmVXQrpEKfkC2Htr6dV0eDaGHOgbM71w4ObXQPA0UxN3TUXt0ffrZ/QpNq2aq5ANk/DAEKPMybGRgJL4uWIbzFsWN66HD8m1vBDIRUGHD7eXoNnwFt5sR2HcxsMzbIDuBYuiWjUJ+tL83HA73rvPu2pSbZOk2C6FELyBbDxUvH1kD3ngG2pdIQIPRkN+0lg2pziRYKnkA2Xoo6GMshJE7p8cRMGt+1wCk3qVwfFRgn0ONqYQ54EA/mqDC9Z5VJx+Y/MJdQJYzQcFIohbgaS6Hb778DsxIhWf0RdBSyQFknEPhXMk0yU7uGbb5RqABOG8bUcgiAu1aL7D3UEF47ALu4toP5s+Lpmy4NX0KNSQ6gIyfGdAdq+ACyhtwSdFcgmtSt6GOShYgmw0XV1frLuAZtnuejcyCsv6xy8qjqhYg62c6r+wyKO9hJZkC3FnbyVsFc51iSdQvo1AIHELQWVGD8dRMdM+m0bUNX482zJJ5xWwgogXI7AOtj3UBR84cAs03chrv86FRNNmNBK49CcyrIJgNOmuioFXbcTd5I7vS5rdcbm/0emhMoUCaWX/CcCgdA5B1CHoA5R23F5XbkSl1Yzd3DecSoPe+2AX+/OjXFrORwEoosF2xh/Ktao9cX7xABaQ1EQbNN/jHL5fsAOE5WYF9jhG8gHYEyjBV7iQ33uuPGfLBdlRgnmM8ZcKGA7Zpg0p+lphRgYe+YQpYAoBs54JQTqG3dL1/CveVPrcxDPiE7VAgIPt7YfTHPvtZC4UXoUMJUYAsI1CAvYzA4W4KZzZhAo7Ozz/v7o2QM3t+Dgp7GYF5EoXzQX8QbjQ38gWcif2jP9nywV5GYJ9E4bIoBk1I64/+ZD4WPoDCJQHg+i9/MY4/QwCQ/Yca66IpDAeV//JbiwOfXhLYVwnPqhMG3pOr3968eXN5xQMPCADy+NirZDIHsAXF7RqejsDlerRgHo0D5PHzXVX5AIqXuEHIGVAvC3zuoMKOQt6ANU6A7tIhSnK+vQgXrQmc7olpXeZjCQuji58bEO7AIAnlQnPH2jfkDShSnR6OVevycXQcyvJox5n8/sSAQuvqS9iIBbm5D3fI7BPrvAEFjoDQTb+su4xgYp9v75vLZ86J/PW/eN81xPUqv5Zw+eZL2zgsmm+O9nd2rRXQvfz/CSBQazuXOz975js54tn1/fkBw89LXrQ9k/v/A8DA3UC7176DsuuPOf98/oAnfjz/gRkAyG6vJVrcAT23A+2MgsecuQOK3DoZW/btMs98J348gHxjkC+gKKpq69O3s4u967Ycva4GAHXzFjI+rgR6UT6/QTBkodubzGdfm82NQsyi4ePj8Xgwm88nk25XZHDXWkA8pktgmKI+6Q+mDUWqHN68RbIZ+l78UVEkSVKkTGM8m0+6Aktjgvkg6xm9quqT+TgDRqxkMhnloPg9Du/t87W1+nElY0qBpNNBH0AyYgQzeqaAotDtDxqapFgjrrwrrq3FmW8N6sj+dgtT0xqzSVdkwlhlt6oGPLPbH0uSZ7TK3Q0YP9JHvz83+DwmdCRJjcGE9nFeqA6zdVHgmYOG5LdF5Qcw4NpztHeaKh6EAOFvR2rMerSuymrhV1S782mADpjhvmgAREWhiwd0cxj8X+2YHE9EultmSiyW7lW1N9Ok8PgqtyZg2El9eMCE9xH/txWP0wlVs8Vg80UVewMpaoCV+7pN4LPh2+9+PAD4d5SP2ojAiuQXMFHvD4oAT4l2sMpB0UF4/t204tswHQR8jwaEwTjokvppjXaHV+2i8DLKlp/iOVCYDQMQBHOjT0Zo7PBSFEJVnymo6MlU/ikieMKA7+IBMxltQHZHZ5XmlIUqTBpIvIxyeIPLt1YMF8KQEac9EsIO+TkZUBkGWsyIKn9jG3BtbQvh5t5fWGNCQFgiPukkCvNM7KikAy9gsXh0hAY+aiTywU8kCETis2pqdxxnPuihXoL6wVajcY9CBPMJHMCMNE/Z2Og10tOGai/efGAwx3UX4Oa+Ar69cngbTVi/xwPMaCkJrdOG6Y9si71GUtBU3jswxds7E0A6PIr2UHSqChOmGmiJ7MSv2k3k81T54sGhDVDZijJhPaaPoSQskZ3Z1qfJSa9y5PB5fhuV9/Uw4C02HpCUJpeKRKfuRWGA4VKS45++aG3chlNMchEkJHRO3acLQnWOEzKHRYvPPxOqHAedtPgDOwINKQ38xtR+biJVEKqTZP+Ec3kT5OYuYB7lIEB4hJgLoj96iu1wJM8uiRgJxgMYKgCVez9gEbdEuJIGmCZ0n11KEYTiGMujTMCo/FjxmTBNBnWk4bU0nqfP8Bee1Hl8A+MDrEfNgnwmTJ5GRErqYfmc+/wgto+KE9yM0CiCAhH5zV4TkvHhhqHnEVfcdlSf4gJKoQTq/IlrQhL/ND9jlmwS3zO8mHNCvAphqHJ7c4f4ZnMx0ehQCfnwqqH3KWy8QiH28EuWdLyFGr5yB/GKPw7J+UAIdBNH67soAMdHRQGjRXNUQX8vXNA/uI/5Bgwl1orATQg4PoqbQZOlbN1V0vUvYWkJTqr777LAyKNilwWbKdRKXJqPmMY7qX1jDv59MuKAflQsJcXOnEL3yST6qIpdAhclKXadLXgjUKKP4kwCFytlHDPc0J1OSXOmFCVwYYrrSTshwIRS2F02TZQa6I2nbBgw9gJxdbZqDgqFzjNRN+PFmVBN0cMsVKhLE7JRgDHdzKqVCFuIplsvRwKiKwXeMsVSFG3C6PtF0SZcVQMiTIi6IRZpQnHCqgllLy1ico+84xdpwvGqGhBU+/CsAn1LM2JtZpUNCE0YIkTfsx1tQnWFDRhhwrib0iMvPxJ7q2xAkGeCiTQbBxjRzqgrm0JNSTO/CePfVhBuZ8TeavNlgrUwCBT479ChEnW2ol2aI8XXkSa9MST03sgu1gGBpcq7wpb4zpdgqWC30sRP3m3f5Lf2+POMqE+XPXwMufNCjPcu+fPMahd5W9rEBoygCX/J66Qq3m7ZkqWMVYSDJr29Tuz+DAZ0ij3m2+s8K2yruVIRlmIUe+z3DzrzJlFf/RphClaKFG+QtJ0Uf79z2ZL6qp7iHaB2uY+dya+U8ypj1MuUUe/hTexiGncrRSj1UCCIr8MwVPtoD638KB6vkv9KmykBjTCMmekqN3XCEwRcpPVRHOi3mdeELvoDlcMboiMunKTNkBgx76OvxfTZyl3M4yoLlzRGU8QAZmPaNGWrWMQ4Sb4YKY0OGiIOcBP9mfDUYNpTdLykNFAJJgkwi95yqbwr3qxKl6OgKkQyYLaPisLK++LtihhQi+VLAEQSVn7Uo0+iLVzoAoEFiCKsHNQxH3bgrCS+REAU4W39n1UATORLBowmPDxaiUYmmQ8DMIoQNjLpDstzEQYfDmAEobK1Vr9fehaVJhiDxwHM9oJny6T7teKyp0tKfP1LBZjdDBy1X4FGJr5/SQuYrfmf9ay8q98si8yU1EDM4AkBsx3f84KV9/WjpeYYbRrTXxMBZrPeyRNsZJYJqM1w+VIAZieaE3XSUhsZBac8EACCVOME4m3kQx+LkZTBSy/pAbMd+7nrZTYy2gDbPVMDgppv3vNzl/apP2ZSlBTuSQCY3YTZVLkr1pezYKFN07gnCSBs3ADa8fEy8BRtnso9yQCzm1MtE3m/Cm9pmM0LLSCMxCXwSdKcZKxEgNnaQFtwCCragMB8xIBggjFd6N6vNsWaOjAEzJb6ysIQJamfOrlQA4KyP19MqlG0WfTeJm9AEIoz/oiSMos6W7AYQFAyOCOC1Ik57+MECPegJG6xqCm0eAwAs9lyv8GjaChagzy1MAUE6vkvbWRAJ0kD0sLgFxtA4Kn9KTtGSZr2qX3TEitAoM35VGPAKGmN+WbkmR4iMQQExX9z3tBo4hHenTrfZBB5rpgCQtX6gwyRISVJU8Z9soYzRswBgTqb8B7cFJSKBCw3nveYms4SD0AoADkbg3hKwIRoUmY867P1S494ARrqbPYAZgNEFsCAN00rhsC/SPBLGrx4ut/jxmaIK6CpTqe82Zv05/PZbGBoNpvP+5PeZrnDLlki9T+8+f8He5OdsAAAAABJRU5ErkJggg=="
                  } className="w-[65px] h-[65px] rounded-[50%] object-cover select-none"
                    alt={details?.user?.name ?? ""}
                  />
                </div>
              </div>
              <div className="relative">
                <EllipsisVerticalIcon
                  className="h-7 w-7 text-white cursor-pointer absolute right-4 top-5 z-20"
                  onClick={handleMenuToggle}
                />

                {isMenuOpen && (
                  <div className="absolute right-4 top-14 bg-white rounded-2xl shadow-lg z-30 w-48 font-sm">
                    {details?.status === "scheduled" ? (<>
                      <button
                        onClick={() => scheduleUpdate({ status: "completed" })}
                        className="flex gap-2 w-full text-left px-4 py-3 hover:bg-gray-100 text-sm text-gray-700 rounded-2xl cursor-pointer"
                      >
                        <CheckCircleIcon className="h-5 w-5 text-green-500 font-bold" /> Session Completed
                      </button>

                      <button
                        onClick={() => scheduleUpdate({ status: "absent" })}
                        className="flex gap-2 w-full text-left px-4 py-3 hover:bg-gray-100 text-sm text-gray-700 rounded-2xl cursor-pointer"
                      >
                        <ShieldExclamationIcon className="h-5 w-5 text-red-500 font-bold" /> Absent
                      </button>
                    </>
                    ) : (
                      <button
                        onClick={() => scheduleUpdate({ status: "scheduled" })}
                        className="flex gap-2 w-full text-left px-4 py-3 hover:bg-gray-100 text-sm text-gray-700 rounded-2xl cursor-pointer"
                      >
                        <ArrowPathIcon className="h-5 w-5 text-blue-500" /> Reset to Scheduled
                      </button>
                    )}
                    <button
                      onClick={() => { setEditModal(true); setIsMenuOpen(false) }}
                      className="flex gap-2 w-full text-left px-4 py-3 hover:bg-gray-100 text-sm text-gray-700 rounded-2xl cursor-pointer"
                    >
                      <PencilSquareIcon className="h-5 w-5 text-green-500 font-bold" /> Edit Session
                    </button>
                    {/* <hr className="border-t border-gray-300 w-full" /> */}
                    <button
                      onClick={() => { setViewAll(true); setIsMenuOpen(false); }}
                      className="flex gap-2 w-full text-left px-4 py-3 hover:bg-gray-100 text-sm text-gray-700 rounded-2xl cursor-pointer"
                    >
                      <CalendarIcon className="h-5 w-5 text-blue-500 font-bold" /> View Full Schedule
                    </button>
                    {/* <hr className="border-t border-gray-300 w-full" /> */}
                    <button
                      onClick={() => { smallLoading ? toast.warn("Please wait") : setRescheduleModal(true) }}
                      className="flex gap-2 w-full text-left px-4 py-3 hover:bg-gray-100 text-sm text-gray-700 rounded-2xl cursor-pointer"
                    >
                      <ClockIcon className="h-6 w-6 text-red-500 font-bold" /> Reschedule
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-2.5 flex-col text-white mt-10 justify-center items-center">
                <h2 className="font-bold text-2xl ">{details?.user?.name ?? "Santhosh TJ"}</h2>
                <span className="py-2 px-4 bg-[#FCFF6E] text-gray-600 font-semibold rounded-2xl" >Time : {times[details?.timeSlot] ?? "Time"}</span>
                <p className="font-semibold">Title : {details?.title ?? "Undefined"} </p>
                <div className="flex flex-wrap gap-3 justify-center items-center">
                  <p className="font-semibold">ID: {details?.user?.centre_id ?? "KL/ERN/2567"} </p>
                  <span
                    className={`${details.status === "scheduled" ? "bg-amber-400" : details.status === "completed" ? "bg-green-400" : "bg-red-400"} px-4 py-1 rounded-[20px] text-center text-sm font-semibold`}>
                    {details.status === "scheduled" ? "Scheduled" : details.status === "completed" ? "Completed" : "Absent"}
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
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm ">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-fadeIn">

            {/* Close Icon */}
            <button
              onClick={() => { setEditModal(false) }}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
            >
              <X size={22} />
            </button>

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              ✏️ Edit Schedule
            </h2>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
              <input
                type="text"
                placeholder="Remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>
            {/* Buttons */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => { setEditModal(false) }}
                className="px-5 py-2 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  scheduleUpdate({ title: title, remarks: remarks })
                }}
                className="px-5 py-2 rounded-xl bg-[#19A684] text-white font-medium hover:bg-[#0f886c] shadow-md transition"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
      {viewAll && (
        <Mypopup onClose={() => { setViewAll(false) }} title={"🗓️ View Full Schedule"} child={<ViewFull itemId={details.trainingId} />} />
      )}
      {rescheduleModal && details &&
        (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[1300px] p-6 relative animate-fadeIn max-h-[90vh] flex flex-col">
            <button
              onClick={() => { setRescheduleModal(false); fetchSchedules(); setSelectedTime({}) }}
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
  );
};

export default TrainerDashboard;
