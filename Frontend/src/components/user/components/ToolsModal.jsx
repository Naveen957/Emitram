import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

function ToolsModal({ isOpen, onClose, categoryData }) {
  const [activeSubcategory, setActiveSubcategory] = useState(null);

  useEffect(() => {
    if (isOpen && categoryData?.subcategories?.length > 0) {
      setActiveSubcategory(categoryData.subcategories[0].name);
    }
  }, [isOpen, categoryData]);

  if (!isOpen || !categoryData) return null;

  const activeSubcategoryData = categoryData.subcategories?.find(
    (sub) => sub.name === activeSubcategory
  );

  return (
    <div className="fixed inset-0 bg-black/40 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-[900px] max-h-[600px] overflow-hidden">
        {/* Modal Header */}
        <div className="relative flex items-center justify-center p-6 border-b border-[#00BBA7]">
          <h2 className="text-2xl font-bold text-[#00BBA7]">
            {categoryData.category}
          </h2>
          <button
            onClick={onClose}
            className="absolute right-6 text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex h-[500px]">
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Description */}
            <div className="mb-6">
              <p className="text-sm text-[#00BBA7] leading-relaxed text-center">
                {categoryData.description}
              </p>
            </div>

            {/* Subcategory Buttons */}
            {activeSubcategory && (
              <div className="mb-6">
                <div className="flex flex-wrap gap-2 justify-center">
                  {categoryData.subcategories?.map((sub) => (
                    <button
                      key={sub.name}
                      onClick={() => setActiveSubcategory(sub.name)}
                      className={`px-4 py-2 text-sm rounded-full border transition-colors ${
                        activeSubcategory === sub.name
                          ? "bg-teal-500 text-white border-teal-500"
                          : "bg-teal-50 text-teal-600 border-teal-300 hover:bg-teal-100"
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tools Grid */}
            {activeSubcategoryData && (
              <div className="grid grid-cols-5 gap-4 ml-15">
                {activeSubcategoryData.tools.map((tool, index) => (
                  <div key={index} className="text-center">
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block group"
                    >
                      <div className="w-16 h-16 mx-auto mb-2 rounded-lg overflow-hidden border border-gray-200 flex items-center justify-center bg-white">
                        {tool.image ? (
                          <img
                            src={tool.image}
                            alt={tool.title}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                          />
                        ) : (
                           <img
                      src={`http://localhost:4000/api/tools/${categoryData._id}/icon`}
                      alt={categoryData.categoryname}
                      className="w-8 h-8 object-contain flex-shrink-0"
                    />
                        )}
                      </div>
                      <p className="text-xs text-gray-700 group-hover:text-teal-600 font-medium">
                        {tool.title}
                      </p>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ToolsModal;
