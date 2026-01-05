import express from "express";
import User from "../models/user.js";
import { verifyUser } from "../middlewares/userAuth.js"; // JWT middleware
import mongoose from "mongoose";

const router = express.Router();

// ✅ Get user's favorites
router.get("/", verifyUser, async (req, res) => {
  try {
const user = await User.findById(req.user.id).populate({
  path: "favorites",
  populate: { path: "category", select: "name image" }, // 👈 bring category fields
});

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, favorites: user.favorites });
  } catch (err) {
    console.error("Error fetching favorites:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Add or remove favorite
router.post("/toggle", verifyUser, async (req, res) => {
  try {
    const { serviceId } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const serviceObjectId = new mongoose.Types.ObjectId(serviceId);

    const index = user.favorites.findIndex(
      (id) => id.toString() === serviceObjectId.toString()
    );

    if (index === -1) {
      // ✅ Add favorite, but enforce limit
      if (user.favorites.length >= 7) {
        return res.status(400).json({
          success: false,
          message: "You can only add up to 6 favorite services",
        });
      }
      user.favorites.push(serviceObjectId);
    } else {
      // ✅ Remove favorite
      user.favorites.splice(index, 1);
    }

    user.markModified("favorites");
    await user.save();

    const populatedUser = await user.populate({
      path: "favorites",
      populate: { path: "category", select: "name image" },
    });

    res.json({ success: true, favorites: populatedUser.favorites });
  } catch (err) {
    console.error(" Error toggling favorite:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
export default router;
