import express from "express";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import User from "../models/user.js";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

// Temporary OTP store { mobile: { otp, expiresAt } }
const otpStore = {};

// Setup email (use .env for credentials)
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER, // your-email@gmail.com
        pass: process.env.EMAIL_PASS, // app password
    },
});

// Step 1: Forgot Password (send OTP to admin’s email)
router.post("/forgot-password", async (req, res) => {
    try {
        const { mobile } = req.body;
        const user = await User.findOne({ mobile, role: "admin" });

        if (!user) {
            return res.status(404).json({ success: false, message: "Admin not found" });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        otpStore[mobile] = {
            otp,
            expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
        };

        await transporter.sendMail({
            from: `"Admin Reset" <${process.env.EMAIL_USER}>`,
            to: user.email, // admin’s email from DB
            subject: "Admin Password Reset OTP",
            text: `Hello ${user.name},\n\nYour OTP is ${otp}. It will expire in 5 minutes.`,
        });

        res.json({ success: true, message: "OTP sent to registered email" });
    } catch (error) {
        console.error("Error sending OTP:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Step 2: Verify OTP
router.post("/verify-otp", (req, res) => {
    const { mobile, otp } = req.body;
    const record = otpStore[mobile];

    if (!record) {
        return res.status(400).json({ success: false, message: "OTP not found or expired" });
    }

    if (Date.now() > record.expiresAt) {
        delete otpStore[mobile];
        return res.status(400).json({ success: false, message: "OTP expired" });
    }

    if (record.otp !== otp) {
        return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    return res.json({ success: true, message: "OTP verified" });
});

// Step 3: Reset Password
router.post("/reset-password", async (req, res) => {
    try {
        const { mobile, newPassword } = req.body;
        const user = await User.findOne({ mobile, role: "admin" });

        if (!user) {
            return res.status(404).json({ success: false, message: "Admin not found" });
        }

        const hashed = await bcrypt.hash(newPassword, 10);
        user.password = hashed;
        await user.save();

        delete otpStore[mobile]; // clear OTP

        res.json({ success: true, message: "Password reset successful" });
    } catch (error) {
        console.error("Error resetting password:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

export default router;
