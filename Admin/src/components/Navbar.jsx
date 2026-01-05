import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { toast } from "react-toastify";
import { Confirm1 } from "../utils/Constants";
import instance from "../api/axios";

const routesList = [
  { name: "Dashboard", path: "/admin", icon: "fa-solid fa-house" },
  { name: "Users", path: "usermanagement", icon: "fa-solid fa-users" },
  { name: "Notifications", path: "notification", icon: "fa-regular fa-bell" },
  { name: "Notification Banner", path: "notificationbanner", icon: "fa-solid fa-flag" },
  { name: "Admin Uploads", path: "adminuploads", icon: "fa-solid fa-upload" },
  { name: "Franchise Report", path: "franchisereport", icon: "fa-solid fa-building" },
  { name: "Service Report", path: "servicereport", icon: "fa-solid fa-briefcase" },
  { name: "Manage Links", path: "managelinks", icon: "fa-solid fa-link" },
  { name: "Reset Password", path: "resetpassword", icon: "fa-solid fa-key" },
  { name: "Designation", path: "designation", icon: "fa-solid fa-id-badge" },
  { name: "Add Staff", path: "addstaff", icon: "fa-solid fa-user-plus" },
  { name: "Sales Report", path: "salesreport", icon: "fa-solid fa-chart-line" },
  { name: "Staff Management", path: "staffmanagement", icon: "fa-solid fa-people-group" },
  { name: "Manage Categories", path: "manageCategories", icon: "fa-solid fa-list" },
  // { name: "View User", path: "ViewUser/:id", icon: "fa-solid fa-eye" },
  { name: "Maps", path: "maps", icon: "fa-solid fa-map-location-dot" },
  { name: "New User", path: "newuser", icon: "fa-solid fa-user-plus" },
  { name: "Scroll Notification", path: "scrollnotification", icon: "fa-solid fa-scroll" },
  { name: "Upload Posters", path: "uploadposter", icon: "fa-solid fa-file-image" },
  { name: "View Posters", path: "viewposters", icon: "fa-solid fa-images" },
  { name: "Poster Category", path: "poster-category", icon: "fa-solid fa-tags" },
  { name: "Training Status", path: "trainingstatus", icon: "fa-solid fa-graduation-cap" },
  { name: "Trainer Report", path: "trainer-report", icon: "fa-solid fa-chalkboard-user" },
  { name: "Profile", path: "profile", icon: "fa-solid fa-user" },
  { name: "Settings", path: "settings", icon: "fa-solid fa-gear" },
];


