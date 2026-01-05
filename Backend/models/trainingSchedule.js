import mongoose from "mongoose";

const trainingScheduleSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    trainer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    trainingId: { type: mongoose.Schema.Types.ObjectId, ref: "Training" },
    status: { type: String, enum: ['scheduled', 'completed','absent','dummy'], default: 'scheduled' },
    date: {
        type: Date,
        required: true,
    },
    timeSlot: { type: String, enum: ['10:00', '11:00', '12:00', '1:30', '2:30', '3:30', '4:30', '5:30'] },
    title: String,
    remarks:String
}, { timestamps: true });

const TrainingSchedule = mongoose.model("TrainingSchedule", trainingScheduleSchema);
export default TrainingSchedule;
