import React, { useState } from "react";

const SmallPopup = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="p-6">
      {/* Trigger button */}
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-md hover:bg-[rgb(var(--brand-primary-hover))]"
      >
        Open Popup
      </button>

      {/* Popup Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          {/* Popup Box */}
          <div className="bg-white rounded-lg shadow-lg w-72 p-4">
            <h2 className="text-sm font-semibold text-gray-800 mb-2">
              Confirm Action
            </h2>
            <p className="text-xs text-gray-600 mb-4">
              Are you sure you want to continue?
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsOpen(false)}
                className="px-3 py-1.5 text-xs bg-gray-200 hover:bg-gray-300 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // your confirm logic here
                  setIsOpen(false);
                }}
                className="px-3 py-1.5 text-xs bg-[rgb(var(--brand-primary))] hover:bg-[rgb(var(--brand-primary-hover))] text-white rounded-md"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmallPopup;
