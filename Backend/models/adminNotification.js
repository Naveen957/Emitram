 import mongoose from "mongoose";

const adminnotificationSchema = new mongoose.Schema({
  relatedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  type: { type: String, enum: ["user_expired", "awaiting_approval"], required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

adminnotificationSchema.index({ type: 1, relatedUser: 1 }, { unique: false });


export const adminNotification = mongoose.model("adminNotification", adminnotificationSchema);
