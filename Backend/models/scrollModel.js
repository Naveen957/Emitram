import mongoose from "mongoose";

const ScrollSchema = new mongoose.Schema({
    title: String,
    message: String,
    priority: { type: Number, default: 2 },
}, { timestamps: true });

const ScrollNotification = mongoose.model("ScrollNotification", ScrollSchema);
export default ScrollNotification;
