import express from "express";
import multer from "multer";
import Certificate from "../models/certificate.js";
import User from "../models/user.js";
import PDFDocument from "pdfkit";
import { verifyUser } from "../middlewares/userAuth.js";

const storage = multer.memoryStorage();
const upload = multer({ storage });

const certificateRouter = express.Router();

/* POST - Upload Certificate Template (with fields)*/

certificateRouter.post(
  "/certificate",
  upload.fields([
    { name: "certificateImage", maxCount: 1 },
    { name: "stampImage", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const newCertificate = new Certificate({
        certificateImage: {
          data: req.files["certificateImage"][0].buffer,
          contentType: req.files["certificateImage"][0].mimetype,
        },
        stampImage: {
          data: req.files["stampImage"][0].buffer,
          contentType: req.files["stampImage"][0].mimetype,
        },
      });

      await newCertificate.save();
      res
        .status(200)
        .json({ success: true, message: "Certificate added successfully" });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Certificate add failed" });
    }
  }
);

certificateRouter.get("/certificate", verifyUser, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).send("User not found");

    if (!user.profile_pic?.data) {
      return res.status(400).json({
        success: false,
        message: "Please upload your photo to download certificate",
      });
    }

    // Fetch latest certificate template
    const certTemplate = await Certificate.findOne().sort({ createdAt: -1 });
    if (!certTemplate)
      return res.status(404).send("No certificate template found");

    const doc = new PDFDocument({ size: "A4", layout: "landscape" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename=${user.name}_certificate.pdf`
    );

    doc.pipe(res);

    // === Background image ===
    if (certTemplate.certificateImage?.data) {
      doc.image(Buffer.from(certTemplate.certificateImage.data), 0, 0, {
        width: 842,
        height: 595,
      });
    }

    // === Dynamic text fields ===
    doc.fontSize(16).fillColor("red").text(user.name, 250, 335);

    doc.fontSize(16).fillColor("red").text(`${user.centre_id || ""}`, 200, 145);

    doc.fontSize(16).fillColor("red").text(
      `${user.location.place || ""}, ${user.location.district || ""}, ${
        user.location.state || ""
      }`,
      350,
      355,
      { width: 300 }
    );

    const expiryDate = user.expiry_date
      ? user.expiry_date.toISOString().split("T")[0]
      : "";

    doc.fontSize(13).text(expiryDate, 655, 495, {
      width: 120,
      align: "left",
    });

    // ✅ Profile Pic (guaranteed here)
    doc.image(Buffer.from(user.profile_pic.data), 625, 300, {
      width: 120,
      height: 125,
    });

    if (certTemplate.stampImage?.data) {
      doc.image(Buffer.from(certTemplate.stampImage.data), 550, 350, {
        width: 120,
      });
    }

    doc.end();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: "Error generating certificate" });
    }
  }
});

export default certificateRouter;
