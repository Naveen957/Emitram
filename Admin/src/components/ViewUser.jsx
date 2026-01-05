import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from '../api/axios';
import {
  MapPin,
  Smartphone,
  Mail,
  SquarePen,
  BadgeCheck,
  CircleCheckBig,
  Plus,
  Upload,
  History,
  Edit,
  MessageSquare,
  RefreshCw,
  IndianRupee,
  Calendar,
  Clock,
  Gift,
  User, X,
  Ear,
  Phone,
  Pen,
  LogIn,
  MapPinHouse,
  ShieldPlus,
  Trash2,
  StickyNote
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRef } from "react";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loading1 } from "../utils/Constants";
import { toast } from "react-toastify";
import Manuallyform from "./Manuallyform";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const ViewUser = () => {
  const { id: userId } = useParams();
  const [user, setUser] = useState(null);
  const [verified, setVerified] = useState(false);
  const [services, setServices] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [showAll, setShowAll] = useState(false); // for active services toggle
  // State for finance history
  const [financeReports, setFinanceReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [renewModal, setRenewModal] = useState(false)
  const [amount, setAmount] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [bdo, setBdo] = useState("")
  const pageRef = useRef();
  const [staff, setStaff] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [sendmessage, setSendmessage] = useState(false);
  const [smallLoading, setSmallLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [notifitcationtype, setNotifitcationtype] = useState("");


  const fetchUser = async () => {
    if (!userId) {
      setError("User ID missing!");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/user/get/${userId}`);
      if (res.data.success) {
        const fetchedUser = res.data.user;
        if (!fetchedUser || !fetchedUser._id) throw new Error("No user found");

        setUser(fetchedUser);
        setVerified(fetchedUser.verification || false);
        setServices(
          fetchedUser.active_services?.map((s) => ({
            name: s.service_name,
            date: s.createdAt ? new Date(s.createdAt).toISOString().split("T")[0] : ""
          })) || []
        );
      } else {
        setError("Failed to load user data");
      }

    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      setError("Failed to load user data");
    } finally {
      setLoading(false);
    }
  };


  const fetchStaff = async () => {
    try {
      const response = await api.get("/staff/getAll", { params: { role: "Staff" } });
      setStaff(response.data.staffs);
    } catch (err) {
      toast.error("err:", err);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchUser();
      fetchStaff();
    }
  }, [userId]);

  // Handlers
  const handleServiceChange = (index, field, value) => {
    const updated = [...services];
    updated[index][field] = value;
    setServices(updated);
  };
  const handleDeleteService = (index) => {
    const updated = [...services];
    updated.splice(index, 1); // remove by index
    setServices(updated);
  };

  const addService = () => setServices([...services, { name: "", date: "" }]);
  const handleUpdate = async () => {
    try {
      const res = await api.put(
        `/user/active-services/${userId}`,
        services.map((s) => ({
          service_name: s.name,
          createdAt: s.date,
        })),
      );


      setIsOpen(false);
      fetchUser(); // refresh data
    } catch (error) {
      setIsOpen(false);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  if (loading) return <div className="w-full h-screen flex justify-center items-center">
    <Loading1 />
  </div>;
  if (error) return <p className="text-center py-6 text-red-500">{error}</p>;
  if (!user) return <p className="text-center py-6 text-red-500">No user found</p>;

  const expiry = new Date(user.expiry_date);
  const today = new Date();
  const diffDays = Math.max(0, Math.ceil((expiry - today) / (1000 * 60 * 60 * 24)));

  // Active services show more/less logic
  const visibleServices = showAll ? services : services.slice(0, 5);
  const hiddenCount = services.length - visibleServices.length;

  // Example data

  // Fetch finance history
  const fetchFinanceHistory = async () => {
    setSmallLoading(true)
    if (!userId) {
      setError("User ID is missing");
      return;
    }
    try {
      setError("");
      const res = await api.get(
        `/staff/financeall?user=${userId}`
      );

      if (res.data.success && Array.isArray(res.data.reports)) {
        setFinanceReports(res.data.reports);
      } else {
        setFinanceReports([]);
      }
    } catch (err) {
      setError("Failed to load finance history");
    } finally {
      setSmallLoading(false)
    }
  };
  const handleDownloadPDF = async () => {
    toast.info("Downloading...Please wait")
    try {
      const response = await api.get(
        `/user/profile-export/${user?._id}`,
        {
          responseType: "blob", // ✅ Important for PDF
        }
      );

      // Create a blob from the PDF stream
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      // Create a temporary download link
      const link = document.createElement("a");
      link.href = url;
      link.download = `user-profile-${userId}.pdf`;
      document.body.appendChild(link);
      link.click();

      // Clean up
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };
  const handleRenew = async () => {
    try {
      let body = { status: "active" }
      if (expiryDate === "") {
        toast.warn("give expiry date")
        return
      }
      body.expiry_date = expiryDate
      if (bdo) body.bdo = bdo
      if (amount) body.franchise_fee = amount

      const res = await api.put(`/auth/change-status/${user?._id}`, body);

      if (res.data.success) {
        toast.success("Status updated");
        fetchUser()
      } else {
        toast.error("Failed to update user, try again later");
      }
      setRenewModal(false)
      setAmount("")
      setBdo("")
      setExpiryDate("")
    }
    catch (err) {
      toast.error("Failed to update user, try again later");
      setRenewModal(false)
      setAmount("")
      setBdo("")
      setExpiryDate("")
    }
  }
  const handleSubmit = async (e) => {
    e.preventDefault();


    if (!title || !message) {
      toast.error("Title and Message are required!");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("message", message);
      formData.append("notifitcationtype", notifitcationtype);
      if (user) {
        const response = await api.post(
          `/notification/send-message/${user?._id}`,
          formData,
        );

        toast.success("Message sent successfully!");
      }
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data ||
        error.message ||
        "Server error";

      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleVerification = async () => {
    setVerified(!verified)
    try {
      const res = await api.put(`/user/verification/${user._id}`)
      if (res.data.success) {
        setVerified(res.data.verification)
      } else {
        setVerified(!verified);
        toast.error("Updation Failed ")
      }
    }
    catch (err) {
      setVerified(!verified)
      toast.error("Updation Failed ")
    }
  }



  const handleDownload = async (userId) => {
    try {
      const res = await api.get(`/agreement/download-agreement/${userId}`);

      const pdfData = res.data.pdf; // <- directly access pdf
      if (!pdfData) return toast.error("PDF not found");

      const byteCharacters = atob(pdfData.split(",")[1]);
      const byteNumbers = new Array(byteCharacters.length)
        .fill(0)
        .map((_, i) => byteCharacters.charCodeAt(i));
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `emithram-franchise-Agreement.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("sever error");
    }
  };


  const lat = user?.location_link?.lat
    ? parseFloat(user.location_link.lat)
    : 9.9663785;
  const lng = user?.location_link?.lng
    ? parseFloat(user.location_link.lng)
    : 76.3145333;
  return (
    <div ref={pageRef} className="w-full my-10 p- max-w-4xl mx-auto bg-[#f5f5f5] rounded-2xl lg:p-10 shadow-lg p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between border-b border-gray-300 p-2">
        <div className="flex flex-col sm:flex-row items-center gap-4  pb-4 uppercase">
          <div className="relative w-[90px] h-[90px] bg-gray-100 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow duration-300 flex-shrink-0">
            <img
              src={
                user?.profile_pic
                ??
                "/images/profile_pic_placeholder.jpeg"
              }
              alt={user?.name || "User"}
              className="w-[90px] h-[90px] rounded-full border-2 border-white object-cover"
            />
            {verified && <CheckBadgeIcon className='absolute top-[5px] right-[-8px] w-7 h-7 text-blue-500 max-sm:w-6 max-sm:h-6' />}

          </div>

          <div className="text-center sm:text-left flex flex-col gap-2">
            <h2 className="text-xl sm:text-2xl font-semibold flex flex-col sm:flex-row items-center justify-center sm:justify-start text-gray-600 gap-2">
              <span className="flex items-center gap-2 flex-wrap">
                {user.name}
                <span
                  className={`px-3 py-1 rounded-full text-xs sm:text-sm flex items-center gap-1 ${user.status === "active" ? "bg-[#22C55D] text-white" : "bg-gray-400 text-white"
                    }`}
                >
                  {user.status}
                </span>

              </span>
            </h2>
            <p className="w-fit sm:mx-0 bg-gray-100 text-xs sm:text-sm text-gray-600 rounded-full">
              ID: {user.centre_id}
            </p>
          </div>

        </div>
        <button
          onClick={handleDownloadPDF}
          className="flex items-center h-fit gap-1 px-2 sm:px-3 py-2 bg-white hover:bg-gray-100 border rounded-md shadow-sm text-xs sm:text-sm font-medium text-gray-700"
        >
          Export PDF <Upload size={15} color="#5dee89" />
        </button>
      </div>


      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 sm:py-6">
        {/* Left Side */}
        <div className="space-y-4 p-2 sm:p-4">
          {/* Contact Info */}
          <div className="space-y-2 p-2 flex flex-col gap-2">
            <div className="flex items-center justify-start ">
              <h3 className="text-base sm:text-lg font-semibold uppercase text-gray-500 flex items-center gap-2">
                Contact Information
              </h3>
            </div>
            <div className="flex items-start gap-2 sm:gap-3 text-gray-600 text-sm sm:text-base">
              <MapPin size={16} className="mt-1 text-gray-400 flex-shrink-0" />
              <p>
                {user.location?.place}, {user.location?.district} <br />
                <span className="text-gray-400">{user.location?.state}</span>
              </p>
            </div>
            <p className="flex items-center gap-2 text-black text-sm sm:text-base">
              <Smartphone size={16} className="text-gray-500 flex-shrink-0" /> {user.mobile}
            </p>
            <p className="flex items-center gap-2 sm:gap-3 text-black text-sm sm:text-base break-all">
              <Mail size={16} className="text-gray-500 flex-shrink-0" /> {user.email}
            </p>
          </div>

          {/* Franchise Details */}
          <div className="space-y-2 p-2 flex flex-col gap-2">
            <div className="flex items-center justify-start">
              <h3 className="text-base sm:text-lg font-semibold uppercase text-gray-500 flex items-center gap-2">
                Franchise Details
              </h3>
            </div>
            <p className="flex items-center gap-2 sm:gap-3 text-gray-600 text-sm sm:text-base">
              <User size={18} color="#8e908f" /> BDO: <span className="font-semibold">{user.bdo?.name ?? ""}</span>
            </p>
            <p className="flex items-center gap-2 sm:gap-3 text-gray-600 text-sm sm:text-base">
              <IndianRupee size={18} color="#8e908f" /> Amount Paid: <span className="font-semibold">₹{user.franchise_fee}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Calendar size={16} color="#8e908f" />
              <span className="px-2 sm:px-4 py-2 bg-gray-200 text-xs sm:text-sm font-semibold text-gray-500 rounded-full">
                DOC: {new Date(user.created_at).toLocaleDateString()}
              </span>
              <span className="px-2 sm:px-4 py-2 bg-gray-200 text-xs sm:text-sm font-semibold text-gray-500 rounded-full">
                DOE: {new Date(user.expiry_date).toLocaleDateString()}
              </span>
            </div>
            <p className="flex items-center gap-2 sm:gap-3 text-gray-600 text-xs sm:text-sm">
              <Clock size={14} className="text-gray-400" />
              <span className=" text-pink-600 font-semibold">{diffDays} Days Remaining</span>
            </p>
            <div className="flex items-center gap-2 sm:gap-3 bg-gray-100 text-gray-700 rounded-lg text-xs sm:text-sm w-fit">
              <Gift size={16} color="blue" /> <span className="font-semibold">{user.remarks}</span>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="space-y-4 p-4 sm:p-6 relative">


          {/* Active Services */}
          <div className="mt-10 sm:mt-0">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <div className="flex items-center justify-start mb-3">
                  <h3 className="flex items-center gap-2 text-base sm:text-lg font-semibold uppercase text-gray-500">
                    Active Services
                  </h3>
                  <button
                    onClick={() => setIsOpen(true)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <SquarePen size={15} className="ml-2" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {visibleServices.map((service, i) => (
                    <span
                      key={i}
                      className="px-2 sm:px-3 py-1 bg-[#248770] text-white rounded-full text-xs sm:text-sm flex items-center gap-1"
                    >
                      <CircleCheckBig size={13} /> {service.name}
                    </span>
                  ))}
                  {!showAll && hiddenCount > 0 && (
                    <div className="mt-2">
                      <button
                        onClick={() => setShowAll(true)}
                        className="text-blue-500 text-xs sm:text-sm font-medium hover:underline"
                      >
                        +{hiddenCount} More
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Quick Actions */}
          <div className="flex flex-col gap-3">
            <h3 className="text-base sm:text-lg font-semibold uppercase text-gray-500">
              Quick Actions
            </h3>
            <div className="flex flex-col gap-2 sm:gap-3">
              {/* Button */}
              <button
                onClick={() => {
                  setDetailOpen(true);
                  fetchFinanceHistory(); // fetch finance history when modal opens
                }}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm"
              >
                <History size={18} /> Renewal History
              </button>

              <button
                onClick={() => { setShowForm(true) }}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm"
              >
                <Edit size={18} /> Edit Details
              </button>
              <button onClick={() => { setSendmessage(true); }} className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm">
                <MessageSquare size={18} /> Send Message
              </button>
              <button
                onClick={() => { setRenewModal(true); }}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm"
              >
                <RefreshCw size={18} /> Renew ID
              </button>
              <button
                onClick={() => handleDownload(user?._id)}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm"
              >
                <StickyNote size={18} /> Download Agreement
              </button>

              <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-gray-50 rounded-lg border text-gray-700 text-xs sm:text-sm font-medium shadow-sm">
                <div className="flex items-center gap-2">
                  <BadgeCheck size={18} /> Verification
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={verified} onChange={handleVerification} />
                  <div className="w-11 h-6 bg-gray-200 rounded-full peer-checked:bg-blue-500 transition-colors"></div>
                  <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-all peer-checked:translate-x-5"></div>
                  <span className="ml-3 text-xs sm:text-sm font-medium text-gray-600">{verified ? "ON" : "OFF"}</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Location Map */}
      {user.location_link && user.location_link?.lat && user.location_link?.lng &&
        (<div className="px-4">
          <h3 className="text-lg font-semibold mb-2 uppercase text-gray-500">
            Location
          </h3>
          <div className="w-full h-52 bg-gray-200 rounded-lg overflow-hidden">
            <MapContainer
              center={[lat, lng]}
              zoom={13}
              scrollWheelZoom={false}
              className="w-full h-full rounded-lg"
            >
              <TileLayer
                attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[lat, lng]} icon={markerIcon}>
                <Popup>
                  {user?.name || ""} <br />
                  {user?.mobile || ""}
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>)}

      {/* other details */}
      <div className=" px-4 grid grid-cols-1 md:grid-cols-2 gap-4 py-4 sm:py-6">
        <h3 className="text-lg font-semibold mb-2 uppercase text-gray-500 col-span-2">
          Other details
        </h3>
        {user.source && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
          <Ear size={16} className="text-gray-500 flex-shrink-0" />Source : {user.source}
        </p>)}

        {user.secondary_mobile && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
          <Phone size={16} className="text-gray-500 flex-shrink-0" />Secondary Mobile : {user.secondary_mobile}
        </p>)}
        {user.remarks && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
          <Pen size={16} className="text-gray-500 flex-shrink-0" />Remarks : {user.remarks}
        </p>)}
        {user.maxLogins && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
          <LogIn size={16} className="text-gray-500 flex-shrink-0" />Maximum Logins : {user.maxLogins}
        </p>)}
        {user.address && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
          <MapPinHouse size={16} className="text-gray-500 flex-shrink-0" />Address : {user.address}
        </p>)}
        {user.proof && user.proof?.type && user.proof?.data && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
          <ShieldPlus size={16} className="text-gray-500 flex-shrink-0" />{user.proof?.type} : {user.proof?.data}
        </p>)}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50000 flex items-center justify-center bg-black/40 backdrop-blur-sm ">
          <div className="bg-white w-fit rounded-lg shadow-lg">
            {/* Header */}
            <div className="flex justify-between items-center bg-[#248770] text-white px-4 py-2 rounded-t-lg">
              <h2 className="text-lg font-semibold">Active Services</h2>
              <button onClick={() => setIsOpen(false)}>✕</button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-3">
              {services.map((service, index) => (
                <div key={index} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Service Name"
                    value={service.name}
                    onChange={(e) =>
                      handleServiceChange(index, "name", e.target.value)
                    }
                    className="flex-1 border rounded px-2 py-1"
                  />
                  <input
                    type="date"
                    value={service.date}
                    onChange={(e) =>
                      handleServiceChange(index, "date", e.target.value)
                    }
                    className="border rounded px-2 py-1"
                  />
                  <button
                    onClick={() => handleDeleteService(index)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Delete Service"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}

              {/* Add service button */}
              <button
                onClick={addService}
                className="flex items-center gap-1 text-[#248770] hover:underline"
              >
                <Plus size={16} /> Add Service
              </button>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2 p-4 border-t">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="px-4 py-2 bg-[#248770] text-white rounded hover:bg-[#217864]"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {detailOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-5000">
          <div className="bg-white w-11/12 md:w-4/5 lg:w-3/4 rounded-xl shadow-lg p-6 relative">
            {/* Close Button */}
            <button
              onClick={() => setDetailOpen(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>

            <h2 className="text-lg font-semibold mb-4">Renewal History</h2>

            {smallLoading && <Loading1 />}
            {error && <p className="text-red-500">{error}</p>}

            {/* Table */}
            {!smallLoading && financeReports.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#379b84] text-white text-sm">
                      <th className="p-3 text-left">#</th>
                      <th className="p-3 text-left">Profile</th>
                      <th className="p-3 text-left">Name</th>
                      <th className="p-3 text-left">Status</th>
                      <th className="p-3 text-left">Amount</th>
                      <th className="p-3 text-left">Date</th>
                      <th className="p-3 text-left">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {financeReports.map((report, index) => {
                      // 🔥 Convert profile_pic buffer to Base64
                      let profilePic = "https://via.placeholder.com/40";
                      if (report.user?.profile_pic?.data?.data) {
                        const buffer = report.user.profile_pic.data.data;
                        const base64String = btoa(
                          new Uint8Array(buffer).reduce(
                            (data, byte) => data + String.fromCharCode(byte),
                            ""
                          )
                        );
                        profilePic = `data:image/jpeg;base64,${base64String}`;
                      }

                      return (
                        <tr
                          key={report._id}
                          className="border-b text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <td className="p-3">{index + 1}</td>
                          <td className="p-3">
                            <img
                              src={report.bdo?.profile_pic}
                              alt={report.user?.name || "User"}
                              className="w-10 h-10 rounded-full"
                            />
                          </td>
                          <td className="p-3">{report.bdo?.name}</td>
                          <td className="p-3">
                            <span className="px-2 py-1 text-xs rounded-md bg-green-100 text-[#379b84]">
                              {report.user?.status || "Active"}
                            </span>
                          </td>
                          <td className="p-3">
                            {report.amount ? report.amount.toLocaleString() : 0}
                          </td>
                          <td className="p-3">
                            {new Date(report.created_at).toLocaleDateString()}
                          </td>
                          <td className="p-3">{report.remarks || "-"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              !smallLoading && <p className="text-gray-500">No finance records found</p>
            )}
          </div>
        </div>
      )}

      {renewModal && (
        <div className="fixed inset-0 z-5000 flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
            {/* Close button */}
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => { setRenewModal(false); setBdo(""); setAmount(""); setExpiryDate("") }}
            >
              ❌
            </button>

            <h2 className="text-xl font-bold mb-4">Set Details</h2>

            {/* Expiry Date */}
            <div className="mb-3">
              <label className="block font-semibold mb-1">Expiry Date</label>
              <input
                type="date"
                value={
                  expiryDate ||
                  (user?.expiry_date
                    ? new Date(user.expiry_date).toISOString().split("T")[0]
                    : "")
                }
                onChange={(e) => setExpiryDate(e.target.value)}
                className="border rounded px-2 py-1 w-full"
              />
            </div>


            {/* BDO Selection */}
            <div className="mb-3">
              <label className="block font-semibold mb-1">Select BDO</label>
              <select
                value={bdo}
                onChange={(e) => setBdo(e.target.value)}
                className="border rounded px-2 py-1 w-full"
              >
                <option value="">-- Select BDO --</option>
                {staff.map((member) => {
                  if (member.status === "active") {
                    return <option key={member.userid} value={member.userid}>
                      {member.name}
                    </option>
                  }
                }
                )}
              </select>
            </div>

            {/* Amount */}
            <div className="mb-3">
              <label className="block font-semibold mb-1">Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border rounded px-2 py-1 w-full"
                placeholder="Enter amount"
              />
            </div>

            {/* Action buttons */}
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => { setRenewModal(false); setBdo(""); setAmount(""); setExpiryDate("") }}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleRenew}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>

      )}

      {/* Edit Form */}
      {showForm && (
        <div className="fixed inset-0 z-5000 flex items-center justify-center bg-black/40 backdrop-blur-sm bg-opacity-50">
          <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#b8cecd] rounded-xl shadow-lg pt-11">
            <button
              onClick={() => { setShowForm(false); }}
              className="absolute top-3 right-6 text-black hover:text-gray-700"
            >
              <X size={22} />
            </button>

            <div className="min-h-screen bg-[#b8cecd] flex justify-center p-4 sm:p-6 lg:p-8">
              <div className="w-full max-w-5xl">
                <div className="">
                  {/* Title */}
                  <h2 className="text-center text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800">
                    e-Mithram User Edit
                  </h2>
                  <p className="text-center text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6 px-2">
                    Please fill in all the required information to complete user  edit
                  </p>
                </div>

                <div className="bg-white rounded-xl sm:rounded-2xl shadow-md w-full p-4 sm:p-6 lg:p-8 mt-6 sm:mt-10">
                  {/* Tabs */}
                  <div className="flex justify-center items-center mb-4 sm:mb-6">
                    {/* Manually */}
                    <button
                      className={`px-4 sm:px-6 py-2 font-medium text-sm sm:text-base text-gray-700 border-b-2 border-teal-600
                              `}
                    >
                      Manually
                    </button>
                  </div>

                  <Manuallyform editMode={true} user={user} closefn={() => { setShowForm(false); }} activeMode={false} />
                </div>
              </div>

            </div>
          </div></div>
      )}

      {/* Popup Modal */}
      {sendmessage && (
        <div className="fixed  z-5000  inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm bg-opacity-50">
          <div className="bg-white rounded-xl shadow-lg w-96 max-w-md p-6 relative animate-fadeIn">
            <h2 className="text-xl font-semibold mb-4 text-gray-500">Enter Details</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setSendmessage(false)}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
              >
                <X size={22} />
              </button>

              {/* 👇 Dropdown for notifitcationtype */}
              <select
                value={notifitcationtype}
                onChange={(e) => setNotifitcationtype(e.target.value)}
                className="border-2 border-gray-300 uppercase rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#c5e8df  ]"
              >
                <option value="notification">Notification</option>
                <option value="Promotion">Promotion</option>
                <option value="system">System</option>
              </select>

              <input
                type="text"
                placeholder="Enter title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border-2 border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#c5e8df]"
              />

              <textarea
                placeholder="Enter message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="border-2 border-gray-300 rounded-md px-3 py-2 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#c5e8df]"
              />
              <div className="flex justify-end gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => setSendmessage(false)}
                  className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#19A684] text-white rounded-lg hover:bg-[#09836a]"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewUser;