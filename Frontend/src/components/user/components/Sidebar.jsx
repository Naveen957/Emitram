import React, { useState, useEffect } from "react";
import { ChevronLeft, Wrench } from "lucide-react";
import ToolsModal from "./ToolsModal";
import PopupModal from "./PopupModal";
import FranchiseReport from '../pages/FranchiseReport'
import Ratechart from "../pages/Ratechart";
import instance from "../api/axios";
import { ChartColumn , FileText , Headset  } from "lucide-react";
import { toast } from "react-toastify";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [isShrink, setIsShrink] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [openModal, setOpenModal] = useState(null);

  const quickAccessItems = [
    { name: "Report", component: <FranchiseReport /> },
    { name: "Rate Chart", component: <Ratechart /> },

  ];

  const handleClick = (itemName) => {
    const item = quickAccessItems.find((i) => i.name === itemName);
    if (item) setOpenModal(item);
  };

useEffect(() => {
  const fetchCategories = async () => {
    try {
      const res = await instance.get("/tools");

      // Get the raw array
      const raw = Array.isArray(res.data) ? res.data : res.data.data;

      // Sort by priority (assuming priority is a number, ascending)
      const sorted = raw.sort((a, b) => a.priority - b.priority);

      setCategories(sorted);
      
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      setCategories([]);
    }
  };

  fetchCategories();
}, []);

  const handleCategoryClick = async (category) => {
    try {
      const res = await instance.get(`/tools/${category._id}/full`);
      setSelectedCategory(res.data.data);      
      setIsModalOpen(true);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  return (
    <div className="select-none">
      {/* Toggle button when sidebar is CLOSED */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed top-39 left-3 z-50 px-2 py-1 rounded-md bg-[#EEF8F7] text-[#2FC0AB]  transition-all duration-300 border-1 border-[#2FC0AB] hover:bg-[#dae5e4]  ${isOpen ? 'opacity-0 pointer-events-none translate-x-[-10px]' : 'opacity-100 pointer-events-auto translate-x-0'
          }`}
      >
        <Wrench size={20} />
      </button>

      {/* Sidebar */}
      <div
        className={`${isOpen ? (isShrink ? "w-[60px]" : "w-[220px]") : "w-0"
          } min-h-screen flex flex-col transition-all duration-300 ease-in-out relative bg-white border-r border-gray-200 overflow-hidden`}
      >
        {/* Sidebar content wrapper */}
        <div className={`${isOpen ? 'opacity-100' : 'opacity-0'} transition-opacity duration-200 ${isOpen ? 'delay-100' : 'delay-0'} flex flex-col h-full`}>

          {/* Header with toggle button */}
          <div className="relative p-4 pb-0">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-2 p-2 rounded-l-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200"
            >
              <ChevronLeft size={24} />
            </button>
          </div>

          {/* Sidebar content */}
          <div className="space-y-6 flex-1 overflow-y-auto px-4 pt-8">
            <div>
              <div className={`transition-all duration-300 ${isShrink ? 'h-0 opacity-0 mb-0' : 'h-auto opacity-100 mb-5'} overflow-hidden`}>
                <h2 className="text-[16px] font-semibold text-gray-400 whitespace-nowrap">
                  ESSENTIAL TOOLS
                </h2>
              </div>

              <div className="flex flex-col space-y-2">
                {categories.map((categoryData) => (
                  <button
                    key={categoryData._id}
                    onClick={() => handleCategoryClick(categoryData)}
                    className="flex items-center space-x-2 w-full px-3 py-1.5 cursor-pointer text-[14px] font-semibold rounded-md border border-[#62A79D] bg-[#EEF8F7] text-[#62A79D] hover:bg-[#62A79D] hover:text-white transition-all duration-200 group"
                  >
                    {/* Icon */}
                    <img
                      src={categoryData.icon ? `data:${categoryData.icon.contentType};base64,${categoryData.icon.data}` : '/default-icon.png'}
                      alt={categoryData.categoryname}
                      className="w-4 h-4 object-contain flex-shrink-0"
                    />

                    {/* Category Name with smooth text transition */}
                    <span className={`transition-all duration-300 overflow-hidden ${isShrink ? 'w-0 opacity-0' : 'w-auto opacity-100'
                      }`}>
                      {categoryData.categoryname}
                    </span>

                    {/* Shrunk state - show first letter */}
                    {isShrink && (
                      <span className="absolute left-1/2 transform -translate-x-1/2 text-xs">
                        {categoryData.category[0]}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <hr className="text-[#cde7e4] mt-10" />


            <div>
              <div className={`transition-all duration-300 ${isShrink ? 'h-0 opacity-0 mb-0' : 'h-auto opacity-100 mb-5'} overflow-hidden`}>
                <h2 className="text-[16px] font-semibold text-gray-400 whitespace-nowrap">
                  Quick Access
                </h2>
              </div>

              <div className="flex flex-col space-y-2">
                {[
                  { name: "Report", icon: <ChartColumn  size={18} /> },
                  { name: "Rate Chart", icon: <FileText  size={18} /> },
                  { name: "Help Centre", icon: <Headset  size={18} /> },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => handleClick(item.name)}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-[14px] font-semibold rounded-md border border-[#62A79D] bg-[#EEF8F7] text-[#62A79D] hover:bg-[#62A79D] hover:text-white transition-all duration-200 relative"
                  >
                    {item.icon}

                    <span className={`transition-all duration-300 overflow-hidden whitespace-nowrap ${isShrink ? 'w-0 opacity-0' : 'w-auto opacity-100'
                      }`}>
                      {item.name}
                    </span>

                    {/* Shrunk state - show first letter */}
                    {isShrink && (
                      <span className="absolute left-1/2 transform -translate-x-1/2 text-xs">
                        {item.name[0]}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Popup Modal */}
              <PopupModal isOpen={!!openModal} onClose={() => setOpenModal(null)}>
                {openModal?.component}
              </PopupModal>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-25  px-4">
            <hr className="text-[#cde7e4] mt-10 " />

            <div className={`transition-all duration-300 ${isShrink ? 'h-0 opacity-0 mb-0' : 'h-auto opacity-100 mb-2'} overflow-hidden`}>
              <p className="text-[11px] text-gray-400 whitespace-nowrap">
                Need immediate assistance?
              </p>
            </div>

            <button className="w-full px-3 py-2 rounded-md bg-[#4db6ac] text-white text-[13px] font-medium hover:bg-[#399a94] transition-all duration-200 relative">
              <span className={`transition-all duration-300 ${isShrink ? 'opacity-0' : 'opacity-100'
                }`}>
                Contact Support
              </span>

              {/* {isShrink && (
                <span className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  ?
                </span>
              )} */}
            </button>
          </div>

          {/* Shrink/Expand Toggle */}
          {/* {isOpen && (
            <button
              onClick={() => setIsShrink(!isShrink)}
              className="absolute bottom-2 right-2 p-1 rounded bg-gray-200 hover:bg-gray-300 transition-colors duration-200 text-gray-600"
              title={isShrink ? "Expand" : "Shrink"}
            >
              <ChevronLeft 
                size={16} 
                className={`transition-transform duration-300 ${isShrink ? 'rotate-180' : 'rotate-0'}`}
              />
            </button>
          )} */}
        </div>
      </div>

      {/* Tools Modal */}
      <ToolsModal
        isOpen={isModalOpen}
        onClose={closeModal}
        categoryData={selectedCategory}
      />
    </div>
  );
}

export default Sidebar;