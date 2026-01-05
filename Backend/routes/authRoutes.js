import express from "express";
const router = express.Router();
import User from '../models/user.js';
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import verifyAdmin from "../middlewares/adminAuth.js"
import multer from 'multer';
import { generateCentreId } from "../services/generateCentreId.js";
import Finance from '../models/financeReport.js'
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fs from "fs";
import path from "path";
import { adminNotification as Notification } from "../models/adminNotification.js";
import Staff from "../models/staff.js";
import { extractLatLng } from "../services/parseLocation.js";
import { sendWelcomeEmail } from "../services/sendWelcome.js";


const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
dotenv.config();

router.post("/register", async (req, res) => {
    try {
        let { name, location, mobile, email, source } = req.body;

        // ✅ Handle location (if frontend sends it as string in form-data)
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

        // ✅ Check required fields
        if (
            !name ||
            !location?.state ||
            !location?.district ||
            !location?.place ||
            !mobile ||
            !email ||
            !source
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // ✅ Check for existing user (manual)
        const existingUser = await User.findOne({
            $or: [{ email }, { mobile }],
        });

        if (existingUser) {
            let conflictField = "";

            if (existingUser.email === email) conflictField = "Email";
            else if (existingUser.mobile === mobile) conflictField = "Mobile";

            return res.status(400).json({
                success: false,
                message: `${conflictField} already exists`,
            });
        }
        // ✅ Create new user
        const newUser = new User({
            name,
            location,
            mobile,
            email,
            source,
        });

        const savedUser = await newUser.save();

  

        await Notification.updateOne(
            { type: "awaiting_approval", isRead: false },
            {
                $set: {
                    message: "New user(s) are awaiting approval",
                    role: "admin",
                    createdAt: new Date(),
                },
                $addToSet: { relatedUsers: savedUser._id },
            },
            { upsert: true }
        );

        // ✅ Remove sensitive fields from response
        const userResponse = savedUser.toObject();

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: userResponse,
        });
    } catch (err) {
        // ✅ Handle Mongo duplicate key error (fallback)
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

router.put("/change-status/:id", verifyAdmin,
    upload.single("profile_pic"),
    async (req, res) => {
        try {
            const { password, expiry_date, status, franchise_fee, bdo, secondary_mobile, remarks, maxLogins, address, package_feature, location_link, proof, packageName } = req.body;

            if (!status) {
                return res.status(400).json({ success: false, message: "Status field is required" });
            }

            let hashedPassword;
            if (password) {
                const salt = await bcrypt.genSalt(10);
                hashedPassword = await bcrypt.hash(password, salt);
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
            let loc = undefined
            if (location_link) {
                loc = extractLatLng(location_link);
            }
            // Prepare update object
            let updateData = {
                password: hashedPassword || undefined,
                expiry_date: expiry_date || undefined,
                franchise_fee: franchise_fee || undefined,
                bdo: bdo || undefined,
                secondary_mobile: secondary_mobile || undefined,
                remarks: remarks || undefined,
                maxLogins: maxLogins || undefined,
                address: address || undefined,
                package_feature: package_feature || undefined,
                status,
                location_link: loc,
                proof: proof || undefined,
                packageName: packageName || undefined
            };

            // ✅ Handle profile picture upload
            if (req.file) {
                updateData.profile_pic = {
                    data: req.file.buffer,
                    contentType: req.file.mimetype
                };
            }

            // ✅ Fetch user first
            const user = await User.findById(req.params.id);
            if (!user) {
                return res.status(404).json({ success: false, message: "User not found" });
            }

            if (!user.centre_id && user.role === "user" && packageName) {
                const centre_id = await generateCentreId(user.location.state, user.location.district, null, packageName);
                updateData.centre_id = centre_id;
            }

            if (franchise_fee) {
                const financeRecord = new Finance({ user: user._id, bdo: bdo ?? undefined, amount: franchise_fee, remarks: "Renewal" });
                await financeRecord.save();
            }

            // ✅ Update user
            const updatedUser = await User.findByIdAndUpdate(
                req.params.id,
                updateData,
                { new: true, runValidators: true }
            ).select("-profile_pic");

            res.json({ success: true, message: "User approved successfully", user: updatedUser });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }
);

router.post("/login", async (req, res) => {
    try {
        const { mobile, password } = req.body;
        if (!mobile || !password) {
            return res.status(400).json({ success: false, message: "Enter both phone number and password" })
        }

        const user = await User.findOne({ mobile }).select("-profile_pic");
        if (!user) return res.status(400).json({ success: false, message: "Invalid phone number" });

        // Verify password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(400).json({ success: false, message: "Invalid password" });

        if (user.role !== "admin" && user.status !== "active") {
            return res.status(400).json({ success: false, message: "Expired user,Please Renew" })
        }

        // Generate token
        const token = jwt.sign(
            { id: user._id, mobile: user.mobile, role: user.role },
            process.env.JWT_SECRET || "your_secret_key",
            { expiresIn: "7d" } // Token valid for 7 days
        );
        if (user.activeSessions.length >= user.maxLogins) {
            user.activeSessions.shift(); // removes first (oldest) session
        }
        // Push new session
        user.activeSessions.push({ token, createdAt: new Date() });
        await user.save();
        let role = user.role
        if (role === "staff") {
            const staff = await Staff.findOne({ user: user._id }).populate("designation", "_id role")
            if (staff) role = staff.designation.role
        }

        res.json({ success: true, message: "Login Successfull", accessToken: token, role: role, user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get("/generate-pdf/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        // 1. Fetch user data from MongoDB
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        const { name, centre_id, expiry_date } = user;

        // 2. Load template PDF
        const templatePath = path.join(process.cwd(), "templates", "welcome.pdf");
        const existingPdfBytes = fs.readFileSync(templatePath);

        // 3. Create new PDF from template
        const pdfDoc = await PDFDocument.load(existingPdfBytes);

        const pages = pdfDoc.getPages();
        const firstPage = pages[0];
        const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        // 5. Insert dynamic fields
        firstPage.drawText(`${name} ,`, {
            x: 99,
            y: 661,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });

        firstPage.drawText(centre_id, {
            x: 335,
            y: 604,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),

        });
        const options = { year: "numeric", month: "long", day: "numeric" };
        const formattedDate = expiry_date.toLocaleDateString("en-US", options);
        // "August 26, 2025"

        firstPage.drawText(`${formattedDate}`, {
            x: 68,
            y: 588,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });

        // 6. Return PDF as response
        const pdfBytes = await pdfDoc.save();
        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=welcome-${name}.pdf`,
        });
        res.send(Buffer.from(pdfBytes));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error generating PDF" });
    }
});

router.post("/superuser", async (req, res) => {
    try {
        const { name, password, mobile, email, secretCode } = req.body;
        if (secretCode !== process.env.SUPER_ADMIN_CODE) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized: Invalid secret code",
            });
        }

        // ✅ Step 2: Check duplicates
        const existingUser = await User.findOne({
            $or: [{ email }, { mobile }],
        });

        if (existingUser) {
            let conflictField = "";
            if (existingUser.email === email) conflictField = "Email";
            else if (existingUser.mobile === mobile) conflictField = "Mobile";

            return res.status(400).json({
                success: false,
                message: `${conflictField} already exists`,
            });
        }

        // ✅ Step 3: Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // ✅ Step 4: Create admin
        const newUser = new User({
            name,
            password: hashedPassword,
            mobile,
            email,
            status: "active",
            role: "admin",
            maxLogins: 20,
        });

        const savedUser = await newUser.save();
        const userResponse = savedUser.toObject();

        res.status(201).json({
            success: true,
            message: "Superuser created successfully",
            data: userResponse,
        });
    } catch (err) {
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

router.post("/sendwelcomekit", async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const result = await sendWelcomeEmail(userId);

    if (!result.success) {
      return res.status(500).json({ success: false, message: result.error });
    }

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error("Error in /sendwelcome-kit:", error);
    res.status(500).json({ success: false, message: "Error generating or sending welcome kit" });
  }
});


export default router;