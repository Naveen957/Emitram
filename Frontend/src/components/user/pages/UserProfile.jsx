import { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Smartphone,
  Mail,
  CircleCheckBig,
  History,
  Download,
  Key,
  Image,
  GraduationCap,
  FileText,
  Calendar,
  Clock,
  Gift,
  User,
  IndianRupee,
  Ear,
  Phone,
  Pen,
  LogIn,
  MapPinHouse,
  ShieldPlus,
} from "lucide-react";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";
import { useNavigate } from "react-router-dom";
import instance from "../api/axios.js";
import { toast } from "react-toastify";

// ✅ Leaflet
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loading1 } from "../utils/Constants.jsx";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const Userprofile = ({ Click }) => {
  const navigate = useNavigate();
  const pageRef = useRef();

  const [showAll, setShowAll] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);

  // Fetch current user
  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await instance.get(
        "/user/current-user",
      );

      const currentUser = res.data.user;

      if (!currentUser || !currentUser._id) throw new Error("No user found");

      setUser(currentUser);
      setVerified(currentUser.verification || false);
      setServices(
        currentUser.active_services?.map((s) => ({
          name: s.service_name,
          date: s.start_date,
        })) || []
      );

      return currentUser;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      setError("Failed to fetch current user");
      setUser(null);
      setServices([]);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const downloadcetrificate = async () => {
    try {
      const result = await instance.get("/certificate", {
        responseType: "blob",
      });

      const contentType = result.headers["content-type"];
      if (contentType && contentType.includes("application/json")) {
        const reader = new FileReader();
        reader.onload = () => {
          const error = JSON.parse(reader.result);
          toast.error("server  error");
        };
        reader.readAsText(result.data);
        return;
      }

      const url = window.URL.createObjectURL(new Blob([result.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "certificate.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error("Please upload your photo to download certificate");
    }
  };

  const handleDownload = async (userId) => {
    try {
      const { data } = await instance.get(
        `/agreement/download-agreement/${userId}`
      );
      if (!data.pdf) return toast.error("PDF not found");

      const byteCharacters = atob(data.pdf.split(",")[1]);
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
      toast.error(err.response?.data?.message || err.message);
    }
  };

  // Loading and error UI
  if (loading) return <div className="w-full h-full flex justify-center items-center">
    <Loading1 />
  </div>;
  if (error) return <p className="text-center text-red-500 mt-10">{error}</p>;
  if (!user)
    return <p className="text-center text-gray-500 mt-10">No users found.</p>;

  const visibleServices = showAll ? services : services.slice(0, 5);
  const hiddenCount = services.length - visibleServices.length;
  const expiry = new Date(user.expiry_date);
  const today = new Date();
  const diffDays = Math.max(
    0,
    Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
  );

  // ✅ Coordinates from DB
  const lat = user?.location_link?.lat
    ? parseFloat(user.location_link.lat)
    : 9.9663785;
  const lng = user?.location_link?.lng
    ? parseFloat(user.location_link.lng)
    : 76.3145333;

  return (
    <div
      key={user._id || user.centre_id}
      className="bg-white rounded-2xl  p-6 space-y-6"
    >
      {/* ... all your other code unchanged ... */}
      {!(user.trainingScheduled) && (<div className="flex justify-end">
        <button onClick={() => { navigate("/schedule-training") }} className="px-2 py-1 cursor-pointer border border-[#22BCA6] text-[#22BCA6] font-medium rounded-lg bg-[#EEF8F7]">
          Schedule Training
        </button>
      </div>)}

      {/* User Info */}
      <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-gray-300 pb-4 uppercase">
        <div className="relative w-[90px] h-[90px]">
          <div className="w-full h-full bg-gray-100 rounded-full flex items-center justify-center shadow-md ">
            <img
              src={user?.profile_pic ?? "/fallbackprofile.jpg"}
              alt={user?.name || "User"}
              className="w-[90px] h-[90px] rounded-full border-2 border-white object-cover"
            />
          </div>
          {verified && (
            <CheckBadgeIcon className='absolute top-[-1px] right-[-12px] w-7 h-7 text-blue-500 max-sm:w-6 max-sm:h-6' />
          )}
        </div>
        <div className="text-center sm:text-left">
          <h2 className="text-xl sm:text-2xl font-semibold flex items-center gap-2 text-gray-600">
            {user.name || "-"}
            <span
              className={`px-3 py-1 rounded-full text-xs sm:text-sm ${user.status === "active"
                ? "bg-green-500 text-white"
                : "bg-gray-400 text-white"
                }`}
            >
              {user.status || "-"}
            </span>
          </h2>
          <p className="px-3 py-1 bg-gray-100 text-xs text-gray-600 rounded-full mt-2 inline-block">
            ID: {user.centre_id || "-"}
          </p>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
            <div className="flex items-center gap-2 sm:gap-3 bg-gray-100 text-gray-700 rounded-lg text-xs sm:text-sm w-fit p-2">
              <Gift size={16} color="blue" /> <span className="font-semibold">{user.remarks}</span>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="space-y-6 p-2 sm:p-4">
          {/* Active Services */}
          <div>
            <h3 className="text-lg font-semibold uppercase text-gray-500 mb-3">Active Services</h3>
            <div className="flex flex-wrap uppercase gap-2">
              {visibleServices.map((s, i) => (
                <span
                  key={i}
                  className="px-2 py-1 bg-[#22C55D] text-white rounded-full text-xs flex items-center gap-1"
                >
                  <CircleCheckBig size={13} /> {s.name}
                </span>
              ))}
            </div>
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

          {/* Quick Actions */}
          <div>
            <h3 className="text-lg font-semibold uppercase text-gray-500 mb-3">Quick Actions</h3>
            <div className="flex flex-col gap-2">
              <button className="flex items-center gap-2 px-4 py-2 bg-[#22BCA6] text-white rounded-md text-sm hover:bg-[#1cad97]"
                onClick={
                  () => {
                    Click()
                    navigate('report')
                  }}
              >
                <History size={18} /> Recent Activity
              </button>
              {user.profile_pic && user.profile_pic !== "" &&
                <button onClick={downloadcetrificate} className="flex items-center gap-2 px-4 py-2 bg-[#22BCA6] text-white rounded-md text-sm hover:bg-[#1cad97]">
                  <Download size={18} /> Download Certificate
                </button>}
              <button className="flex items-center gap-2 px-4 py-2 bg-[#22BCA6] text-white rounded-md text-sm hover:bg-[#1cad97]"
                onClick={
                  () => {
                    Click()
                    navigate('resetpassword')
                  }}
              >
                <Key size={18} /> Change Password
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-[#22BCA6] text-white rounded-md text-sm hover:bg-[#1cad97]"
                onClick={
                  () => {
                    Click()
                    navigate('changedp')
                  }}>
                <Image size={18} /> Change DP
              </button>
              {user.agreementSigned === true && user.agreement?.signature?.data &&
                <button className="flex items-center gap-2 px-4 py-2 bg-[#22BCA6] text-white rounded-md text-sm hover:bg-[#1cad97]"
                  onClick={() => handleDownload(user._id)}
                >
                  <FileText size={18} /> Download Agreement
                </button>}
              {user.trainingScheduled && (<button onClick={() => { navigate("training-history"); Click(); }} className="flex items-center gap-2 px-4 py-2 bg-[#22BCA6] text-white rounded-md text-sm hover:bg-[#1cad97]">
                <GraduationCap size={18} /> Training Status
              </button>)}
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
        {user.secondary_mobile && (<p className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
          <Phone size={16} className="text-gray-500 flex-shrink-0" />Secondary Mobile : {user.secondary_mobile}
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
    </div>
  );



};

export default Userprofile;
