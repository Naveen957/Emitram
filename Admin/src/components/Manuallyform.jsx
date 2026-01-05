import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown } from "lucide-react";
import ManageCategories from "./ManageCategorie";
import api from "../api/axios";
import { useEffect } from "react";
import { Listbox, ListboxButton, ListboxOption, ListboxOptions, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { indiaStates } from "../utils/indiaStates";
import { toast } from "react-toastify";


const Manuallyform = ({ editMode = false, user = null, closefn = () => { }, activeMode = false }) => {
  const navigate = useNavigate();
  const [staff, setStaff] = useState([]);
  const [selectedBDO, setSelectedBDO] = useState(null);
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    password: "",
    confirmPassword: "",
    mobile: "",
    secondaryMobile: "",
    email: "",
    hearAbout: "",
    place: "",
    district: "",
    state: "",
    centreId: "",
    expiryDate: "",
    franchiseFee: "",
    comments: "",
    profile_pic: null,
    pinCode: "",
    //none
    bdo: "",
    maxLogins: 2,
    address: "",
    package_feature: "",
    location_link: "",
    proof_type: "",
    proof_data: "",
    packageName: "",
    trainingScheduled: "false"
  });
  const formatDate = (isoDate) => {
    return isoDate ? isoDate.split("T")[0] : "";
  };
  const districts = selectedState
    ? indiaStates.find((s) => s.name === selectedState)?.districts || []
    : [];

  useEffect(() => {
    fetchStaff();
    if (editMode) {
      addFields();
    }
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await api.get("/staff/getall", { params: { role: "Staff", status: "active" } });
      setStaff(response.data.staffs);
      if (editMode && user.bdo) {
        const matchedBDO = response.data.staffs.find((e) => e.userid === user.bdo._id);
        if (matchedBDO) {
          setSelectedBDO(matchedBDO);
        }
      }

    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files && files.length > 0) {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", formData.fullName);
    data.append("password", formData.password);
    data.append("mobile", formData.mobile);
    data.append("email", formData.email);
    data.append("secondary_mobile", formData.secondaryMobile || "");
    data.append("source", formData.hearAbout || "");
    data.append("expiry_date", formData.expiryDate);
    data.append("franchise_fee", formData.franchiseFee);
    data.append("remarks", formData.comments || "");
    data.append("bdo", selectedBDO?.userid || "");
    data.append("package_feature", formData.package_feature || "");
    data.append("location_link", formData.location_link || "");
    data.append("address", formData.address || "");
    data.append("packageName", formData.packageName || "");
    data.append("trainingScheduled", formData.trainingScheduled === "true");
    if (formData.proof_type !== "" && formData.proof_data !== "") {
      const proof = {
        type: formData.proof_type,
        data: formData.proof_data
      }
      data.append("proof", JSON.stringify(proof));
    }
    const location = {
      state: selectedState,
      district: selectedDistrict,
      place: formData.place,
      pin: formData.pinCode
    };
    data.append("location", JSON.stringify(location));

    if (formData.profile_pic) {
      data.append("profile_pic", formData.profile_pic);
    }

    try {
      const response = await api.post("/user/new-user", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("User created successfully!");
      navigate("/admin");
    } catch (err) {
      toast.error(err.response?.data?.message || "Server Error");
    }
  };

  const addFields = () => {

    setFormData({
      fullName: user.name,
      password: user.password,
      confirmPassword: user.password,
      mobile: user.mobile,
      secondaryMobile: user.secondary_mobile,
      email: user.email,
      hearAbout: user.source,
      place: user.location.place,
      district: user.location.district,
      state: user.location.state,
      centreId: user.centre_id,
      expiryDate: formatDate(user.expiry_date),
      franchiseFee: user.franchise_fee,
      comments: user.remarks,
      profile_pic: user.profile_pic,
      pinCode: user.location.pin,
      bdo: user.bdo?.userid || "",
      maxLogins: user.maxLogins,
      address: user.address,
      package_feature: user.package_feature,
      location_link: "",
      proof_type: user.proof?.type || "",
      proof_data: user.proof?.data || "",
      packageName: user.packageName || "",
      trainingScheduled: user.trainingScheduled ? "true" : "false"
    })
    setSelectedState(user.location.state)
    setSelectedDistrict(user.location.district)

  }

  const handleEdit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", formData.fullName);
    data.append("mobile", formData.mobile);
    data.append("email", formData.email);
    data.append("secondary_mobile", formData.secondaryMobile || "");
    data.append("source", formData.hearAbout || "");
    data.append("expiry_date", formData.expiryDate);
    data.append("franchise_fee", formData.franchiseFee);
    data.append("remarks", formData.comments || "");
    data.append("bdo", selectedBDO?.userid || "");
    data.append("package_feature", formData.package_feature || "");
    data.append("location_link", formData.location_link || "");
    data.append("address", formData.address || "");
    data.append("centre_id", formData.centreId || "");
    data.append("packageName", formData.packageName || "");
    data.append("trainingScheduled", formData.trainingScheduled === "true");
    if (activeMode) {
      data.append("status", "active");
      data.append("password", formData.password || "")
    }
    if (formData.proof_type !== "" && formData.proof_data !== "") {
      const proof = {
        type: formData.proof_type,
        data: formData.proof_data
      }
      data.append("proof", JSON.stringify(proof));
    }
    const location = {
      state: selectedState,
      district: selectedDistrict,
      place: formData.place,
      pin: formData.pinCode
    };
    data.append("location", JSON.stringify(location));

    if (formData.profile_pic) {
      data.append("profile_pic", formData.profile_pic);
    }

    try {
      const response = await api.put(`/user/update-user/${user._id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("User updated successfully!");
      closefn();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };



  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
        {/* Full Name */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name*
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Mobile */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mobile Number*
          </label>
          <input
            type="tel"
            name="mobile"
            value={formData.mobile}
            onChange={handleChange}
            placeholder="Enter your mobile number"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Email */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email Address*
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email address"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            State*
          </label>
          <select
            name="state"
            value={selectedState}
            onChange={(e) => {
              setSelectedState(e.target.value);
              setSelectedDistrict("");
            }}
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Select State</option>
            {indiaStates.map((state) => (
              <option key={state.id} value={state.name}>
                {state.name}
              </option>
            ))}
          </select>
        </div>

        {/* District */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            District*
          </label>
          <select
            name="district"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            disabled={!selectedState}
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500 mb-1"
          >
            <option value="">Select District</option>
            {districts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>))}
          </select>
        </div>

        {/* Place */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Place*
          </label>
          <input
            type="text"
            name="place"
            value={formData.place}
            onChange={handleChange}
            placeholder="Enter your place"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* PIN */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            PIN Code*
          </label>
          <input
            type="number"
            name="pinCode"
            value={formData.pinCode}
            onChange={handleChange}
            placeholder="PIN"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>


        {/* Expiry Date */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiry Date*
          </label>
          <input
            type="date"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <hr className="col-span-2 border-gray-200 border-t-2 my-2"></hr>

        {/* Package */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Package*
          </label>
          <select
            name="packageName"
            value={formData.packageName}
            onChange={handleChange}
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Select an option</option>
            <option value="emitram">Emitram</option>
            <option value="digimitram">Digimitram</option>
            <option value="digigramam">Digigramam</option>
          </select>
        </div>

        {/* Hear About */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            How did you hear about us?*
          </label>
          <select
            name="hearAbout"
            value={formData.hearAbout}
            onChange={handleChange}
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Select an option</option>
            <option value="Google">Google</option>
            <option value="Friend">Friend</option>
            <option value="Advertisement">Advertisement</option>
          </select>
        </div>

        {/* Password */}
        {(!editMode || activeMode) && (<div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Create Password*
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>)}

        {/* Confirm Password */}
        {(!editMode || activeMode) && (<div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password*
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Password"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>)}

        {/* Centre ID */}
        {editMode && !activeMode && (<div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Centre ID*
          </label>
          <input
            type="text"
            name="centreId"
            value={formData.centreId}
            onChange={handleChange}
            placeholder="Enter your centre ID"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>)}


        {/* Secondary Mobile */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Secondary Mobile Number (Optional)
          </label>
          <input
            type="tel"
            name="secondaryMobile"
            value={formData.secondaryMobile}
            onChange={handleChange}
            placeholder="Enter your secondary mobile number"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Franchise Fee */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Franchise Fee*
          </label>
          <input
            type="number"
            name="franchiseFee"
            value={formData.franchiseFee}
            onChange={handleChange}
            placeholder="Enter fee"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* BDO Selection Dropdown */}
        <div className="relative w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            BDO*
          </label>
          <Listbox value={selectedBDO} onChange={setSelectedBDO}>
            <div className="relative">
              <ListboxButton className="relative w-full cursor-pointer rounded-lg border border-gray-300 bg-white py-2.5 pl-3 pr-10 text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 sm:text-sm h-[49px]">
                {selectedBDO ? (
                  <div className="flex items-center gap-2">
                    <img
                      src={selectedBDO.profile_pic || "/images/profile_pic_placeholder.jpeg"}
                      alt={selectedBDO.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <span className="truncate">{selectedBDO.name}</span>
                  </div>
                ) : (
                  <span className="text-gray-400">Select BDO</span>
                )}
                <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </span>
              </ListboxButton>

              <Transition
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <ListboxOptions
                  className="absolute z-50 mt-2 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                >
                  {staff.length > 0 ? (
                    staff.map((person) => (
                      <ListboxOption
                        key={person._id}
                        value={person}
                        className={({ active }) =>
                          `relative cursor-pointer select-none py-2 pl-3 pr-4 rounded-lg mx-1 
                                                                ${active ? 'bg-green-100 text-green-900' : 'text-gray-700'}`
                        }
                      >
                        {({ selected }) => (
                          <div className="flex items-center gap-2">
                            <img
                              src={person.profile_pic || "/images/profile_pic_placeholder.jpeg"}
                              alt={person.name}
                              className="h-6 w-6 rounded-full object-cover"
                            />
                            <span className={`${selected ? 'font-semibold text-green-700' : 'font-normal'}`}>
                              {person.name}
                            </span>
                          </div>
                        )}
                      </ListboxOption>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-gray-400 text-sm">No staff found</div>
                  )}
                </ListboxOptions>
              </Transition>
            </div>
          </Listbox>
        </div>

        {/* Maxminum Login */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Maximum Logins*
          </label>
          <input
            type="number"
            name="maxLogins"
            value={formData.maxLogins}
            onChange={handleChange}
            placeholder="Enter Maximum Logins"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Training */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Training
          </label>
          <select
            name="trainingScheduled"
            value={formData.trainingScheduled}
            onChange={handleChange}
            className="rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
          >
            <option value="false">Needed</option>
            <option value="true">Not Needed</option>
          </select>
        </div>



        {/* Package features */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Package features (Optional)
          </label>
          <input
            type="text"
            name="package_feature"
            value={formData.package_feature}
            onChange={handleChange}
            placeholder="Enter Package Features"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* location_link */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location Link(Optional)
          </label>
          <input
            type="text"
            name="location_link"
            value={formData.location_link}
            onChange={handleChange}
            placeholder="Enter Location link"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* proof */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Proof Id (Optional)
          </label>
          <div className="flex gap-2">
            <select
              name="proof_type"
              value={formData.proof_type}
              onChange={handleChange}
              className=" rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Select Type</option>
              <option value="Aadhar">Aadhar</option>
              <option value="PAN">PAN</option>
            </select>
            {formData.proof_type !== "" ? (<input
              type="text"
              name="proof_data"
              value={formData.proof_data}
              onChange={handleChange}
              placeholder="Enter Number"
              className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
            />) : (<input
              type="text"
              name="proof_data"
              value={formData.proof_data}
              onChange={handleChange}
              placeholder="Enter Number"
              className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
              readOnly
            />)}
          </div>

        </div>

        {/* remarks */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Comments (Optional)
          </label>
          <input
            type="text"
            name="comments"
            value={formData.comments}
            onChange={handleChange}
            placeholder="Enter comments"
            className="w-full rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Address + Upload Section */}
        <div className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-6 pt-6 border-t border-gray-200">
          {/* Address */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address(Optional)
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter address"
              className="w-full h-32 sm:h-40 bg-neutral-100 rounded-lg border border-teal-400 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
          </div>

          {/* Upload Photo */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Upload Profile Photo
            </label>

            <div className="flex flex-col items-center justify-center w-full h-32 sm:h-40 border-2 border-dashed border-teal-400 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors relative">

              <input
                type="file"
                name="profile_pic"
                onChange={handleChange}
                className="hidden"
                id="profile_pic"
                accept="image/jpeg,image/jpg,image/png"
              />

              {formData.profile_pic ? (<label
                htmlFor="profile_pic"
                className="flex flex-col items-center justify-center text-gray-500 text-xs sm:text-sm cursor-pointer text-center p-2"
              >
                {typeof formData.profile_pic !== "string" && (
                  <img
                    src={URL.createObjectURL(formData.profile_pic)}
                    alt="Profile Preview"
                    className="absolute inset-0 w-full h-full object-cover rounded-lg"
                  />
                )}
                {typeof formData.profile_pic === "string" && (
                  <img
                    src={formData.profile_pic}
                    alt="Profile Preview"
                    className="absolute inset-0 w-full h-full object-cover rounded-lg"
                  />
                )}
              </label>) : (<label
                htmlFor="profile_pic"
                className="flex flex-col items-center justify-center text-gray-500 text-xs sm:text-sm cursor-pointer text-center p-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 sm:h-10 sm:w-10 text-[rgb(var(--brand-primary))] mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12V3m0 9l-3-3m3 3l3-3"
                  />
                </svg>

                <span className="text-center">
                  Click to upload or drag and drop
                  <br />
                  <span className="text-xs">JPG, JPEG, PNG (max 1MB, 250×250 px Preferred)</span>
                </span>
              </label>)}


            </div>

            {formData.profile_pic && (
              <p className="text-xs text-gray-600 mt-1">
                Selected: {formData.profile_pic.name || "Uploaded Image"}
              </p>
            )}
          </div>


        </div>

        {/* Buttons */}
        <div className="lg:col-span-2 flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 mt-6 sm:mt-8">
          <button
            type="button"
            className="w-full sm:w-auto px-6 py-2 bg-pink-500 text-white rounded-2xl shadow hover:bg-pink-600 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={formData.packageName === "" ? () => { toast.warn("Please select package") } : editMode ? handleEdit : handleSubmit}
            className="w-full sm:w-auto px-6 py-2 bg-teal-500 text-white rounded-2xl shadow hover:bg-[rgb(var(--brand-primary-hover))] transition-colors font-medium"
          >
            {activeMode ? "Activate User" : editMode ? "Update User" : "Complete Registration"}
          </button>
        </div>
      </div>
    </>
  );
};

export default Manuallyform;