import React, { useState, useEffect } from "react";
import {
  ChevronDown,
  ChevronRight,
  ArrowLeftRight,
  LayoutDashboard,
  Users,
  Link2,
  ChartColumn,
  Settings,
  HelpCircle,
  ShieldUser,
  MapPin ,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { GiSpanner } from "react-icons/gi";

const Sidebar = () => {
  const [openMenu, setOpenMenu] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [activeParent, setActiveParent] = useState(null);
  const [openSubMenu, setOpenSubMenu] = useState(null);


  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Auto-collapse on smaller screens
  useEffect(() => {
    const path = location.pathname + location.search;

    if (path === "/" || path.includes("dashboard")) {
      setActiveParent("Dashboard");
      setActiveItem("Dashboard");
    } else if (path.includes("usermanagement")) {
      setActiveParent("User Management");
      if (path.includes("status=active")) setActiveItem("Verified Users");
      else if (path.includes("status=inactive")) setActiveItem("Pending Renewal");
      else if (path.includes("status=new")) setActiveItem("Awaiting Approval");
      else setActiveItem("All Users");
      setOpenMenu("user");
    } else if (
      path.includes("addstaff") ||
      path.includes("staffmanagement") ||
      path.includes("designation") ||
      path.includes("trainingstatus")
    ) {
      setActiveParent("Staff Management");
      if (path.includes("addstaff")) setActiveItem("Add Staff");
      else if (path.includes("staffmanagement")) setActiveItem("View Staff");
      else if (path.includes("designation")) setActiveItem("Designation");
      else if (path.includes("trainingstatus")) setActiveItem("Training Status");
      setOpenMenu("staff");
    } else if (
      path.includes("managelinks") ||
      path.includes("adminuploads") ||
      path.includes("manageCategories") ||
      path.includes("scrollnotification") ||
      path.includes("notification")
    ) {
      setActiveParent("Content Management");
      if (path.includes("managelinks")) setActiveItem("Manage Links");
      else if (path.includes("adminuploads")) setActiveItem("Uploads");
      else if (path.includes("manageCategories")) setActiveItem("Categories");
      else if (path.includes("scrollnotification")) setActiveItem("Scroll Notification");
      else if (path.includes("notification")) setActiveItem("Send Notification");
      setOpenMenu("content");
    } else if (
      path.includes("uploadposter") ||
      path.includes("viewposters") ||
      path.includes("poster-category")
    ) {
      setActiveParent("Poster Management");
      if (path.includes("uploadposter")) setActiveItem("Upload Posters");
      else if (path.includes("viewposters")) setActiveItem("View Posters");
      else if (path.includes("poster-category")) setActiveItem("Add Category");
      setOpenMenu("poster");
    }
    else if (
      path.includes("ViewEditTools") ||
      path.includes("tool-category") ||
      path.includes("allcategory") ||
      path.includes("subcategory")
    ) {
      setActiveParent("Tools Management");
      setOpenMenu("tools");

      // Set active item based on path
      if (path.includes("ViewEditTools")) {
        setActiveItem("View/Edit Tools");
        setOpenSubMenu(null); // close Add Category submenu
      }
      else if (path.includes("tool-category") || path.includes("allcategory") || path.includes("subcategory")) {
        if (path.includes("all")) setActiveItem("All Category");
        else if (path.includes("sub")) setActiveItem("Sub Category");
        else setActiveItem("Add Category");

        setOpenSubMenu("tools-category"); // open Add Category submenu automatically
      }
      else {
        setActiveItem("Add Category");
        setOpenSubMenu(null);
      }
    }

    else if (
      path.includes("salesreport") ||
      path.includes("franchisereport") ||
      path.includes("servicereport") ||
      path.includes("trainer-report")
    ) {
      setActiveParent("Reports & Data");
      if (path.includes("salesreport")) setActiveItem("BDO Report");
      else if (path.includes("franchisereport")) setActiveItem("Franchise Report");
      else if (path.includes("servicereport")) setActiveItem("Service Report");
      else if (path.includes("trainer-report")) setActiveItem("Trainer Report");
      setOpenMenu("reports");
    }else if (path.includes("resetpassword")) {
      setActiveParent("Users location");
      setActiveItem("location");
    }  
    else if (path.includes("resetpassword")) {
      setActiveParent("Settings");
      setActiveItem("Settings");
    } else if (path.includes("help")) {
      setActiveParent("Help & Support");
      setActiveItem("Help & Support");
    } else {
      setActiveParent("Dashboard");
      setActiveItem("Dashboard");
    }
  }, [location]);


  const toggleMenu = (menu) => {
    if (openMenu === menu) {
      setOpenMenu(null);
    } else {
      setOpenMenu(menu);
      setOpenSubMenu(null); 
    }
  };


  const handleParentActive = (parent) => {
    setActiveParent(parent);
    setActiveItem(null);
  };

  const handleSubActive = (sub, parent, path) => {
    setActiveItem(sub);
    setActiveParent(parent);
    if (path) navigate(path);
  };

  const activeMainClass =
    "bg-[rgb(var(--brand-primary))] text-white font-semibold rounded-sm";
  const activeSubClass = "text-[rgb(var(--brand-primary))] font-medium";

  return (
    <div
      className={`${collapsed ? "w-16" : "w-64"
        } min-h-screen bg-gray-900 text-white flex flex-col transition-all duration-300 select-none`}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 border-b border-white">
        {!collapsed && <span className="text-xl font-bold">Admin Dashboard</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] transition"
        >
          <ArrowLeftRight size={20} />
        </button>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-2 space-y-2">
        {/* Dashboard */}
        <div
          onClick={() => {
            setActiveParent("Dashboard");
            setActiveItem("Dashboard");
            navigate(" ");
          }}
          className={`cursor-pointer flex items-center gap-2 p-2 hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Dashboard" ? activeMainClass : ""
            }`}
        >
          <LayoutDashboard size={18} />
          {!collapsed && "Dashboard"}
        </div>

        {/* User Management */}
        <div>
          <div
            onClick={() => {
              toggleMenu("user");
              handleParentActive("User Management");
            }}
            className={`cursor-pointer flex items-center justify-between p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "User Management" ? activeMainClass : ""
              }`}
          >
            <div className="flex items-center gap-2 flex-1">
              <Users size={18} />
              {!collapsed && "User Management"}
            </div>
            {!collapsed &&
              (openMenu === "user" ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              ))}
          </div>
          {!collapsed && openMenu === "user" && (
            <div className="ml-8 mt-1 space-y-1">
              {[
                { name: "All Users", path: "usermanagement" },
                { name: "Verified Users", path: "usermanagement?status=active" },
                { name: "Pending Renewal", path: "usermanagement?status=inactive" },
                { name: "Awaiting Approval", path: "usermanagement?status=new" },
              ].map((sub) => (
                <div
                  key={sub.name}
                  onClick={() =>
                    handleSubActive(sub.name, "User Management", sub.path)
                  }
                  className={`cursor-pointer p-2 rounded ${activeItem === sub.name ? activeSubClass : ""
                    }`}
                >
                  {sub.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Staff Management */}
        <div>
          <div
            onClick={() => {
              toggleMenu("staff");
              handleParentActive("Staff Management");
            }}
            className={`cursor-pointer flex items-center justify-between p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Staff Management" ? activeMainClass : ""
              }`}
          >
            <div className="flex items-center gap-2 flex-1">
              <ShieldUser size={18} />
              {!collapsed && "Staff Management"}
            </div>
            {!collapsed &&
              (openMenu === "staff" ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              ))}
          </div>
          {!collapsed && openMenu === "staff" && (
            <div className="ml-8 mt-1 space-y-1">
              {[
                { name: "Add Staff", path: "addstaff" },
                { name: "View Staff", path: "staffmanagement" },
                { name: "Designation", path: "designation" },
                { name: "Training Status", path: "trainingstatus" }
              ].map((sub) => (
                <div
                  key={sub.name}
                  onClick={() =>
                    handleSubActive(sub.name, "Staff Management", sub.path)
                  }
                  className={`cursor-pointer p-2 rounded ${activeItem === sub.name ? activeSubClass : ""
                    }`}
                >
                  {sub.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Content Management */}
        <div>
          <div
            onClick={() => {
              toggleMenu("content");
              handleParentActive("Content Management");
            }}
            className={`cursor-pointer flex items-center justify-between p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Content Management" ? activeMainClass : ""
              }`}
          >
            <div className="flex items-center gap-2 flex-1">
              <Link2 size={18} />
              {!collapsed && "Content Management"}
            </div>
            {!collapsed &&
              (openMenu === "content" ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              ))}
          </div>
          {!collapsed && openMenu === "content" && (
            <div className="ml-8 mt-1 space-y-1">
              {[
                { name: "Manage Links", path: "managelinks" },
                { name: "Uploads", path: "adminuploads" },
                { name: "Categories", path: "manageCategories" },
                { name: "Send Notification", path: "notification" },
                { name: "Scroll Notification", path: "scrollnotification" },

              ].map((sub) => (
                <div
                  key={sub.name}
                  onClick={() =>
                    handleSubActive(sub.name, "Content Management", sub.path)
                  }
                  className={`cursor-pointer p-2 rounded ${activeItem === sub.name ? activeSubClass : ""
                    }`}
                >
                  {sub.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Poster Management */}
        <div>
          <div
            onClick={() => {
              toggleMenu("poster");
              handleParentActive("Poster Management");
            }}
            className={`cursor-pointer flex items-center justify-between p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Poster Management" ? activeMainClass : ""
              }`}
          >
            <div className="flex items-center gap-2 flex-1">
              <LayoutDashboard size={18} /> {/* You can change icon if needed */}
              {!collapsed && "Poster Management"}
            </div>
            {!collapsed &&
              (openMenu === "poster" ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              ))}
          </div>
          {!collapsed && openMenu === "poster" && (
            <div className="ml-8 mt-1 space-y-1">
              {[
                { name: "Upload Posters", path: "uploadposter" },
                { name: "View Posters", path: "viewposters" },
                { name: "Add Category", path: "poster-category" },
              ].map((sub) => (
                <div
                  key={sub.name}
                  onClick={() =>
                    handleSubActive(sub.name, "Poster Management", sub.path)
                  }
                  className={`cursor-pointer p-2 rounded ${activeItem === sub.name ? activeSubClass : ""
                    }`}
                >
                  {sub.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tools Management */}
        <div>
          <div
            onClick={() => {
              toggleMenu("tools");
              handleParentActive("Tools Management");
            }}
            className={`cursor-pointer flex items-center justify-between p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Tools Management" ? activeMainClass : ""
              }`}
          >
            <div className="flex items-center gap-2 flex-1">
              <GiSpanner size={18} />
              {!collapsed && "Tools Management"}
            </div>
            {!collapsed &&
              (openMenu === "tools" ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
          </div>

          {!collapsed && openMenu === "tools" && (
            <div className="ml-8 mt-1 space-y-1">
              {/* Main sub-items */}
              <div
                onClick={() => handleSubActive("View/Edit Tools", "Tools Management", "ViewEditTools")}
                className={`cursor-pointer p-2 rounded ${activeItem === "View/Edit Tools" ? activeSubClass : ""
                  }`}
              >
                View/Edit Tools
              </div>

              {/* Add Category static dropdown */}
              <div>
                <div
                  onClick={() => setOpenSubMenu(openSubMenu === "tools-category" ? null : "tools-category")}
                  className={`cursor-pointer p-2 rounded flex gap-6 items-center ${openSubMenu === "tools-category" ? activeSubClass : ""
                    }`}
                >
                  Add Category
                  {openSubMenu === "tools-category" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </div>

                {openSubMenu === "tools-category" && (
                  <div className="ml-4 mt-1 space-y-1">
                    <div
                      onClick={() =>
                        handleSubActive("All Category", "Tools Management", "allcategory")
                      }
                      className={`cursor-pointer p-1 rounded ${activeItem === "All Category" ? activeSubClass : ""
                        }`}
                    >
                      All Category
                    </div>
                    <div
                      onClick={() =>
                        handleSubActive("Sub Category", "Tools Management", "subcategory")
                      }
                      className={`cursor-pointer p-1 rounded ${activeItem === "Sub Category" ? activeSubClass : ""
                        }`}
                    >
                      Sub Category
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}
        </div>

        {/* Reports & Data */}
        <div>
          <div
            onClick={() => {
              toggleMenu("reports");
              handleParentActive("Reports & Data");
            }}
            className={`cursor-pointer flex items-center justify-between p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Reports & Data" ? activeMainClass : ""
              }`}
          >
            <div className="flex items-center gap-2 flex-1">
              <ChartColumn size={18} />
              {!collapsed && "Reports & Data"}
            </div>
            {!collapsed &&
              (openMenu === "reports" ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              ))}
          </div>
          {!collapsed && openMenu === "reports" && (
            <div className="ml-8 mt-1 space-y-1">
              {[
                { name: "BDO Report", path: "salesreport" },
                { name: "Trainer Report", path: "trainer-report" },
                { name: "Franchise Report", path: "franchisereport" },
                { name: "Service Report", path: "servicereport" },
              ].map((sub) => (
                <div
                  key={sub.name}
                  onClick={() =>
                    handleSubActive(sub.name, "Reports & Data", sub.path)
                  }
                  className={`cursor-pointer p-2 rounded ${activeItem === sub.name ? activeSubClass : ""
                    }`}
                >
                  {sub.name}
                </div>
              ))}
            </div>
          )}
        </div>

         {/* users location */}
        <div
          onClick={() => {
            setActiveParent("Users location");
            setActiveItem("location");
            navigate("maps");
          }}
          className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Settings" ? activeMainClass : ""
            }`}
        >
          <MapPin size={18} />
          {!collapsed && "Users location"}
        </div>

        {/* Settings */}
        <div
          onClick={() => {
            setActiveParent("Settings");
            setActiveItem("Settings");
            navigate("resetpassword");
          }}
          className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Settings" ? activeMainClass : ""
            }`}
        >
          <Settings size={18} />
          {!collapsed && "Settings"}
        </div>

        {/* Help */}
        <div
          onClick={() => {
            setActiveParent("Help & Support");
            setActiveItem("Help & Support");
            navigate("/admin");
          }}
          className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-[rgb(var(--brand-primary-hover))] ${activeParent === "Help & Support" ? activeMainClass : ""
            }`}
        >
          <HelpCircle size={18} />
          {!collapsed && "Help & Support"}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
