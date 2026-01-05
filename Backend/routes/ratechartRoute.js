import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { verifyUser } from "../middlewares/userAuth.js";

const router = express.Router();

// Multer storage (local save)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join("uploads", "ratechart");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Always save as "ratechart.pdf" (replace old one)
    cb(null, "ratechart.pdf");
  },
});

const upload = multer({ storage });

// ✅ Upload/Replace Rate Chart
router.post("/", upload.single("file"), (req, res) => {
  return res.json({
    success: true,
    message: "Rate chart uploaded and replaced successfully",
  });
});

// ✅ Get or Download Rate Chart
router.get("/",verifyUser, (req, res) => {
  const filePath = path.join("uploads", "ratechart", "ratechart.pdf");

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: "No rate chart found" });
  }

  const { download } = req.query;

  if (download === "true") {
    return res.download(filePath, "ratechart.pdf");
  } else {
    return res.sendFile(path.resolve(filePath));
  }
});

export default router;
