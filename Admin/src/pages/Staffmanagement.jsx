import React from 'react'
import StaffTable from '../components/StaffTable'

const Staffmanagement = () => {
  return (
    <div className="p-2 sm:p-4 min-h-screen bg-gray-50">
      <div className="p-2 sm:p-4">
        <h1 className="text-lg xs:text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
          View Staff
        </h1>
        <p className="text-gray-600 font-medium text-sm xs:text-base sm:text-lg mt-2 sm:mt-4">
          View/edit staff
        </p>
        <hr className="my-6 border-t border-gray-300 w-full" />
        <StaffTable />
      </div>
    </div>

  )
}

export default Staffmanagement
