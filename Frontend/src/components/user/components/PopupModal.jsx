import React from "react";

function PopupModal({ isOpen, onClose, children, size = "md" }) {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-md",
    ml:"max-w-[750px]",
    md: "max-w-[1000px]",
    lg: "max-w-[1200px]",
    xl: "max-w-[1600px]",
    full: "w-full h-full max-w-none", 
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4">
      <div
        className={`bg-white rounded-2xl shadow-lg w-full max-h-[90vh] relative flex flex-col ${sizeClasses[size]}`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-4 px-2 text-gray-500 hover:text-black bg-gray-50 rounded-full p-1">
          ✕
        </button>

        {/* Scrollable Content */}
        <div className=" px-6 py-4 overflow-auto flex-1 hide-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
}

export default PopupModal;
