import express from "express";
import User from "../models/user.js";
import Notificationbanner from "../models/bannernotification.js";
import verifyAdmin from "../middlewares/adminAuth.js";


const NotificationBannerrouter = express.Router();

NotificationBannerrouter.post("/send",verifyAdmin, async (req, res) => {
  try {
    const { message, selectedOptions } = req.body;
    if (!message || !selectedOptions) {
      return res.status(400).json({ success: false, message: "Message and selectedOptions required" });
    }

    // user filter
    let filter = {};
    switch (selectedOptions) {
      case "Pending Users":
        filter.status = "inactive";
        break;
      case "Disabled Users":
        filter.status = "disabled";
        break;
      case "All Users":
        filter.status = { $in: ["active", "inactive", "disabled"] };
        break;
      default:
        filter.status = { $in: ["active", "inactive", "disabled"] };
    }

    const users = await User.find(filter).select("_id status");
    if (!users.length) {
      return res.status(404).json({ success: false, message: "No users found" });
    }

    const newMessage = { message };

    // loop users → each gets own notification
    for (const user of users) {
      await Notificationbanner.updateOne(
        { recipient: user._id }, // find user’s notification doc
        { $push: { messages: newMessage } }, // add message to their array
        { upsert: true } // create if not exist
      );
    }

    res.status(200).json({
      success: true,
      message: "Notification sent to users successfully",
      count: users.length
    });
  } catch (error) {
    console.error("Error in /send:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});



export default NotificationBannerrouter;
