import mongoose from 'mongoose'
import  bannerMessageSchema  from './bannermessage.js';

const notificationBannerSchema = new mongoose.Schema({
  recipient: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // which users got it
  messages: [bannerMessageSchema],   
  createdAt: { type: Date, default: Date.now }    
})
const Notificationbanner = mongoose.model("BannerNotification", notificationBannerSchema);
export default Notificationbanner
