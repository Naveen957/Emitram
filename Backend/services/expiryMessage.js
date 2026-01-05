import User from "../models/user.js";
import {Message} from "../models/message.js";
import {Notification} from "../models/notification.js";

export const ExpiryMessage = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // get all users who have not expired yet
    const users = await User.find({
      expiry_date: { $gte: today },
      status: "active",
    });

    for (const user of users) {
      const expiryDate = new Date(user.expiry_date);
      expiryDate.setHours(0, 0, 0, 0);

      const daysLeft = Math.round((expiryDate - today) / (1000 * 60 * 60 * 24));

      if (daysLeft === 3 || daysLeft === 2 || daysLeft === 1) {
        const title = "Expiry Reminder";

        // check if reminder already sent for this day
        const alreadySent = await Message.findOne({
          title,
          userId: user._id,
          "meta.daysLeft": daysLeft,
        });

        if (!alreadySent) {
          const messageText = `Hello ${user.name}, your franchise license will expire on ${expiryDate.toLocaleDateString()}. Please renew within ${daysLeft} day(s) to avoid service interruption.`;

          const newMessage = await Message.create({
            title,
            message: messageText,
            notifitcationtype: "service",
            createdAt: new Date(),
            userId: user._id,
            meta: { daysLeft },
          });

          await Notification.updateOne(
            { userId: user._id },
            {
              $push: {
                messages: { message: newMessage._id, isRead: false },
              },
            },
            { upsert: true }
          );

          console.log(
            `[ExpiryMessage] Reminder sent to ${user.name} (${daysLeft} day(s) left).`
          );
        }
      }

      if (daysLeft === 0) {
        user.status = "inactive";
        await user.save();
        console.log(
          `[ExpiryMessage] ${user.name} set to inactive (expired today).`
        );
      }
    }
  } catch (error) {
    console.error("[ExpiryMessage] Error:", error);
  }
};
