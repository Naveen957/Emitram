import express from "express";
import multer from "multer";
import { Message } from "../models/message.js";
import { Notification } from "../models/notification.js";
import User from "../models/user.js";
import { verifyUser } from "../middlewares/userAuth.js";
import verifyAdmin from "../middlewares/adminAuth.js";

const router = express.Router();

// Multer setup
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/send-message",verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    let { title,message,notifitcationtype, category } = req.body;

    if (!message || !title) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (typeof category === "string") {
      category = category.toLowerCase().trim().replace(/\s+/g, " ");
    }

    //

    // Map category to user status filter
    let filter = {};
    switch (category) {
      case "pending renewal":
        filter.status = "inactive";
        break;
      case "active users":
        filter.status = "active";
        break;
      case "disabled users":
        filter.status = "disabled";
        break;
      case "all users":
        filter.status = { $in: ["active", "inactive", "disabled"] };
        break;
      default:
        filter.status = { $in: ["active", "inactive", "disabled"] };
    }

    // Get users matching filter
    const users = await User.find(filter).select("_id status");

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: "No users match this category",
      });
    }

    // Save message first
    const newMessage = new Message({
      title,
      message,
      notifitcationtype,
      image: req.file
        ? { data: req.file.buffer, contentType: req.file.mimetype } 
        : null,
      createdAt: new Date(),
    });
    await newMessage.save();

    

    // Push message ObjectId to each user's Notification
    for (const user of users) {
      await Notification.updateOne(
        { userId: user._id },
        { $push: { messages: { message: newMessage._id , isRead: false } } },
        { upsert: true }
      );
    }

    res.status(200).json({
      success: true,
      message: "Message sent successfully",
      data: {
        title,
        message,
        category,
        notifitcationtype,
        notifiedUsers: users.length,
      },
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Send message individually by userId
router.post("/send-message/:id",verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { message,title,notifitcationtype } = req.body;

    if (!message || !title) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Create message object
    const newMessage = new Message({
      title,
      message,
      notifitcationtype,
      image: req.file
        ? { data: req.file.buffer, contentType: req.file.mimetype }
        : null,
      createdAt: new Date(),
    });
    await newMessage.save();


    // Push message to this specific user's Notification
    await Notification.updateOne(
      { userId: user._id },
      { $push: { messages: { message: newMessage._id ,isRead: false  } } },
      { upsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Message sent successfully to user",
      data: { userId: user._id, message,title,notifitcationtype },
    });
  } catch (error) {
    console.error("Send individual message error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


router.get("/notifications/:userId",verifyUser, async (req, res) => {
  try {
    const { userId } = req.params;

    // Populate messages array with actual Message documents
    const notification = await Notification.findOne({ userId }).populate({
      path: "messages.message", // populate the 'message' field inside messages array
      model: "Message",
    });

    if (!notification) {
      return res.status(200).json({ success: false, message: "No notifications found" });
    }

    // Convert image Buffer to Base64 if present
    const messagesWithBase64 = notification.messages.map((msg) => {
      if (msg.message?.image?.data) {
        const imageBuffer = msg.message.image.data.data || msg.message.image.data;
        const base64Image = `data:${msg.message.image.contentType};base64,${Buffer.from(imageBuffer).toString("base64")}`;
        return {
          ...msg._doc,
          message: {
            ...msg.message._doc,
            image: base64Image,
          },
        };
      }
      return msg;
    });
    res.json({ success: true, messages: messagesWithBase64 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


router.patch('/notifications/:userId/mark-all-read',verifyUser,async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await Notification.updateOne(
      { userId },
      { $set: { "messages.$[].isRead": true } }  
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ success: false, message: "No notifications to update" });
    }

    res.json({ success: true, message: "All notifications marked as read", result });
  } catch (err) {
    console.error(" Mark all read error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.patch('/notifications/:userId/mark-read/:messageId',verifyUser, async (req, res) => {
  try {
    const { userId, messageId } = req.params;

    const result = await Notification.updateOne(
      { userId, "messages.message": messageId },
      { $set: { "messages.$.isRead": true } } 
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ success: false, message: "Notification not found or already read" });
    }

    res.json({ success: true, message: "Notification marked as read" });
  } catch (err) {
    console.error(" Mark single read error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});


// Clear all notifications (just empty the messages array for a user)
router.delete('/notifications/:userId/clear-all',verifyUser, async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await Notification.updateOne(
      { userId },
      { $set: { messages: [] } }   
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ success: false, message: "No notifications found" });
    }

    res.json({
      success: true,
      message: "All notifications cleared successfully",
    });
  } catch (err) {
    console.error("Clear all notifications error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get('/count/:userId',async (req,res)=>{
  try{
    const { userId } = req.params;

    const notification = await Notification.findOne({userId});

    if(!notification){
      return res.json({success:true,count:0});
    }
    
    const unreadcount = notification.messages.filter(msg => !msg.isRead).length;
    res.json({success:true,count:unreadcount})

  }
  catch(error){ 
    console.error("Count notifications error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }

});

export default router;

