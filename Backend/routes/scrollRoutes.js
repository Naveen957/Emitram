import express from "express";
import ScrollNotification from "../models/scrollModel.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import { verifyUser } from "../middlewares/userAuth.js";

const router = express.Router();

// Create
router.post("/",verifyAdmin ,async (req, res) => {
  try {
    const { title, message, priority } = req.body;

    const newScroll = new ScrollNotification({ title, message, priority });
    const savedScroll = await newScroll.save();

    res.status(201).json({ success: true, message: "Scroll notification created", data: savedScroll });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Read All
router.get("/",verifyUser, async (req, res) => {
  try {
    const scrolls = await ScrollNotification.find().sort({ priority: 1 });
    res.status(200).json({ success: true, data: scrolls });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update
router.put("/:id",verifyAdmin, async (req, res) => {
  try {
    const updatedScroll = await ScrollNotification.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedScroll)
      return res.status(404).json({ success: false, message: "Scroll not found" });

    res.status(200).json({ success: true, message: "Scroll updated", data: updatedScroll });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete
router.delete("/:id",verifyAdmin, async (req, res) => {
  try {
    const deletedScroll = await ScrollNotification.findByIdAndDelete(req.params.id);

    if (!deletedScroll)
      return res.status(404).json({ success: false, message: "Scroll not found" });

    res.status(200).json({ success: true, message: "Scroll deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
