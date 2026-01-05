import express, { response } from "express";
import multer from "multer";
import bcrypt from "bcryptjs";
import User from '../models/user.js';
import { verifyUser } from "../middlewares/userAuth.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import { Parser } from "json2csv";
import { generateCentreId } from "../services/generateCentreId.js";
import codes from "../services/stateDistrictCodes.json" with { type: "json" };
import Papa from "papaparse";
import verifyStaffAdmin from "../middlewares/staffAuth.js";
import Finance from '../models/financeReport.js'
import fs from "fs";
import path from "path";
import puppeteer from "puppeteer";
import Training from "../models/training.js";
import { extractLatLng } from "../services/parseLocation.js";
import { sendWelcomeEmail } from "../services/sendWelcome.js";

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get("/getAll", verifyStaffAdmin, async (req, res) => {
  try {
    const {
      status,
      created_at_fromDate, created_at_toDate,
      expiry_fromDate, expiry_toDate,
      centre_id, place, district, bdo, pin, role, days, packageName
    } = req.query;

    let filter = {};

    // ✅ Status filter
    if (status) {
      if (Array.isArray(status)) {
        filter.status = { $in: status };
      } else {
        filter.status = status;
      }
    }

    // ✅ Created_at range
    if (created_at_fromDate || created_at_toDate) {
      filter.created_at = {};
      if (created_at_fromDate) filter.created_at.$gte = new Date(created_at_fromDate);
      if (created_at_toDate) filter.created_at.$lte = new Date(created_at_toDate);
    }

    // ✅ Days filter (overrides created_at if passed)
    if (days) {
      const daysInt = parseInt(days, 10);
      if (!isNaN(daysInt)) {
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - daysInt);
        filter.created_at = { $gte: fromDate };
      }
    }

    // ✅ Expiry date range
    if (expiry_fromDate || expiry_toDate) {
      filter.expiry_date = {};
      if (expiry_fromDate) filter.expiry_date.$gte = new Date(expiry_fromDate);
      if (expiry_toDate) filter.expiry_date.$lte = new Date(expiry_toDate);
    }

    // ✅ Other filters
    if (centre_id) filter.centre_id = centre_id;
    if (bdo) filter.bdo = bdo;
    if (place) filter["location.place"] = place;
    if (district) filter["location.district"] = district;
    if (pin) filter["location.pin"] = pin;
    if (role) filter.role = role;
    if (packageName) filter.packageName = packageName;

    // 🔹 Fetch & format
    const users = await User.find(filter).populate("bdo", "name email mobile role").select("-activeSessions -active_services ").sort({ created_at: -1 });

    const formatted = users.map(u => ({
      ...u.toObject(),
      profile_pic: u.profile_pic?.data
        ? `data:${u.profile_pic.contentType};base64,${u.profile_pic.data.toString("base64")}`
        : null
    }));

    res.json({ success: true, users: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/update/:id", verifyUser, upload.single("profile_pic"), async (req, res) => {
  try {
    const { id } = req.params;

    // Only allow update if:
    // 1. Admin is updating anyone
    // 2. User is updating their own account
    if (req.user.role === "admin" && req.user._id.toString() !== id) {
      return res.status(403).json({ success: false, message: "Not authorized to update this user" });
    }

    // Prepare update data
    let updateData = { ...req.body };
    var restrictedFields = ["password", "location", "proof"];
    // If NOT admin, remove restricted fields
    if (req.user.role !== "admin") {
      restrictedFields = ["expiry_date", "centre_id", "role", "status", ...restrictedFields];

    }
    restrictedFields.forEach(field => delete updateData[field]);
    // If a new profile picture is uploaded
    if (req.file) {
      updateData.profile_pic = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };
    }
    if (typeof req.body.location === "string") {
      try {
        updateData.location = JSON.parse(location);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid location format",
        });
      }
    }
    // ✅ Parse location JSON if string
    if (typeof req.body.proof === "string") {
      try {
        updateData.proof = JSON.parse(proof);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid proof format",
        });
      }
    }
    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true }).select("-profile_pic");

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User updated successfully",
      user: updatedUser
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.put("/change-password/:id", verifyUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    if (req.user.role !== "admin" && req.user._id.toString() !== id) {
      return res.status(403).json({ success: false, message: "Not authorized to update this user" });
    }
    const salt = await bcrypt.genSalt(10);
    const hased = await bcrypt.hash(password.trim(), salt);

    const updatedUser = await User.findByIdAndUpdate(id, { password: hased }, { new: true }).select("-profile_pic");

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User updated successfully",
      user: updatedUser
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Delete user API
router.delete("/delete/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User deleted successfully",
      user: deletedUser
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.get("/get-profile-pic", verifyUser, async (req, res) => {
  try {
    const user = req.user;

    if (!user || !user.profile_pic || !user.profile_pic.data) {
      return res.status(404).send("Image not found");
    }

    res.set("Content-Type", user.profile_pic.contentType || "image/jpeg");
    res.send(user.profile_pic.data);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get("/get/:id", verifyStaffAdmin, async (req, res) => {
  try {
    const id = req.params.id
    const user = await User.findById(id).populate("bdo", "name email mobile").lean()
    if (!user) {
      return res.status(404).send({ success: false, message: "User not found" })
    }
    let profilePicBase64 = null;
    if (user.profile_pic && user.profile_pic.data) {
      profilePicBase64 = `data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString('base64')}`;
    }
    user.profile_pic = profilePicBase64
    res.status(200).send({ success: true, message: "Successfully fetched", user })
  }
  catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
})

router.put("/renew/:id", verifyAdmin, async (req, res) => {
  try {
    const { expiry_date, bdo, amount } = req.body;
    const userid = req.params.id;

    // Update expiry and status if expiry_date given
    if (expiry_date) {
      const updatedUser = await User.findByIdAndUpdate(
        userid,
        { expiry_date, status: "active" },
        { new: true }
      ).select("-profile_pic");

      if (!updatedUser) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
    }

    // Add Finance record if bdo and amount given
    if (amount && Number(amount) !== 0) {
      const financeRecord = new Finance({ user: userid, bdo: bdo ?? undefined, amount, remarks: "Renewal" });
      await financeRecord.save();
    }

    return res.status(201).json({ success: true, message: "Updated successfully" });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});


router.get("/current-user", verifyUser, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("bdo", "name email mobile").lean()

    if (user.profile_pic && user.profile_pic.data) {
      user.profile_pic = `data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString('base64')}`;
    }

    res.send({ success: true, message: "user fetched successfully", user });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

router.post("/new-user", verifyStaffAdmin, upload.single("profile_pic"), async (req, res) => {
  try {
    let {
      name, password, location, mobile, email, source, expiry_date,
      franchise_fee, bdo, secondary_mobile, remarks, maxLogins, address, package_feature, location_link, proof, packageName, trainingScheduled
    } = req.body;

    // ✅ Parse location JSON if string
    if (typeof location === "string") {
      try {
        location = JSON.parse(location);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid location format",
        });
      }
    }
    // ✅ Parse location JSON if string
    if (typeof proof === "string") {
      try {
        proof = JSON.parse(proof);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid proof format",
        });
      }
    }

    // ✅ Validate required fields
    if (
      !name || !password || !mobile || !email ||
      !location?.state || !location?.district || !location?.place || !packageName
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be filled",
      });
    }

    // ✅ Check for duplicates
    const existingUser = await User.findOne({
      $or: [{ email }, { mobile }],
    });
    if (existingUser) {
      let conflictField = existingUser.email === email ? "Email" : "Mobile";
      return res.status(400).json({
        success: false,
        message: `${conflictField} already exists`,
      });
    }

    // ✅ Generate Centre ID
    const centre_id = await generateCentreId(location.state, location.district, null, packageName);
    let hashedPassword;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }
    let loc = undefined
    if (location_link) {
      loc = extractLatLng(location_link);
    }
    // ✅ Build new user
    const newUser = new User({
      name,
      password: hashedPassword || undefined,
      centre_id,
      location,
      mobile,
      email,
      source,
      expiry_date,
      franchise_fee,
      bdo,
      secondary_mobile,
      remarks,
      status: "active",
      maxLogins,
      profile_pic: req.file
        ? { data: req.file.buffer, contentType: req.file.mimetype }
        : undefined,
      address,
      package_feature,
      location_link: loc,
      proof,
      packageName,
      trainingScheduled
    });

    // ✅ Save
    const savedUser = await newUser.save();
    if (franchise_fee) {
      const financeRecord = new Finance({ user: savedUser._id, bdo: bdo ?? undefined, amount: franchise_fee, remarks: "New franchise" });
      await financeRecord.save();
    }

    sendWelcomeEmail(savedUser._id)
      .then(res => console.log("Welcome email sent:", res))
      .catch(err => console.error("Welcome email error:", err));

    res.status(201).json({
      success: true,
      message: "New user created successfully",
      data: savedUser,
    });

  } catch (err) {
    // ✅ Handle Mongo duplicate key error
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`,
      });
    }

    res.status(500).json({
      success: false,
      message: err.message || "Server error",
    });
  }
});



router.get("/counts", async (req, res) => {
  try {
    const now = new Date();

    // Utility function to calculate increments
    const getIncrements = async (status) => {
      const days = [30, 60, 120, 180, 365];
      const increments = {};

      for (let d of days) {
        const fromDate = new Date();
        fromDate.setDate(now.getDate() - d);

        let filter = { status, created_at: { $gte: fromDate } };

        if (status === "active") {
          filter = {
            status: "active",
            expiry_date: { $gte: now },
            created_at: { $gte: fromDate }
          };
        }

        if (status === "inactive") {
          filter = {
            $or: [
              { status: "inactive", created_at: { $gte: fromDate } },
              { expiry_date: { $lt: now, $gte: fromDate } }
            ]
          };
        }

        const countInRange = await User.countDocuments(filter);

        // total users for this category
        let totalStatusCount;
        if (status === "active") {
          totalStatusCount = await User.countDocuments({
            status: "active",
            expiry_date: { $gte: now }
          });
        } else if (status === "inactive") {
          totalStatusCount = await User.countDocuments({
            $or: [
              { status: "inactive" },
              { expiry_date: { $lt: now } }
            ]
          });
        } else {
          totalStatusCount = await User.countDocuments({ status: "new" });
        }

        increments[`day_${d}`] =
          totalStatusCount > 0
            ? ((countInRange / totalStatusCount) * 100).toFixed(2)
            : 0;
      }

      return increments;
    };

    // Prepare counts
    const totalUsers = await User.countDocuments({ role: "user" });

    const activeUsers = await User.countDocuments({
      role: "user",
      status: "active",
      expiry_date: { $gte: now }
    });

    const inactiveUsers = await User.countDocuments({
      role: "user",
      $or: [
        { status: "inactive" },
        { role: { $lt: now } }
      ]
    });

    const newUsers = await User.countDocuments({ status: "new" });

    // === FINANCE (Revenue) ===
    const days = [30, 60, 90, 180, 365];
    const amount = {};
    const increment = {};

    for (let d of days) {
      const fromDate = new Date();
      fromDate.setDate(now.getDate() - d);

      // total in range
      const revenueInRange = await Finance.aggregate([
        { $match: { created_at: { $gte: fromDate } } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]);

      amount[`day_${d}`] = revenueInRange.length > 0 ? revenueInRange[0].total : 0;

      // total revenue overall
      const totalRevenue = await Finance.aggregate([
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]);

      const total = totalRevenue.length > 0 ? totalRevenue[0].total : 0;

      increment[`day_${d}`] = total > 0
        ? ((amount[`day_${d}`] / total) * 100).toFixed(2)
        : 0;
    }

    // === FINAL RESPONSE ===
    let response = {
      success: true,
      totalUsers,
      active_users: {
        count: activeUsers,
        increment: await getIncrements("active")
      },
      inactive_users: {
        count: inactiveUsers,
        decrement: await getIncrements("inactive")
      },
      new_users: {
        count: newUsers,
        increment: await getIncrements("new")
      },
      revenue: {
        amount,
        increment
      }
    };

    res.status(200).json(response);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

router.get("/graph", async (req, res) => {
  try {
    const { bdo } = req.query; // optional filter by BDO
    const matchStage = {};
    if (bdo) {
      matchStage.bdo = new mongoose.Types.ObjectId(bdo);
    }

    // === USERS aggregation ===
    const weeklyUsers = await User.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { year: { $isoWeekYear: "$created_at" }, week: { $isoWeek: "$created_at" } },
          count: { $sum: 1 },
        },
      },
    ]);

    const monthlyUsers = await User.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { year: { $year: "$created_at" }, month: { $month: "$created_at" } },
          count: { $sum: 1 },
        },
      },
    ]);

    // === REVENUE aggregation ===
    const weeklyRevenue = await Finance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { year: { $isoWeekYear: "$created_at" }, week: { $isoWeek: "$created_at" } },
          total: { $sum: "$amount" },
        },
      },
    ]);

    const monthlyRevenue = await Finance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { year: { $year: "$created_at" }, month: { $month: "$created_at" } },
          total: { $sum: "$amount" },
        },
      },
    ]);

    // === FORMAT RESULTS (fill missing with 0) ===
    const weeks = {};
    const weeksRevenue = {};
    for (let i = 1; i <= 12; i++) {
      weeks[`week_${i}`] = 0;
      weeksRevenue[`week_${i}`] = 0;
    }
    weeklyUsers.forEach((w, idx) => {
      // simple mapping: fill sequentially
      weeks[`week_${idx + 1}`] = w.count;
    });
    weeklyRevenue.forEach((w, idx) => {
      weeksRevenue[`week_${idx + 1}`] = w.total;
    });

    const monthNames = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ];

    const months = {};
    const monthsRevenue = {};
    monthNames.forEach((m) => {
      months[m] = 0;
      monthsRevenue[m] = 0;
    });

    monthlyUsers.forEach((m) => {
      months[monthNames[m._id.month - 1]] = m.count;
    });
    monthlyRevenue.forEach((m) => {
      monthsRevenue[monthNames[m._id.month - 1]] = m.total;
    });

    // === FINAL RESPONSE ===
    res.status(200).json({
      users: { weeks, months },
      revenue: { weeks: weeksRevenue, months: monthsRevenue },
    });
  } catch (err) {
    console.error("Error in /graph:", err);
    res.status(500).json({
      success: false,
      message: "Error generating graph data",
    });
  }
});


router.get("/export-users", verifyStaffAdmin, async (req, res) => {
  try {
    const {
      status,
      created_at_from,
      created_at_to,
      expiry_from,
      expiry_to,
      centre_id,
      place,
      district,
      bdo,
      pin,
      role, days, packageName
    } = req.query;

    let query = {};

    if (status) query.status = status;
    if (centre_id) query.centre_id = centre_id;
    if (place) query["location.place"] = place;
    if (district) query["location.district"] = district;
    if (bdo) query.bdo = bdo;
    if (role) query.role = role;
    if (pin) query["location.pin"] = pin;
    if (packageName) query.packageName = packageName;

    // ✅ Date filters
    if (created_at_from || created_at_to) {
      query.created_at = {};
      if (created_at_from) query.created_at.$gte = new Date(created_at_from);
      if (created_at_to) query.created_at.$lte = new Date(created_at_to);
    }

    if (expiry_from || expiry_to) {
      query.expiry_date = {};
      if (expiry_from) query.expiry_date.$gte = new Date(expiry_from);
      if (expiry_to) query.expiry_date.$lte = new Date(expiry_to);
    }
    if (days) {
      const daysInt = parseInt(days, 10);
      if (!isNaN(daysInt)) {
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - daysInt);
        query.created_at = { $gte: fromDate };
      }
    }
    // ✅ Fetch with bdo populated
    const users = await User.find(query)
      .populate("bdo", "name email mobile") // only pick fields you need
      .lean();

    if (!users || users.length === 0) {
      return res.status(404).json({ success: false, message: "No users found" });
    }

    // ✅ Add a safe "bdo_name" field
    const formattedUsers = users.map((u) => ({
      ...u,
      bdo_name: u.bdo?.name || "", // fallback empty if no BDO
      bdo_email: u.bdo?.email || "",
      bdo_mobile: u.bdo?.mobile || ""
    }));

    // ✅ Pick fields for CSV
    const fields = [
      { label: "User ID", value: "_id" },
      { label: "Centre ID", value: "centre_id" },
      { label: "Name", value: "name" },
      { label: "Email", value: "email" },
      { label: "Mobile", value: "mobile" },
      { label: "Secondary Mobile", value: "secondary_mobile" },
      { label: "State", value: "location.state" },
      { label: "District", value: "location.district" },
      { label: "Place", value: "location.place" },
      { label: "Pin", value: "location.pin" },
      { label: "Source", value: "source" },
      { label: "Franchise Fee", value: "franchise_fee" },
      { label: "BDO Name", value: "bdo_name" },
      { label: "Expiry Date", value: "expiry_date" },
      { label: "Remarks", value: "remarks" },
      { label: "Status", value: "status" },
      { label: "Created At", value: "created_at" },
      { label: "Package", value: "packageName" },
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(formattedUsers);

    res.header("Content-Type", "text/csv");
    res.attachment("users.csv");
    return res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to export CSV" });
  }
});

// reset-password route
router.put("/reset-password", verifyUser, async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const admin = await User.findById(req.user._id);
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isMatch = await bcrypt.compare(oldPassword, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    const hashed = await bcrypt.hash(newPassword, 10)
    admin.password = hashed;
    await admin.save();

    return res.json({ success: true, message: "Password updated successfully" });
  }
  catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// import-csv route
router.post("/import-csv", verifyAdmin, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "CSV file is required" });
    }

    const fileContent = req.file.buffer.toString("utf8");
    const parsed = Papa.parse(fileContent, { header: true, skipEmptyLines: true });

    const rows = parsed.data;
    const failedRows = [];
    const validUsers = [];

    // ✅ Cache to track centre_id counters for each (state-district-package)
    const centreCounters = {};

    for (const row of rows) {
      try {
        // ✅ Required fields check
        if (!row.Name || !row.Password || !row.Mobile || !row.State || !row.District || !row["Package"]) {
          throw new Error("Missing required fields (Name, Password, Mobile, State, District, Package)");
        }

        const state = row.State.trim();
        const district = row.District.trim();
        const packageName = row["Package"].trim().toLowerCase();

        // ✅ Validate state & district
        const stateInfo = codes[state];
        if (!stateInfo) throw new Error(`Invalid state: ${state}`);
        if (!stateInfo.districts[district]) {
          throw new Error(`Invalid district '${district}' for state '${state}'`);
        }

        if (!["emitram", "digimitram", "digigramam"].includes(packageName)) {
          throw new Error(`Invalid package '${packageName}'`);
        }

        // ✅ Uniqueness checks
        const existsMobile = await User.findOne({ mobile: row.Mobile.trim() });
        if (existsMobile) throw new Error(`Mobile already exists: ${row.Mobile}`);

        if (row.Email?.trim()) {
          const existsEmail = await User.findOne({ email: row.Email.trim() });
          if (existsEmail) throw new Error(`Email already exists: ${row.Email}`);
        }

        // ✅ Handle Centre ID
        let centre_id;
        let center = null;

        if (row["Centre id"] && !isNaN(row["Centre id"].trim()) && row["Centre id"].trim() !== "") {
          // If CSV has centre id, use that
          center = Number(row["Centre id"].trim());
        }

        if (center !== null) {
          // Use provided number directly
          const stateCode = stateInfo.code;
          const districtCode = stateInfo.districts[district];
          let prefix = `${stateCode}/${districtCode}`;
          if (packageName === "digimitram") prefix += "/DM";
          else if (packageName === "digigramam") prefix += "/DG";
          centre_id = `${prefix}/${center}`;
        } else {
          // Auto-generate next number
          const key = `${state}-${district}-${packageName}`;
          if (!centreCounters[key]) {
            // Fetch last used number once for this combo
            const stateCode = stateInfo.code;
            const districtCode = stateInfo.districts[district];

            const suffix =
              packageName === "digimitram"
                ? "/DM/"
                : packageName === "digigramam"
                ? "/DG/"
                : "/";

            const regex = new RegExp(`^${stateCode}/${districtCode}${suffix}\\d+$`);

            const lastUser = await User.aggregate([
              { $match: { centre_id: { $regex: regex } } },
              {
                $project: {
                  num: { $toInt: { $arrayElemAt: [{ $split: ["$centre_id", "/"] }, -1] } },
                },
              },
              { $sort: { num: -1 } },
              { $limit: 1 },
            ]);

            centreCounters[key] = lastUser.length > 0 ? lastUser[0].num : 3000;
          }

          // Increment locally
          centreCounters[key]++;
          const nextNumber = centreCounters[key];

          const stateCode = stateInfo.code;
          const districtCode = stateInfo.districts[district];
          let prefix = `${stateCode}/${districtCode}`;
          if (packageName === "digimitram") prefix += "/DM";
          else if (packageName === "digigramam") prefix += "/DG";
          centre_id = `${prefix}/${nextNumber}`;
        }

        // ✅ Find BDO if any
        const bdo = await User.findOne({ mobile: row["BDO Number"]?.trim() });

        // ✅ Hash password
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(row.Password.trim(), salt);

        // ✅ Parse lat/lng
        const loc = row["Location Link"] ? extractLatLng(row["Location Link"]) : undefined;

        // ✅ Parse training complete
        const trainingScheduled = row["Training Complete"]?.toString().toUpperCase() === "TRUE";
        const agreementSigned = row["Agreement Signed"]?.toString().toUpperCase() === "TRUE";

        // ✅ Parse and validate dates
        const createdAt = row["Created at"] ? parseCsvDate(row["Created at"]) : undefined;
        const expiryDate = row["Expiry Date"] ? parseCsvDate(row["Expiry Date"]) : null;
        if (createdAt && isNaN(createdAt)) throw new Error(`Invalid Created at: ${row["Created at"]}`);
        if (expiryDate && isNaN(expiryDate)) throw new Error(`Invalid Expiry Date: ${row["Expiry Date"]}`);

        // ✅ Construct User object
        validUsers.push({
          name: row.Name.trim(),
          password: hashed,
          centre_id,
          location: {
            state,
            district,
            place: row.Place || "",
            pin: row.Pin || "",
          },
          mobile: row.Mobile.trim(),
          email: row.Email?.trim() || "",
          secondary_mobile: row["Secondary Mobile"]?.trim(),
          source: row.Source || "",
          franchise_fee: row["Franchise Fee"] || "",
          remarks: row.Remarks || "",
          status: row.Status?.toLowerCase() || "new",
          expiry_date: expiryDate,
          bdo: bdo ? bdo._id : null,
          created_at: createdAt,
          packageName: row["Package"],
          address: row.Address || "",
          package_feature: row["Package Feature"] || "",
          location_link: loc,
          trainingScheduled,
          agreementSigned,
        });
      } catch (err) {
        failedRows.push({ ...row, Error: err.message });
      }
    }

    // ✅ Insert valid users (with robust error handling)
    let newUsers = [];
    if (validUsers.length > 0) {
      try {
        newUsers = await User.insertMany(validUsers, { ordered: false });
      } catch (bulkErr) {
        console.warn("Partial insert error:", bulkErr?.writeErrors?.length || 0, "errors");

        // ✅ Collect failed documents
        if (bulkErr?.writeErrors?.length) {
          bulkErr.writeErrors.forEach((e) => {
            const idx = e.index;
            failedRows.push({ ...validUsers[idx], Error: e.errmsg || e.message });
          });
        }

        // ✅ Recover successfully inserted users
        const failedMobiles = failedRows.map((f) => f.Mobile?.trim());
        const insertedMobiles = validUsers
          .map((u) => u.mobile)
          .filter((m) => !failedMobiles.includes(m));

        newUsers = await User.find({ mobile: { $in: insertedMobiles } });
      }

      // ✅ Finance records
      await Promise.all(
        newUsers.map(async (u) => {
          if (u.franchise_fee) {
            const financeRecord = new Finance({
              user: u._id,
              bdo: u.bdo ?? undefined,
              amount: u.franchise_fee,
              remarks: "New franchise",
            });
            await financeRecord.save();
          }
        })
      );
    }

    // ✅ Generate error CSV
    let errorCsv = null;
    if (failedRows.length > 0) {
      const parser = new Parser();
      errorCsv = parser.parse(failedRows);
    }

    res.status(200).json({
      success: true,
      message: "CSV processed",
      inserted: newUsers.length,
      failed: failedRows.length,
      errorCsv,
    });
  } catch (err) {
    console.error("Import CSV Error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
});

// router.get("/get/:id", verifyStaffAdmin, async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id).populate("bdo", "name email mobile role").lean();
//     if (!user) return res.status(404).json({ success: false, message: "User not found" });

//     if(user.profile_pic && user.profile_pic.data){
//       user.profile_pic = `data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString('base64')}`;
//     }

//     res.json(user);
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });



router.put("/verification/:id", verifyAdmin, async (req, res) => {
  try {
    const id = req.params.id
    const user = await User.findById(id).select("-profile_pic")
    if (!user) {
      return res.status(500).json({ success: false, message: "User not found" });
    }
    const updateduser = await User.findByIdAndUpdate(
      id,
      { verification: !user.verification },
      { new: true }
    ).select("-profile_pic");
    res.status(201).json({ success: true, message: "Successfully updated", verification: updateduser.verification });
  }
  catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
})

router.put("/active-services/:id", verifyAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const active_services = req.body;  // Expecting array of services

    if (!Array.isArray(active_services)) {
      return res.status(400).json({ success: false, message: "active_services should be an array" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { active_services },  // Overwrites the list
      { new: true }
    ).select("active_services");

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Active services updated successfully",
      active_services: updatedUser.active_services
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/active-services/:id", verifyUser, async (req, res) => {
  try {
    const id = req.params.id;

    const user = await User.findById(id).select("active_services");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      active_services: user.active_services
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/update-user/:id", verifyUser, upload.single("profile_pic"), async (req, res) => {
  try {
    const id = req.params.id;
    let {
      name, location, mobile, email, source, expiry_date,
      franchise_fee, bdo, secondary_mobile, remarks,
      maxLogins, address, package_feature, location_link, proof, status, password, packageName, trainingScheduled
    } = req.body;

    // ✅ Parse location if sent as string
    if (typeof location === "string") {
      try {
        location = JSON.parse(location);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid location format",
        });
      }
    }

    // ✅ Parse proof if sent as string
    if (typeof proof === "string") {
      try {
        proof = JSON.parse(proof);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid proof format",
        });
      }
    }
    let hashedPassword;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }

    // ✅ Build update object dynamically
    const updateData = {
      name,
      location,
      mobile,
      email,
      source,
      expiry_date,
      franchise_fee,
      bdo,
      secondary_mobile,
      remarks,
      maxLogins,
      address,
      package_feature,
      proof,
      packageName,
      trainingScheduled
    };
    if (status) updateData.status = status
    if (password) updateData.password = hashedPassword
    if (location_link) {
      const loc = extractLatLng(location_link);
      if (loc) {
        updateData.location_link = loc
      }
    }
    // ✅ Fetch user first
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!user.centre_id && user.role === "user" && (user.packageName || packageName)) {
      const centre_id = await generateCentreId(
        (req.body.location?.state) ?? user.location.state,
        (req.body.location?.district) ?? user.location.district,
        null,
        packageName ?? user.packageName
      );

      updateData.centre_id = centre_id;
    }

    if (franchise_fee) {
      const financeRecord = new Finance({ user: user._id, bdo: bdo ?? user.bdo ?? undefined, amount: franchise_fee, remarks: "Renewal" });
      await financeRecord.save();
    }

    // Remove undefined fields (only update what is provided)
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    // ✅ Add profile_pic if uploaded
    if (req.file) {
      updateData.profile_pic = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || "Server error",
    });
  }
});

router.get("/profile-export/:id", verifyStaffAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    let user = await User.findById(id).populate("bdo", "name");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const createdAtFormatted = user.created_at.toLocaleDateString('en-GB');
    const expiryDateFormatted = user.expiry_date
      ? user.expiry_date.toLocaleDateString('en-GB')
      : "N/A";

    const today = new Date();
    const expiryDate = user.expiry_date ? new Date(user.expiry_date) : null;

    let daysRemaining = "N/A";
    if (expiryDate) {
      const diffTime = expiryDate - today;
      daysRemaining = diffTime >= 0
        ? Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + " days"
        : "Expired";
    }

    const training = await Training.findOne({ user: user._id }).populate("trainer", "name")
    let tto = "undifined"
    if (training) tto = training.trainer?.name

    const activeServicerows = user.active_services
      .map((obj) => {
        return `
              <span class="with-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                        class="lucide lucide-circle-check-big">
                        <path d="M21.801 10A10 10 0 1 1 17 3.335" />
                            <path d="m9 11 3 3L22 4" />
                  </svg>
                  <p>${obj.service_name}</p>
              </span>`;
      })
      .join("");


    // Load HTML Template & CSS
    const htmlTemplate = fs.readFileSync(
      path.join(process.cwd(), "templates", "UserProfile.html"),
      "utf-8"
    );
    const cssFile = path.join(process.cwd(), "templates", "UserProfile.css");

    let html = htmlTemplate
      .replace("{{propic}}", user.profile_pic?.data
        ? `<img src="data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString('base64')}" alt="Profile Pic"/>`
        : `<img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRD41FVYIkCGUt1NV9V6FZ1vZx3NdcCK0QQPA&s" alt="Profile Pic"/>`)
      .replace("{{name}}", user.name || "N/A")
      .replace("{{address}}", user.address || "N/A")
      .replace("{{state}}", user.location.state || "N/A")
      .replace("{{district}}", user.location.district || "N/A")
      .replace("{{place}}", user.location.place || "N/A")
      .replace("{{email}}", user.email || "N/A")
      .replace("{{mobile}}", user.mobile || "N/A")
      .replace("{{bdo}}", user.bdo?.name || "NONE")
      .replace("{{centreid}}", user.centre_id || "N/A")
      .replace("{{status}}", user.status || "N/A")
      .replace("{{createdat}}", createdAtFormatted)
      .replace("{{expiry}}", expiryDateFormatted)
      .replace("{{package_feature}}", user.package_feature || "N/A")
      .replace("{{daysRemaining}}", daysRemaining)
      .replace("{{tto}}", tto)
      .replace("{{activeServicerows}}", activeServicerows)

    const browser = await puppeteer.launch();
    const page = await browser.newPage();


    await page.setContent(html, { waitUntil: "networkidle0" });
    await page.addStyleTag({ path: cssFile });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });

    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=user-profile-${user._id}.pdf`,
    });

    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error generating PDF" });
  }
});

router.get("/getAllLocation", verifyAdmin, async (req, res) => {
  try {
    const locations = await User.find({
      location_link: { $exists: true, $ne: null }, status: "active", role: "user"
    }).select("_id name mobile location location_link centre_id");

    return res.status(200).json({ success: true, message: "location fethed", locations });

  }
  catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
})
// ✅ Helper to safely parse DD/MM/YYYY or D/M/YYYY
function parseCsvDate(s) {
  if (!s) return null;
  const str = String(s).trim();
  const parts = str.split(/[\/.\-]/).map(p => p.trim());
  if (parts.length === 3) {
    let [d, m, y] = parts;
    if (y.length === 2) y = "20" + y;
    const dd = parseInt(d, 10);
    const mm = parseInt(m, 10);
    const yy = parseInt(y, 10);
    if (!Number.isFinite(dd) || !Number.isFinite(mm) || !Number.isFinite(yy))
      return new Date(str);
    return new Date(yy, mm - 1, dd); // month 0-based
  }
  return new Date(str);
}
router.get("/centreid", async (req, res) => {
  try {
    const center = await generateCentreId("Kerala", "Kannur", null, "emitram")
    res.status(400).json({ success: true, center })
  }
  catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
})

export default router;