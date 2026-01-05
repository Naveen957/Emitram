import React, { useState } from 'react'
import Manuallyform from '../components/Manuallyform';
import { ArrowLeft } from "lucide-react";
import Importform from '../components/Importform';
const Newuser = () => {
    const [tab, setTab] = useState(1)
    return (
        <div className="min-h-screen bg-[#b8cecd] flex justify-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-5xl">
                <div className="pt-4 sm:pt-8 lg:pt-12">
                    {/* Title */}
                    <h2 className="text-center text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800">
                        e-Mithram Franchise Registration
                    </h2>
                    <p className="text-center text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6 px-2">
                        Please fill in all the required information to complete your
                        registration
                    </p>
                </div>

                <div className="bg-white rounded-xl sm:rounded-2xl shadow-md w-full p-4 sm:p-6 lg:p-8 mt-6 sm:mt-10">
                    {/* Tabs */}
                    <div className="flex justify-center items-center mb-4 sm:mb-6">
                        {/* Manually */}
                        <button
                            onClick={() => setTab(1)}
                            className={`px-4 sm:px-6 py-2 font-medium text-sm sm:text-base text-gray-700 ${tab === 1 ? "border-b-2 border-teal-600" : ""
                                }`}
                        >
                            Manually
                        </button>

                        {/* Import CSV */}
                        <button
                            onClick={() => setTab(2)}
                            className={`px-4 sm:px-6 py-2 font-medium text-sm sm:text-base text-gray-700 ${tab === 2 ? "border-b-2 border-teal-600" : ""
                                }`}
                        >
                            Import CSV
                        </button>
                    </div>

                    {(tab === 1 ? <Manuallyform /> : <Importform />)}
                </div>
            </div>

        </div>
    )
}

export default Newuser
