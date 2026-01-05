import express from "express";
import { adminNotification as Notification } from "../models/adminNotification.js";
import verifyAdmin from "../middlewares/adminAuth.js";


const router = express.Router();

// 🔹 Get unread counts (approval + expiry + total)
router.get("/unread/count",verifyAdmin, async (req, res) => {
  try {
    // Awaiting approval count
    const approvalDoc = await Notification.findOne({ type: "awaiting_approval", isRead: false });
    const approvalCount = approvalDoc?.relatedUsers?.length || 0;

    // Expired users count
    const expiryDoc = await Notification.findOne({ type: "user_expired", isRead: false });
    const expiryCount = expiryDoc?.relatedUsers?.length || 0;

    const totalCount = approvalCount + expiryCount;

    res.json({ approvalCount, expiryCount, totalCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});





// 🔹 Mark notifications as read
router.put("/mark-read",verifyAdmin, async (req, res) => {
  try {
    const type = req.body?.type; // safe access

    if (type) {
      await Notification.updateMany(
        { type, isRead: false },
        { $set: { isRead: true } }
      );
    } else {
      await Notification.updateMany(
        { isRead: false },
        { $set: { isRead: true } }
      );
    }

    res.json({ success: true, message: "Notifications marked as read" });
  } catch (err) {
    console.error("Error marking notifications:", err);
    res.status(500).json({ message: "Error marking notifications" });
  }
});


export default router;
