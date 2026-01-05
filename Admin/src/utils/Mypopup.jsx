import { X } from 'lucide-react'
import React from 'react'

const Mypopup = ({ child, onClose = null, title }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[800px] p-6 relative animate-fadeIn max-h-[90vh] flex flex-col">
        
        {/* Close Icon */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
        >
          <X size={22} />
        </button>

        {/* Title */}
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
          {title}
        </h2>

        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-2 flex-1">
          {child}
        </div>
      </div>
    </div>
  )
}

export default Mypopup
