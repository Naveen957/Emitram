// routes/agreementRoutes.js
import express from "express";
import multer from "multer";
import { PDFDocument, StandardFonts } from "pdf-lib";
import fs from "fs";
import path from "path";
import User from "../models/user.js";
import pkg from "number-to-words";
import nodemailer from "nodemailer";
import { verifyUser } from "../middlewares/userAuth.js";

const { toWords } = pkg;
const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Nodemailer setup
const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Helper function: Generate PDF with user details + optional signature
async function generateAgreementPdf(user, signatureBuffer = null) {
  const templatePath = path.join("uploads", "Agreements", "agreement-template.pdf");
  if (!fs.existsSync(templatePath)) throw new Error("Template PDF not found");

  const pdfDoc = await PDFDocument.load(fs.readFileSync(templatePath));
  const pages = pdfDoc.getPages();
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // First page: user details
  const firstPage = pages[0];
  firstPage.drawText(user.name, { x: 110, y: 431, size: 14, font: helveticaFont });
  firstPage.drawText(user.agreement.fathersName, { x: 125, y: 415, size: 12, font: helveticaFont });
  firstPage.drawText(user.agreement.dob, { x: 140, y: 400, size: 12, font: helveticaFont });
  firstPage.drawText(user.agreement.permanentAddress, { x: 73, y: 371, size: 12, font: helveticaFont });
  const signedDate = new Date(user.agreement.signedAt || new Date());
  firstPage.drawText(`${signedDate.getDate()}`, { x: 365, y: 645, size: 12, font: helveticaFont });
  firstPage.drawText(`${signedDate.toLocaleString("default", { month: "short" })}`, { x: 426, y: 646, size: 12, font: helveticaFont });

  // Second page: franchise fee in words
  const secondPage = pages[1];
  if (secondPage) {
    const fee = user.franchise_fee || 0;
    const formattedFee = `Rs.${fee.toLocaleString("en-IN")}`; 
    const feeInWords = toWords(fee).replace(/^\w/, (c) => c.toUpperCase());
    const finalFeeText = `${formattedFee} (Rupees ${feeInWords} only)`;
    secondPage.drawText(finalFeeText, { x: 330, y: 280, size: 12, font: helveticaFont, });
  }

  // Last page: signature & date
  const lastPage = pages[pages.length - 1];
  const signedDate2 = new Date(user.agreement.signedAt || new Date());
  const formattedDate = `${signedDate2.toLocaleString("default", { month: "short" })} ${signedDate2.getDate()} ${signedDate2.getFullYear()}`;

  const locationText = `${user.location?.district || ""}${user.location?.district && user.location?.state ? ", " : ""}${user.location?.state || ""}`;
  lastPage.drawText(locationText, { x: 170, y: 675, size: 12, font: helveticaFont });
  lastPage.drawText(user.name, { x: 108, y: 436, size: 12, font: helveticaFont });
  lastPage.drawText(formattedDate, { x: 100, y: 420, size: 12, font: helveticaFont });
  lastPage.drawText(formattedDate, { x: 100, y: 490, size: 12, font: helveticaFont });

  // Embed signature if provided
  if (signatureBuffer) {
    let sigImage;
    const mime = user.agreement.signature?.contentType || "image/png"; // default
    if (mime.includes("png") || mime.includes("webp")) sigImage = await pdfDoc.embedPng(signatureBuffer);
    else if (mime.includes("jpg") || mime.includes("jpeg")) sigImage = await pdfDoc.embedJpg(signatureBuffer);

    if (sigImage) {
      pages.forEach((page, idx) => {
        // Last page signature position
        if (idx === pages.length - 1) {
          page.drawImage(sigImage, { x: 350, y: 420, width: 150, height: 50 });
        } else {
          // Other pages signature position
          page.drawImage(sigImage, { x: 400, y: 40, width: 150, height: 50 });
        }
      });
    }
  }


  const pdfBytes = await pdfDoc.save();
  const base64Pdf = Buffer.from(pdfBytes).toString("base64");
  return `data:application/pdf;base64,${base64Pdf}`;
}

/* ------------------ 1. Save Details + Preview PDF ------------------ */
router.post("/save-details",verifyUser, async (req, res) => {
  try {
    const { userId, fathersName, dob, permanentAddress } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.agreement = {
      fathersName,
      dob,
      permanentAddress,
      signedAt: new Date(),
    };
    await user.save();

    const previewPdf = await generateAgreementPdf(user);
    res.json({ success: true, preview: previewPdf, user });
  } catch (err) {
    console.error("Save details error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ------------------ 2. Upload Signature + Generate Final PDF ------------------ */
router.post("/finalize/:userId",verifyUser, upload.single("signature"), async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (!req.file) return res.status(400).json({ success: false, message: "Signature required" });

    user.agreement.signature = {
      data: req.file.buffer,
      contentType: req.file.mimetype,
    };
    await user.save();

    const finalPdf = await generateAgreementPdf(user, req.file.buffer);
    res.json({ success: true, pdf: finalPdf });
  } catch (err) {
    console.error("Finalize error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ------------------ 3. Send OTP ------------------ */
router.post("/send-otp",verifyUser, async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.agreement.otp = otp;
    user.agreement.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Your Agreement OTP",
      text: `Your OTP for agreement verification is: ${otp}. It will expire in 5 minutes.`,
    });

    res.json({ success: true, message: "OTP sent to your email" });
  } catch (err) {
    console.error("Send OTP error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ------------------ 4. Verify OTP + Return PDF ------------------ */
router.post("/verify-otp",verifyUser, async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);
    if (!user?.agreement?.otp) return res.status(400).json({ success: false, message: "OTP not sent yet" });

    if (Date.now() > new Date(user.agreement.otpExpires).getTime()) return res.status(400).json({ success: false, message: "OTP expired" });
    if (String(otp).trim() !== String(user.agreement.otp).trim()) return res.status(400).json({ success: false, message: "Invalid OTP" });

    // Mark verified
    user.agreement.otp = null;
    user.agreement.otpExpires = null;
    user.agreement.otpVerified = true;
    user.agreementSigned = true;
    await user.save();

    const pdfData = await generateAgreementPdf(user, user.agreement.signature?.data);
    res.json({ success: true, pdf: pdfData ,trainingScheduled:user.trainingScheduled});
  } catch (err) {
    console.error("Verify OTP error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ------------------ 5. Download Agreement ------------------ */
router.get("/download-agreement/:userId",verifyUser, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);

    if (!user || !user.agreement) return res.status(404).json({ success: false, message: "Agreement not found" });

    const pdfData = await generateAgreementPdf(user, user.agreement.signature?.data);
    res.json({ success: true, pdf: pdfData });
  } catch (err) {
    console.error("Download agreement error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
