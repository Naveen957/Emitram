import React from "react";
import { Upload } from "lucide-react";
import { toast } from "react-toastify";
import instance from "../api/axios.js";

function AddStaff({ mode = "add", onCancel, onSubmitSuccess, initialData = null }) {
  const initialFormData = {
    name: "",
    mobile: "",
    designation: "",
    official_phone: "",
    joining_date: "",
    email: "",
    password: "",
    salary: "",
    id_proof: null,
    profile_pic: null,
    remarks: "",
  };
  const isEdit = mode === "edit";

  const [formData, setFormData] = React.useState(initialFormData);
  const [designations, setDesignations] = React.useState([]);

  React.useEffect(() => {
    const fetchDesignations = async () => {
      try {
        const res = await instance.get("/designation");
        if (Array.isArray(res.data)) {
          setDesignations(res.data);
        } else if (Array.isArray(res.data.data)) {
          setDesignations(res.data.data);
        } else {
          setDesignations([]);
        }
      } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchDesignations();
  }, []);

  // Prefill data when editing
  React.useEffect(() => {
    if (isEdit && initialData) {
      setFormData({
        ...initialFormData,
        ...initialData,
        joining_date: initialData.joining_date
          ? initialData.joining_date.split("T")[0]
          : "",
        password: "", // don't prefill password
        id_proof: undefined,
        profile_pic: undefined
      });
    }
  }, [isEdit, initialData]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      const file = files[0];
      if (file && file.size > 1024 * 1024) {
        toast.error("File size must be less than 1MB");
        return;
      }
      setFormData({ ...formData, [name]: file });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("mobile", formData.mobile);
      data.append("designation", formData.designation);
      data.append("official_phone", formData.official_phone);
      data.append("joining_date", formData.joining_date);
      data.append("email", formData.email);
      if (!isEdit || formData.password) {
        data.append("password", formData.password);
      }
      data.append("salary", formData.salary);
      data.append("remarks", formData.remarks);

      if (formData.id_proof) data.append("id_proof", formData.id_proof);
      if (formData.profile_pic) data.append("profile_pic", formData.profile_pic);

      let res;
      if (isEdit && initialData?._id) {
        // update staff
        res = await instance.put(`/staff/update/${initialData.userid}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Staff updated successfully!");
      } else {
        // add staff
        res = await instance.post("/staff/add", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Staff added successfully!");
      }

      setFormData(initialFormData);
      if (onSubmitSuccess) onSubmitSuccess(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    if (onCancel) onCancel();
  };

  return (
    <div className="p-5 min-h-screen w-full">
      <h1 className="text-2xl font-bold">{isEdit ? "Edit Staff" : "Add Staff"}</h1>
      <p className="text-gray-500 text-sm mt-1 mb-4">
        {isEdit ? "Update staff details" : "Add a new staff member"}
      </p>

      <form
        onSubmit={handleSubmit}
        className="max-w-5xl mx-auto bg-white rounded-3xl shadow-md p-6 space-y-6"
      >
        <div className="grid grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Name<span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full rounded-lg px-3 py-2 bg-gray-100"
                placeholder="Enter Full Name"
                required
              />
            </div>

            {/* Designation */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Designation<span className="text-red-600">*</span>
              </label>
              <select
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                className="w-full rounded-lg px-3 py-2 bg-gray-100"
                required
              >
                <option value="">Select Designation</option>
                {designations.map((d) => (
                  <option key={d._id || d.id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Joining Date */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Joining Date<span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                name="joining_date"
                value={formData.joining_date}
                onChange={handleChange}
                className="w-full bg-gray-100 rounded-lg px-3 py-2"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Password<span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-gray-100 rounded-lg px-3 py-2"
                placeholder="Enter Password"
                required
                disabled={mode === "edit"}
              />
            </div>

            {/* Govt ID Proof */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Govt ID Proof{!isEdit ? <span className="text-red-600">*</span> : (initialData?.id_proof && <span className="text-red-600"> *Proof Present</span>)}
              </label>
              <label className="flex items-center justify-between w-full bg-gray-100 rounded-lg px-3 py-2 cursor-pointer">
                <span>{formData.id_proof ? formData.id_proof.name : "Choose File"}</span>
                <Upload className="w-5 h-5 text-[rgb(var(--brand-primary))]" />
                <input
                  type="file"
                  name="id_proof"
                  accept="image/*"
                  className="hidden"
                  onChange={handleChange}
                />
              </label>
              <p className="text-xs text-gray-500">JPG, JPEG, PNG (max 1MB)</p>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Personal Phone */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Personal Phone Number<span className="text-red-600">*</span>
              </label>
              <div className="flex">
                <span className="bg-gray-100 rounded-l-lg px-3 py-2 text-sm">+91</span>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  className="flex-1 bg-gray-100 rounded-r-lg px-3 py-2"
                  placeholder="Enter Phone Number"
                  required
                />
              </div>
            </div>

            {/* Official Phone */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Official Phone Number
              </label>
              <div className="flex">
                <span className="bg-gray-100 rounded-l-lg px-3 py-2 text-sm">+91</span>
                <input
                  type="tel"
                  name="official_phone"
                  value={formData.official_phone}
                  onChange={handleChange}
                  className="flex-1 bg-gray-100 rounded-r-lg px-3 py-2"
                  placeholder="Enter Phone Number"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Email ID<span className="text-red-600">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-gray-100 rounded-lg px-3 py-2"
                placeholder="Enter personal email"
              />
            </div>

            {/* Salary */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Salary<span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                className="w-full bg-gray-100 rounded-lg px-3 py-2"
                placeholder="Enter Salary"
              />
            </div>

            {/* Staff Photo */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Staff Photo{!isEdit ? <span className="text-red-600">*</span>:(initialData?.id_proof && <span className="text-red-600"> *Porfile Present</span>)}
              </label>
              <label className="flex items-center justify-between w-full bg-gray-100 rounded-lg px-3 py-2 cursor-pointer">
                <span>
                  {formData.profile_pic ? formData.profile_pic.name : "Choose File"}
                </span>
                <Upload className="w-5 h-5 text-[rgb(var(--brand-primary))]" />
                <input
                  type="file"
                  name="profile_pic"
                  accept="image/*"
                  className="hidden"
                  onChange={handleChange}
                />
              </label>
              <p className="text-xs text-gray-500">
                JPG, JPEG, PNG (max 1MB, 250×250px preferred)
              </p>
            </div>
          </div>
        </div>

        {/* Remarks */}
        <div>
          <label className="block text-sm font-semibold mb-1">Remarks (Optional)</label>
          <textarea
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            className="w-full bg-gray-100 rounded-lg px-3 py-2"
            placeholder="Enter remarks"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={handleCancel}
            className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-[rgb(var(--brand-primary))] text-white px-6 py-2 rounded-lg hover:bg-[rgb(var(--brand-primary-hover))]"
          >
            {isEdit ? "Update" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddStaff;
