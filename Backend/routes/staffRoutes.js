import express, { response } from "express";
import mongoose from "mongoose";
import multer from "multer";
import User from '../models/user.js';
import Finance from "../models/financeReport.js";
import Staff from "../models/staff.js";
import fs from "fs";
import path from "path";
import puppeteer from "puppeteer";
import user from "../models/user.js";
import { verifyUser } from "../middlewares/userAuth.js";
import Training from "../models/training.js";
import TrainingSchedule from "../models/trainingSchedule.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import verifyStaffAdmin from "../middlewares/staffAuth.js";
import  {generateStaffId}  from "../services/generateStaffId.js";

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post(
  "/add",
  verifyAdmin,
  upload.fields([
    { name: "profile_pic", maxCount: 1 },
    { name: "id_proof", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const {
        name,
        mobile,
        email,
        password,
        remarks,
        designation,
        official_phone,
        joining_date,
        salary,
        location, // optional
      } = req.body;

      // ✅ Required fields check (location not mandatory anymore)
      if (!name || !password || !mobile || !email) {
        return res.status(400).json({
          success: false,
          message: "Name, Mobile, Email, and Password are required",
        });
      }

      // ✅ Check for duplicates (mobile/email)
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

      // Parse location if sent as JSON string (since form-data often sends as text)
      let parsedLocation = null;
      if (location) {
        try {
          parsedLocation = typeof location === "string" ? JSON.parse(location) : location;
        } catch (e) {
          return res.status(400).json({
            success: false,
            message: "Invalid location format. Must be JSON",
          });
        }
      }
      const staffId = await generateStaffId();

      // ✅ 1. Create User
      const user = new User({
        name,
        mobile,
        email,
        password,
        remarks,
        ...(parsedLocation && {
          location: {
            state: parsedLocation.state,
            district: parsedLocation.district,
            place: parsedLocation.place,
            pin: parsedLocation.pin,
          },
        }),
        profile_pic: req.files?.profile_pic
          ? {
            data: req.files.profile_pic[0].buffer,
            contentType: req.files.profile_pic[0].mimetype,
          }
          : undefined,
        role: "staff",
        status: "active",
        maxLogins: 10
      });

      await user.save();
      
      // ✅ 2. Create Staff linked to this User
      const staff = new Staff({
        staffId,
        user: user._id,
        designation,
        official_phone,
        joining_date: joining_date || Date.now(),
        salary,
        id_proof: req.files?.id_proof
          ? {
            data: req.files.id_proof[0].buffer,
            contentType: req.files.id_proof[0].mimetype,
          }
          : undefined,
        
      });

      await staff.save();

      return res.status(201).json({
        success: true,
        message: "Staff created successfully",
        user,
        staff,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
);

router.get("/getAll", verifyUser, async (req, res) => {
  try {
    const { role, status } = req.query;

    // Build base query
    let query = Staff.find()
      .populate("user", "-activeSessions -password")
      .populate("designation");

    // Apply filters after population
    let staffs = await query;

    // Filter by designation.role if query is given
    if (role) {
      staffs = staffs.filter(staff => staff.designation?.role === role);
    }

    // Filter by user.status if query is given
    if (status) {
      staffs = staffs.filter(staff => staff.user?.status === status);
    }

    // Format response
    const formatted = staffs.map(staff => {
      const user = staff.user?.toObject?.() || staff.user;

      return {
        _id: staff._id,
        userid: user?._id,
        name: user?.name,
        mobile: user?.mobile,
        email: user?.email,
        status: user?.status,
        role: user?.role,
        remarks: user?.remarks,
        created_at: user?.created_at,
        profile_pic: user?.profile_pic?.data
          ? `data:${user.profile_pic.contentType};base64,${user.profile_pic.data.toString("base64")}`
          : null,

        designation_name: staff.designation?.name || null,
        designation_role: staff.designation?.role || null, // ✅ Added so you can see it directly
        official_phone: staff.official_phone,
        joining_date: staff.joining_date,
        salary: staff.salary,
        designation:staff.designation?._id || null,
        id_proof:staff.id_proof ||null,
        staffid:staff.staffId || null
      };
    });

    // ✅ Sort: active → new → inactive
    formatted.sort((a, b) => {
      const order = { active: 1, new: 2, inactive: 3 };
      return (order[a.status] || 4) - (order[b.status] || 4);
    });

    res.json({ success: true, staffs: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});



router.put(
  "/update/:id", // :id is the userId
  verifyAdmin,
  upload.fields([
    { name: "profile_pic", maxCount: 1 },
    { name: "id_proof", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const userId = req.params.id;
      const {
        name,
        mobile,
        email,
        password,
        remarks,
        designation,
        official_phone,
        joining_date,
        salary,
        location, // optional
      } = req.body;

      // ✅ Check if user exists
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // ✅ Parse location if present
      let parsedLocation = null;
      if (location) {
        try {
          parsedLocation =
            typeof location === "string" ? JSON.parse(location) : location;
        } catch (e) {
          return res.status(400).json({
            success: false,
            message: "Invalid location format. Must be JSON",
          });
        }
      }

      // ✅ Update User fields
      if (name) user.name = name;
      if (mobile) user.mobile = mobile;
      if (email) user.email = email;
      if (password) user.password = password; // hash if needed
      if (remarks) user.remarks = remarks;

      if (parsedLocation) {
        user.location = {
          state: parsedLocation.state,
          district: parsedLocation.district,
          place: parsedLocation.place,
          pin: parsedLocation.pin,
        };
      }

      if (req.files?.profile_pic) {
        user.profile_pic = {
          data: req.files.profile_pic[0].buffer,
          contentType: req.files.profile_pic[0].mimetype,
        };
      }

      await user.save();

      // ✅ Find staff document
      const staff = await Staff.findOne({ user: userId });
      if (!staff) {
        return res.status(404).json({
          success: false,
          message: "Staff record not found",
        });
      }

      // ✅ Update Staff fields
      if (designation) staff.designation = designation;
      if (official_phone) staff.official_phone = official_phone;
      if (joining_date) staff.joining_date = joining_date;
      if (salary) staff.salary = salary;

      if (req.files?.id_proof) {
        staff.id_proof = {
          data: req.files.id_proof[0].buffer,
          contentType: req.files.id_proof[0].mimetype,
        };
      }

      await staff.save();

      return res.status(200).json({
        success: true,
        message: "Staff updated successfully",
        user,
        staff,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({
        success: false,
        error: err.message,
      });
    }
  }
);

router.get("/financeall", verifyUser, async (req, res) => {
  try {
    const { user, bdo, amount, days } = req.query;
    let filter = {};

    if (user) filter.user = user;
    if (bdo) filter.bdo = bdo;
    if (amount) filter.amount = amount;

    // ✅ Days filter
    if (days && !isNaN(days)) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - Number(days));
      filter.created_at = { $gte: cutoffDate };
    }

    const reports = await Finance.find(filter)
      .populate("user", "name profile_pic status email mobile")
      .populate("bdo", "name profile_pic status email mobile")
      .sort({ created_at: -1 });

    const formattedReports = reports.map((report) => {
      const reportObj = report.toObject();

      // Format user profile picture
      if (reportObj.user && reportObj.user.profile_pic?.data) {
        reportObj.user.profile_pic = `data:${reportObj.user.profile_pic.contentType};base64,${reportObj.user.profile_pic.data.toString("base64")}`;
      } else if (reportObj.user) {
        reportObj.user.profile_pic = null;
      }

      // Format bdo profile picture
      if (reportObj.bdo && reportObj.bdo.profile_pic?.data) {
        reportObj.bdo.profile_pic = `data:${reportObj.bdo.profile_pic.contentType};base64,${reportObj.bdo.profile_pic.data.toString("base64")}`;
      } else if (reportObj.bdo) {
        reportObj.bdo.profile_pic = null;
      }

      return reportObj;
    });

    res.status(200).json({ success: true, reports: formattedReports });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || "Server error",
    });
  }
});


router.put("/finance/:id", verifyUser, async (req, res) => {
  try {
    const { amount } = req.body;

    if (amount === undefined) {
      return res.status(400).json({ success: false, message: "Amount is required" });
    }

    const updatedFinance = await Finance.findByIdAndUpdate(
      req.params.id,
      { amount },
      { new: true } // return the updated document
    );

    if (!updatedFinance) {
      return res.status(404).json({ success: false, message: "Finance record not found" });
    }

    res.status(200).json({ success: true, message: "Amount updated", data: updatedFinance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || "Server error" });
  }
});


router.delete("/finance/:id", verifyUser, async (req, res) => {
  try {
    const finance = await Finance.findById(req.params.id); // <-- add await

    if (!finance) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    await finance.deleteOne(); // or Finance.findByIdAndDelete(req.params.id)

    res.status(200).json({ success: true, message: "Report deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || "Server error" });
  }
});

router.get("/bdo-stats", verifyStaffAdmin, async (req, res) => {
  try {
    const { bdo, days } = req.query;
    const now = new Date();
    const daysInt = days ? parseInt(days) : null;

    let currentStart = null;
    let previousStart = null;

    if (daysInt) {
      currentStart = new Date(now);
      currentStart.setDate(now.getDate() - daysInt);

      previousStart = new Date(currentStart);
      previousStart.setDate(previousStart.getDate() - daysInt);
    }

    // ---------- Filters ----------
    const userFilter = { role: "user" };
    if (bdo) userFilter.bdo = bdo;

    const financeFilter = {};
    if (bdo) financeFilter.bdo = new mongoose.Types.ObjectId(bdo);

    // ---------- 1️⃣ Number of New Franchise ----------
    let currentFranchise = 0;
    let previousFranchise = 0;

    if (daysInt) {
      currentFranchise = await User.countDocuments({
        ...userFilter,
        created_at: { $gte: currentStart, $lte: now },
      });

      previousFranchise = await User.countDocuments({
        ...userFilter,
        created_at: { $gte: previousStart, $lt: currentStart },
      });
    } else {
      currentFranchise = await User.countDocuments(userFilter);
    }

    const franchiseGrowth = daysInt
      ? previousFranchise > 0
        ? (((currentFranchise - previousFranchise) / previousFranchise) * 100).toFixed(2)
        : currentFranchise > 0
          ? 100
          : 0
      : 0;

    // ---------- 2️⃣ Awaiting Approval ----------
    const awaitingApproval = await User.countDocuments({
      ...userFilter,
      status: "new",
    });

    // ---------- 3️⃣ Total Revenue ----------
    const totalRevenueResult = await Finance.aggregate([
      { $match: financeFilter },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalRevenue = totalRevenueResult[0]?.total || 0;

    // ---------- 4️⃣ MOM Revenue ----------
    let currentRevenue = 0;
    let previousRevenue = 0;

    if (daysInt) {
      const currentRevenueResult = await Finance.aggregate([
        { $match: { ...financeFilter, created_at: { $gte: currentStart, $lte: now } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);
      currentRevenue = currentRevenueResult[0]?.total || 0;

      const previousRevenueResult = await Finance.aggregate([
        { $match: { ...financeFilter, created_at: { $gte: previousStart, $lt: currentStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);
      previousRevenue = previousRevenueResult[0]?.total || 0;
    }

    const momRevenue = daysInt ? currentRevenue - previousRevenue : 0;
    const momGrowth = daysInt
      ? previousRevenue > 0
        ? (((currentRevenue - previousRevenue) / previousRevenue) * 100).toFixed(2)
        : currentRevenue > 0
          ? 100
          : 0
      : 0;

    // ---------- 5️⃣ Renewal ----------
    let renewalCount = 0;
    if (daysInt) {
      renewalCount = await User.countDocuments({
        ...userFilter,
        expiry_date: { $gte: currentStart, $lte: now },
      });
    } else {
      renewalCount = await User.countDocuments({
        ...userFilter,
        expiry_date: { $exists: true, $ne: null },
      });
    }

    res.json({
      success: true,
      stats: {
        newFranchise: {
          count: currentFranchise,
          percentage: `${franchiseGrowth}%`,
        },
        awaitingApproval: {
          count: awaitingApproval,
          percentage: "+0%", // not time-based
        },
        totalRevenue: {
          count: totalRevenue,
          percentage: daysInt ? `${momGrowth}%` : "+0%",
        },
        momRevenue: {
          count: momRevenue,
          percentage: daysInt ? `${momGrowth}%` : "+0%",
        },
        renewal: {
          count: renewalCount,
          percentage: daysInt ? `${momGrowth}%` : "+0%",
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || "Server error" });
  }
});

router.get("/bdo-sales-report", verifyStaffAdmin, async (req, res) => {
  try {
    const { bdo, days } = req.query;
    const now = new Date();
    const daysInt = days ? parseInt(days) : null;

    let currentStart = null;
    let previousStart = null;

    const user123 = await User.findById(bdo);

    if (daysInt) {
      currentStart = new Date(now);
      currentStart.setDate(now.getDate() - daysInt);

      previousStart = new Date(currentStart);
      previousStart.setDate(previousStart.getDate() - daysInt);
    }

    // ---------- Filters ----------
    const userFilter = { role: "user" };
    if (bdo) userFilter.bdo = bdo;

    const financeFilter = {};
    if (bdo) financeFilter.bdo = new mongoose.Types.ObjectId(bdo);

    // ---------- New Franchise ----------
    let currentFranchise = 0;
    let previousFranchise = 0;
    if (daysInt) {
      currentFranchise = await User.countDocuments({
        ...userFilter,
        created_at: { $gte: currentStart, $lte: now },
      });
      previousFranchise = await User.countDocuments({
        ...userFilter,
        created_at: { $gte: previousStart, $lt: currentStart },
      });
    } else {
      currentFranchise = await User.countDocuments(userFilter);
    }

    const franchiseGrowth = daysInt
      ? previousFranchise > 0
        ? (((currentFranchise - previousFranchise) / previousFranchise) * 100).toFixed(2)
        : currentFranchise > 0
          ? 100
          : 0
      : 0;

    // ---------- Awaiting Approval ----------
    let currentAwaiting = 0;
    let previousAwaiting = 0;
    if (daysInt) {
      currentAwaiting = await User.countDocuments({
        ...userFilter,
        status: "new",
        created_at: { $gte: currentStart, $lte: now },
      });
      previousAwaiting = await User.countDocuments({
        ...userFilter,
        status: "new",
        created_at: { $gte: previousStart, $lt: currentStart },
      });
    } else {
      currentAwaiting = await User.countDocuments({
        ...userFilter,
        status: "new",
      });
    }

    const awaitingGrowth = daysInt
      ? previousAwaiting > 0
        ? (((currentAwaiting - previousAwaiting) / previousAwaiting) * 100).toFixed(2)
        : currentAwaiting > 0
          ? 100
          : 0
      : 0;

    // ---------- Total Revenue ----------
    const totalRevenueResult = await Finance.aggregate([
      { $match: financeFilter },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalRevenue = totalRevenueResult[0]?.total || 0;

    // ---------- MOM Revenue ----------
    let currentRevenue = 0;
    let previousRevenue = 0;
    if (daysInt) {
      const currentRevenueResult = await Finance.aggregate([
        { $match: { ...financeFilter, created_at: { $gte: currentStart, $lte: now } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);
      currentRevenue = currentRevenueResult[0]?.total || 0;

      const previousRevenueResult = await Finance.aggregate([
        { $match: { ...financeFilter, created_at: { $gte: previousStart, $lt: currentStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);
      previousRevenue = previousRevenueResult[0]?.total || 0;
    }

    const momRevenue = daysInt ? currentRevenue - previousRevenue : 0;
    const momGrowth = daysInt
      ? previousRevenue > 0
        ? (((currentRevenue - previousRevenue) / previousRevenue) * 100).toFixed(2)
        : currentRevenue > 0
          ? 100
          : 0
      : 0;

    // ---------- Renewal ----------
    let currentRenewal = 0;
    let previousRenewal = 0;
    if (daysInt) {
      currentRenewal = await User.countDocuments({
        ...userFilter,
        expiry_date: { $gte: currentStart, $lte: now },
      });
      previousRenewal = await User.countDocuments({
        ...userFilter,
        expiry_date: { $gte: previousStart, $lt: currentStart },
      });
    } else {
      currentRenewal = await User.countDocuments({
        ...userFilter,
        expiry_date: { $exists: true, $ne: null },
      });
    }

    const renewalGrowth = daysInt
      ? previousRenewal > 0
        ? (((currentRenewal - previousRenewal) / previousRenewal) * 100).toFixed(2)
        : currentRenewal > 0
          ? 100
          : 0
      : 0;
    let transactions
    // ---------- Finance Transactions ----------
    if (days) {
      transactions = await Finance.find({ ...financeFilter, created_at: { $gte: currentStart, $lte: now } })
        .populate("user", "name profile_pic status")
        .sort({ created_at: -1 });
    } else {
      transactions = await Finance.find(financeFilter)
        .populate("user", "name profile_pic status")
        .sort({ created_at: -1 });
    }


    const transactionRows = transactions
      .map((t) => {
        const profilePic = t.user?.profile_pic?.data
          ? `data:${t.user.profile_pic.contentType};base64,${t.user.profile_pic.data.toString("base64")}`
          : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRD41FVYIkCGUt1NV9V6FZ1vZx3NdcCK0QQPA&s";

        return `
          <tr>
            <td>
              <div class="profile">
                <img src="${profilePic}" alt="Profile" />
                <span>${t.user?.name || "N/A"}</span>
              </div>
            </td>
            <td><span class="status ${t.user?.status || "pending"}">${t.user?.status || "N/A"}</span></td>
            <td>₹${t.amount}</td>
            <td>${new Date(t.created_at).toLocaleDateString()}</td>
            <td>${t.remarks || "-"}</td>
          </tr>`;
      })
      .join("");

    // ---------- Load Template ----------
    const htmlTemplate = fs.readFileSync(
      path.join(process.cwd(), "templates", "report.html"),
      "utf-8"
    );
    const cssFile = path.join(process.cwd(), "templates", "report.css");
    const d = days ? days : "All"
    // Replace placeholders
    let html = htmlTemplate
      .replace("{{propic}}", (() => {
        if (user123?.profile_pic?.data) {
          return `<img src="data:${user123.profile_pic.contentType};base64,${user123.profile_pic.data.toString("base64")}" alt="Profile" />`;
        } else {
          return `<img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRD41FVYIkCGUt1NV9V6FZ1vZx3NdcCK0QQPA&s" alt="Profile" />`;
        }
      })())
      .replace("{{name}}", user123.name)
      .replace("{{email}}", user123.email)
      .replace("{{mobile}}", user123.mobile)
      .replace("{{newFranchise.count}}", currentFranchise || 0)
      .replace("{{newFranchise.percentage}}", `${franchiseGrowth}%`)
      .replace("{{awaitingApproval.count}}", currentAwaiting || 0)
      .replace("{{awaitingApproval.percentage}}", `${awaitingGrowth}%`)
      .replace("{{totalRevenue.count}}", totalRevenue || 0)
      .replace("{{totalRevenue.percentage}}", `${momGrowth}%`) // revenue growth based on MOM
      .replace("{{momRevenue.count}}", momRevenue || 0)
      .replace("{{momRevenue.percentage}}", `${momGrowth}%`)
      .replace("{{renewal.count}}", currentRenewal || 0)
      .replace("{{renewal.percentage}}", `${renewalGrowth}%`)
      .replace("{{transactions}}", transactionRows)
      .replace("{{days}}", d);

    // ---------- Puppeteer ----------
    const browser = await puppeteer.launch();
    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "networkidle0" });
    await page.addStyleTag({ path: cssFile });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
      // displayHeaderFooter: false, // keep false unless you actually use header/footer
    });

    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=bdo-sales-report.pdf",
    });
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error generating PDF" });
  }
});

router.get("/trainer-status", verifyUser, async (req, res) => {
  try {
    const { trainer, days } = req.query;

    let filter = {};
    if (trainer) filter.trainer = trainer;

    let counts = {};
    let increment = {
      sessionCompleted: "0%",
      customersTrained: "0%",
      totalPendings: "0%",
      rating: "0%"
    };

    let cutoff, previousStart;
    if (days) {
      const daysInt = parseInt(days, 10);
      if (!isNaN(daysInt)) {
        cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - daysInt);

        previousStart = new Date(cutoff);
        previousStart.setDate(previousStart.getDate() - daysInt);
      }
    }

    // ---- Session Completed ----
    const currentSessions = await TrainingSchedule.countDocuments({
      ...filter,
      status: "completed",
      ...(cutoff ? { createdAt: { $gte: cutoff } } : {})
    });

    const previousSessions = cutoff
      ? await TrainingSchedule.countDocuments({
        ...filter,
        status: "completed",
        createdAt: { $gte: previousStart, $lt: cutoff }
      })
      : 0;

    counts.sessionCompleted = currentSessions;
    increment.sessionCompleted =
      previousSessions > 0
        ? (((currentSessions - previousSessions) / previousSessions) * 100).toFixed(2) + "%"
        : "100%";

    // ---- Customers Trained ----
    const currentCustomers = await Training.countDocuments({
      ...filter,
      status: "completed",
      ...(cutoff ? { createdAt: { $gte: cutoff } } : {})
    });

    const previousCustomers = cutoff
      ? await Training.countDocuments({
        ...filter,
        status: "completed",
        createdAt: { $gte: previousStart, $lt: cutoff }
      })
      : 0;

    counts.customersTrained = currentCustomers;
    increment.customersTrained =
      previousCustomers > 0
        ? (((currentCustomers - previousCustomers) / previousCustomers) * 100).toFixed(2) + "%"
        : "100%";

    // ---- Total Pendings ----
    counts.totalPendings = await Training.countDocuments({
      ...filter,
      status: "pending",
      ...(cutoff ? { createdAt: { $gte: cutoff } } : {})
    });
    increment.totalPendings = "100%"; // optional, you can also calculate like above

    // ---- Rating ----
    const trainings = await Training.find({
      trainer,
      status: "completed",
      ...(cutoff ? { createdAt: { $gte: cutoff } } : {})
    });

    let total = 0,
      count = 0;
    for (const session of trainings) {
      if (typeof session.rate === "number") {
        total += session.rate;
        count++;
      }
    }
    const avgRate = count > 0 ? Number((total / count).toFixed(1)) : 5;
    counts.rating = avgRate;
    increment.rating = Number(((avgRate / 5) * 100).toFixed(2)) + "%";

    // ---- Final Response ----
    return res.status(200).json({
      success: true,
      message: "Fetched successfully",
      allStatus: {
        sessionCompleted: { count: counts.sessionCompleted, percentage: increment.sessionCompleted },
        customersTrained: { count: counts.customersTrained, percentage: increment.customersTrained },
        totalPendings: { count: counts.totalPendings, percentage: increment.totalPendings },
        rating: { count: counts.rating, percentage: increment.rating }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/get/:userid", verifyStaffAdmin, async (req, res) => {
  try {
    const id = req.params.userid
    const staff = await Staff.findOne({ user: id }).populate("user", "-activeSessions").populate("designation").lean();
    if (!staff || !staff.user) {
      return res.status(404).send({ success: false, message: "User not found" })
    }
    let profilePicBase64 = null;
    if (staff.user?.profile_pic && staff.user?.profile_pic.data) {
      profilePicBase64 = `data:${staff.user.profile_pic.contentType};base64,${staff.user.profile_pic.data.toString('base64')}`;
      staff.user.profile_pic = profilePicBase64;
    }
    if (staff.id_proof && staff.id_proof.data) {
      profilePicBase64 = `data:${staff.id_proof.contentType};base64,${staff.id_proof.data.toString('base64')}`;
      staff.id_proof = profilePicBase64;
    }

    res.status(200).send({ success: true, message: "Successfully fetched", staff })
  }
  catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
})

export default router;