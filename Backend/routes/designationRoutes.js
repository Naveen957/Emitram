import express from "express";
import Designation from "../models/designation.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import { verifyUser } from "../middlewares/userAuth.js";

const router = express.Router();

router.post("/",verifyAdmin, async (req, res) => {
  try {
    const { name,role } = req.body;
    if (!name || !role) return res.status(400).json({ success: false, message: "Name required" });

    const existing = await Designation.findOne({ name });
    if (existing) return res.status(400).json({ success: false, message: "Already exists" });

    const designation = new Designation({ name,role });
    await designation.save();

    res.status(201).json({ success: true, data: designation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/",verifyUser, async (req, res) => {
  try {
    const designations = await Designation.find().sort({ createdAt: -1 });
    res.json({ success: true, data: designations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.put("/:id",verifyAdmin, async (req, res) => {
  try {
    const { name,role } = req.body;
    const updated = await Designation.findByIdAndUpdate(
      req.params.id,
      { name,role },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Not found" });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.delete("/:id",verifyAdmin, async (req, res) => {
  try {
    const deleted = await Designation.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Not found" });

    res.json({ success: true, message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
