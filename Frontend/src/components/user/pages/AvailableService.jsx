import React, { useState, useEffect } from "react";
import { ChevronDown, Filter, Search, Star, X } from "lucide-react";
import instance from "../api/axios";
import { HiOutlineLink } from "react-icons/hi";
import { toast } from "react-toastify";


function AvailableService() {
  const [options, setOptions] = useState(["All Services"]);
  const [selected, setSelected] = useState("All Services");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [allServices, setAllServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [recommendedServices, setRecommendedServices] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");

  // fetch services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await instance.get("/servicelinkget");
        if (res.data.success) {
          const services = res.data.data.services;
          setAllServices(services);
          setFilteredServices(services);
          

          const recommended = services
            .filter((s) => s.priority === 1)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 12);

          setRecommendedServices(recommended);
        }
      } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchServices();
  }, []);

  // fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await instance.get("/category/categories");
        if (res.data.success) {
          const categoryNames = res.data.categories.map((c) => c.name);
          setOptions(["All Services", ...categoryNames]);
        }
      } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchCategories();
  }, []);

  // fetch favorites
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await instance.get("/favorites");
        if (res.data.success) {
          setFavorites(res.data.favorites);
        }
      } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (service) => {
    try {
      const res = await instance.post(
        "/favorites/toggle",
        { serviceId: service._id },
      );
      if (res.data.success) {
        setFavorites(res.data.favorites);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleOptionSelect = (option) => {
    setSelected(option);
    setDropdownOpen(false);

    if (option === "All Services") {
      setFilteredServices(allServices);
    } else {
      setFilteredServices(
        allServices.filter(
          (s) => s.category?.name?.toLowerCase() === option.toLowerCase()
        )
      );
    }
  };

  const [searchTerm, setSearchTerm] = useState("");

  // search + category filter
  useEffect(() => {
    let filtered = allServices;

    if (selected !== "All Services") {
      filtered = filtered.filter(
        (s) => s.category?.name?.toLowerCase() === selected.toLowerCase()
      );
    }

    if (searchTerm.trim() !== "") {
      filtered = filtered.filter((s) =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredServices(filtered);
  }, [allServices, selected, searchTerm]);

  // Service Card component
  const ServiceCard = ({
    service,
    showStar = false,
    isStarred = false,
    onStarClick = null,
    onClick = null,
  }) => (
    <div
      onClick={() => onClick && onClick(service)}
      className="group"
    >
      <div className="bg-white border-2 border-gray-200 rounded-xl py-6 flex flex-col items-center justify-center text-center relative cursor-pointer shadow-md hover:shadow-lg transition-shadow">
        {showStar && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStarClick && onStarClick(service);
            }}
            className="absolute top-2 right-2 text-yellow-400 hover:text-yellow-500"
          >
            {isStarred ? <Star fill="#FFC83D" stroke="none" size={20} /> : <Star size={20} />}
          </button>
        )}
        <div className="text-3xl mb-2 bg-gray-100 w-14 h-14 flex items-center justify-center rounded-xl overflow-hidden">
          {service.icon?.data ? (
            <img
              src={`data:${service.icon.contentType};base64,${btoa(
                new Uint8Array(service.icon.data.data).reduce(
                  (data, byte) => data + String.fromCharCode(byte),
                  ""
                )
              )}`}
              alt={service.name}
              className="w-full h-full object-contain p-1"
            />
          ) : service.category?.image ? (
            <img
               src={`${import.meta.env.VITE_API}/api/category/image/${service.category._id}`} 
              alt={service.category.name}
              className="w-full h-full object-contain p-1"
            />
          ) : (
            <span className="text-[#2FC0AB]"><HiOutlineLink size={38}/></span>
          )}
        </div>
        <div className="font-semibold text-gray-900 uppercase">
          {service.name}
        </div>
      </div>
    </div>
  );

  const customerDetails = async () => {
 
    try {
      const res = await instance.post('/userserviceadd', {
        user: localStorage.getItem('userId'),
        service: selectedService._id,
        customername: customerName,
        phone: customerMobile
      });
      if (res.data.success) {
        setCustomerName("");
        setCustomerMobile("");
      } else {
        console.error("Failed to save customer details:");
      }
    }
    catch (error) {
      toast.error(err.response?.data?.message || err.message);
      return { success: false, message: error }
    }
  }


  return (
    <>
      <div className="w-full min-h-screen bg-gray-50">
        {/* Heading */}
        <div className="text-center py-1 mt-10 mb-4">
          <h2 className="text-3xl font-bold text-gray-800">
            Available Services
          </h2>
          <p className="mt-2 text-gray-400 max-w-2xl mx-auto font-semibold text-lg">
            Browse through our comprehensive collection of government services,
            utility etc.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="flex justify-center gap-4 px-4 mb-8">
          {/* Search Box */}
          <div className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="w-5 h-5 text-gray-400" />
            </span>
            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Filter Dropdown */}
          <div className="relative w-48">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="relative w-full py-2 pl-10 pr-10 bg-white border border-gray-400 rounded-lg text-left focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Filter className="w-5 h-5 text-gray-400" />
              </span>
              <span className="block truncate">{selected}</span>
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <ChevronDown
                  className={`w-5 h-5 text-gray-400 transition-transform ${dropdownOpen ? "rotate-180" : ""
                    }`}
                />
              </span>
            </button>

            {dropdownOpen && (
              <div className="absolute mt-1 w-full bg-white border rounded-lg shadow-lg z-10">
                {options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(option)}
                    className={`w-full py-2 pl-10 pr-4 text-left hover:bg-blue-100 ${selected === option
                        ? "bg-blue-50 font-medium"
                        : "text-gray-900"
                      }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Services Content */}
        <div className="max-w-6xl mx-auto px-6 space-y-10">
          {/* Favorites */}
          <section className="bg-white p-6 rounded-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <span className="mr-2">
                  <Star fill="#FFC83D" stroke="none" />
                </span>
                Your Favorites
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-8">
              {favorites.length === 0 ? (
                <p className="col-span-6 text-gray-500 text-center py-8">
                  No favorite services
                </p>
              ) : (
                favorites.map((service) => (
                  <ServiceCard
                    key={service._id}
                    service={service}
                    showStar={true}
                    isStarred={true}
                    onStarClick={handleToggleFavorite}
                    onClick={(s) => {
                      setSelectedService(s);
                      setShowModal(true);
                    }}
                  />
                ))
              )}
            </div>
          </section>

          {/* Recommended */}
          <section className="bg-white p-6 rounded-xl">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Recommended Services
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
              {recommendedServices.map((service) => (
                <ServiceCard
                  key={service._id}
                  service={service}
                  onClick={(s) => {
                    setSelectedService(s);
                    setShowModal(true);
                  }}
                />
              ))}
            </div>
          </section>

          {/* All Services */}
          <section className="bg-white p-6 rounded-xl">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {selected === "All Services"
                ? "All Services"
                : `${selected} Services`}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
              {filteredServices.map((service) => {
                const isFavorite = favorites.some((f) => f._id === service._id);
                return (
                  <ServiceCard
                    key={service._id}
                    service={service}
                    showStar={true}
                    isStarred={isFavorite}
                    onStarClick={handleToggleFavorite}
                    onClick={(s) => {
                      setSelectedService(s);
                      setShowModal(true);
                    }}
                  />
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Modal for customer details */}
      {showModal && selectedService && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              onClick={() => setShowModal(false)}
            >
              <X color="black" />
            </button>
            <h2 className="text-lg font-semibold mb-4">Enter customer details</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name:
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mobile Number:
              </label>
              <input
                type="text"
                value={customerMobile}
                onChange={(e) => setCustomerMobile(e.target.value)}
                placeholder="Enter customer 10-digit mobile number"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 bg-gray-200 rounded-lg"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
              <button
                className={`px-4 py-2 rounded-lg text-white ${customerName.trim() && customerMobile.trim()
                    ? "bg-[#19A684]"
                    : "bg-gray-400 cursor-not-allowed"
                  }`}
                disabled={!customerName.trim() || !customerMobile.trim()}
                onClick={async () => {
                  // Validation
                  if (!customerName.trim() || !customerMobile.trim()) {
                    toast.warn("Please enter both customer name and mobile number.");
                    return; // Stop here, don't proceed
                  }

                  // Save customer details
                  const res = await customerDetails();

                  // Only open the link if saving succeeded
                  if (res?.success) {
                    window.open(selectedService.link, "_blank");
                    setShowModal(false);
                  }
                }}
              >
                Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AvailableService;