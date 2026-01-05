import cron from "node-cron";
import User from "../models/user.js";
import { adminNotification as Notification } from "../models/adminNotification.js";
import {ExpiryMessage} from "./expiryMessage.js";

// 🔹 Expired Users Job
async function updateExpiredUsers() {
  try {
    const now = new Date();
    await ExpiryMessage();

    // Find all active users whose expiry_date has passed
    const expiredUsers = await User.find({
      expiry_date: { $lt: now },
      status: "active",
    });

    if (expiredUsers.length === 0) {
      console.log(`[${new Date().toISOString()}] No expired users found.`);
      return;
    }

    const userIds = expiredUsers.map(u => u._id);

    // Update user status to inactive
    const updateResult = await User.updateMany(
      { _id: { $in: userIds } },
      { $set: { status: "inactive" } }
    );

    console.log(
      `[${new Date().toISOString()}] Updated ${updateResult.modifiedCount} expired user(s) to inactive.`
    );

    // Update or create admin notification
    await Notification.updateOne(
      { type: "user_expired", isRead: false },
      {
        $set: {
          message: `${expiredUsers.length} user(s) have expired and set to inactive.`,
          role: "admin",
          createdAt: new Date(),
        },
        $addToSet: { relatedUsers: { $each: userIds } }, 
      },
      { upsert: true }
    );

    console.log(
      `[${new Date().toISOString()}] Admin notification updated/created.`
    );

    // Call ExpiryMessage function (optional: pass expired users)
    // await ExpiryMessage(expiredUsers);
    

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error in updateExpiredUsers:`, error);
  }
}

// 🔹 Schedule cron job to run every minute
cron.schedule("0 0 0 * * *", updateExpiredUsers, {
  scheduled: true,
});

console.log("Cron job for updating expired users is running.");

export default updateExpiredUsers;