export default function Navbar() {

  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [approvalCount, setApprovalCount] = useState(0);
  const [expiryCount, setExpiryCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await instance.get("notifications/unread/count");
        setApprovalCount(res.data.approvalCount);
        setExpiryCount(res.data.expiryCount);
        setTotalCount(res.data.totalCount);
      } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      }
    };

    fetchCount();


  }, [location]);

  // inside Navbar component
  const handleOpenNotifications = () => {
    setOpen(true);
  };

  const handleCloseNotifications = async () => {
    setOpen(false);
    try {
      await instance.put("/notifications/mark-read");
      setApprovalCount(0);
      setExpiryCount(0);
      setTotalCount(0);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (value.trim() === "") {
      setResults([]);
      return;
    }

    const filtered = routesList.filter((route) =>
      route.name.toLowerCase().includes(value.toLowerCase())
    );
    setResults(filtered);
  };

  const handleSelect = (path) => {
    navigate(path);
    setSearch("");
    setResults([]);
  };

  const handleLogout = async () => {
    const ok = await Confirm1({
      title: "Logout",
      message: "Do you really want to logout?",
      confirmText: "Yes, Logout",
    });

    if (ok) {
      localStorage.removeItem("accessToken");
      toast.success("Logged out successfully");
      setTimeout(() => {
        navigate("/");
      }, 1500)
    }
  }

  // const switchTheme = () => {
  //   const root = document.documentElement;
  //   const current = root.getAttribute("data-theme");
  //   root.setAttribute("data-theme", current === "client-b" ? "root" : "client-b");
  // };

  return (
    <nav className="flex items-center justify-between bg-white px-3 sm:px-6 py-3 shadow-sm relative">
      {/* Left - Search */}
      <div className="flex items-center w-full sm:w-1/2 lg:w-1/3 xl:w-1/4 relative">
        <div className="relative w-full">
          <span className="absolute left-3 top-1.5 text-gray-400">
            <i className="fa-solid fa-magnifying-glass"></i>
          </span>
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={handleSearch}
            className="w-full rounded-lg border border-gray-200 pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-[#F6FAFD]"
          />
        </div>

        {results.length > 0 && (
          <ul className="absolute top-12 left-0 w-full bg-white border border-gray-200 shadow-lg rounded-lg z-50 max-h-64 overflow-y-auto">
            {results.map((item, index) => (
              <li
                key={index}
                onClick={() => handleSelect(item.path)}
                className="flex items-center px-3 py-2 cursor-pointer hover:bg-gray-100"
              >
                <i className={`${item.icon} text-gray-600 mr-2`}></i>
                <span className="text-sm">{item.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Right - Actions */}
      <div className="flex items-center space-x-2 sm:space-x-4 lg:space-x-6 ml-3 sm:ml-4">

        {/* <button onClick={switchTheme}
          className="bg-[rgb(var(--brand-primary))] hover:bg-[rgb(var(--brand-primary-hover))] text-white px-2 py-1 rounded-lg">
          Theme
        </button> */}


        {/* New User Button */}
        <button className="bg-[rgb(var(--brand-primary))] text-white px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium hover:scale-102 transition-transform duration-300 whitespace-nowrap flex-shrink-0"
          onClick={() => navigate("newuser")}>
          <span className="hidden sm:inline">+ New User</span>
          <span className="sm:hidden">+</span>
        </button>

        {/* Bell Icon */}
        <button className="text-black relative p-1 flex-shrink-0"
          onClick={handleOpenNotifications}>
          <i className="fa-regular fa-bell text-sm sm:text-base"></i>
          {totalCount > 0 && (
            <span className="absolute -top-0 -right-0 bg-red-500 text-white text-[10px] px-1 py-.5 rounded-full min-w-[16px] text-center">
              {totalCount}
            </span>
          )}
        </button>

        <button
          className="text-gray-800 hover:scale-110 transition-transform duration-300 p-1 flex-shrink-0"
          onClick={() => navigate('/admin/resetpassword')}
        >
          <i className="fa-solid fa-gear text-sm sm:text-base"></i>
        </button>

        <button
          onClick={handleLogout}
          className="text-red-500 hover:scale-110 transition-transform duration-300 p-1 flex-shrink-0"
        >
          <i className="fa-solid fa-arrow-right-from-bracket text-sm sm:text-base"></i>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 flex items-start justify-end z-50 p-4 sm:pr-8 sm:pt-16 pt-14">
          <div 
            className="fixed inset-0 bg-black bg-opacity-20" 
            onClick={handleCloseNotifications}
          ></div>
          <div className="w-full sm:w-96 max-w-md bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden relative z-10">
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h2 className="text-gray-700 font-medium">Notifications</h2>
              <button
                onClick={handleCloseNotifications}
                className="text-gray-500 hover:text-gray-700"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Notifications list */}
            <div className="p-4 space-y-4 max-h-80 overflow-y-auto">
              {totalCount > 0 ? (
                <>
                  {approvalCount > 0 && (
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold flex-shrink-0">
                        !
                      </span>
                      {approvalCount} {approvalCount === 1 ? "user" : "users"} are  awaiting for approval
                    </p>
                  )}
                  {expiryCount > 0 && (
                    <p className="text-sm text-gray-700">
                      {expiryCount} {expiryCount === 1 ? "user" : "users"} expiring soon
                    </p>
                  )}
                </>
              ) : (
                <p className="text-center text-sm text-gray-400">
                  No notifications
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}