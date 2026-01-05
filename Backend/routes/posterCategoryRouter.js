import express from "express";
import { PosterCategory } from "../models/posterCategory.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import { verifyUser } from "../middlewares/userAuth.js";

const router = express.Router();

// Add category
router.post("/postercategory",verifyAdmin, async (req, res) => {
  try {
    const { name,priority } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    const exists = await PosterCategory.find();
    // if (exists) {
    //   return res.status(400).json({ success: false, message: "Category already exists" });
    // }

    const newCategory = new PosterCategory({name,priority});
    await newCategory.save();

    res.status(201).json({ success: true, message: "New Category Added", category: newCategory });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error adding category" });
  }
});

// Get all categories
router.get("/postercategory",verifyUser, async (req, res) => {
  try {
    const categories = await PosterCategory.find().sort({ createdAt: -1 });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch category" });
  }
});

// Update category
router.put("/postercategory/:id",verifyAdmin, async (req, res) => {
  try {
    const { name,priority } = req.body;
    const updatedCategory = await PosterCategory.findByIdAndUpdate(
      req.params.id,
      { name,priority },
      { new: true }
    );

    if (!updatedCategory) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    res.status(200).json({ success: true, message: "Category updated", category: updatedCategory });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating category" });
  }
});

// Delete category
router.delete("/postercategory/:id",verifyAdmin, async (req, res) => {
  try {
    const deletedCategory = await PosterCategory.findByIdAndDelete(req.params.id);

    if (!deletedCategory) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    res.status(200).json({ success: true, message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting category" });
  }
});

export default router;
