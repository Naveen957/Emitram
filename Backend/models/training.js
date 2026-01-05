import mongoose from "mongoose";

const trainingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    trainer:{ type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ['pending','completed'], default: 'pending' },
    feedback:String,
    rate:Number
}, { timestamps: true });

const Training = mongoose.model("Training", trainingSchema);
export default Training;
