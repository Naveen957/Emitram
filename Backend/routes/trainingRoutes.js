import express from "express";
import Training from "../models/training.js";
import TrainingSchedule from "../models/trainingSchedule.js";
import User from "../models/user.js";
import { verifyUser } from "../middlewares/userAuth.js"
import verifyStaffAdmin from "../middlewares/staffAuth.js"
import Staff from "../models/staff.js";
import Designation from "../models/designation.js";

const router = express.Router();

router.post("/", verifyUser, async (req, res) => {
    try {
        const user = req.user;

        // check if user already has training
        const exist = await Training.findOne({ user: user._id });
        if (exist) {
            return res.status(200).json({ success: true, message: "Already have training" });
        }

        // get all trainer designations
        const designations = await Designation.find({ role: "Trainer" });
        if (!designations.length) {
            return res.status(404).json({ success: false, message: "No trainer designations found" });
        }

        const designationIds = designations.map(d => d._id);

        // get staff with trainer designation
        let staffList = await Staff.find({ designation: { $in: designationIds } })
            .populate("user", "_id name status role");

        // only active staff
        staffList = staffList.filter(
            s => s.user && s.user.status === "active" && s.user.role === "staff"
        );

        if (!staffList.length) {
            return res.status(404).json({ success: false, message: "No active trainer staff found" });
        }

        // calculate workloads
        const workloads = await Promise.all(
            staffList.map(async s => {
                const pendingCount = await Training.countDocuments({
                    trainer: s.user._id,
                    status: "pending"
                });
                return {
                    userId: s.user._id,
                    name: s.user.name,
                    designation: s.designation,
                    pendingCount
                };
            })
        );

        workloads.sort((a, b) => a.pendingCount - b.pendingCount);

        const admin = await User.findOne({ role: "admin" });

        // 👇 take the userId, not the whole object
        const trainerId = workloads.length ? workloads[0].userId : admin._id;

        // create new training
        const newtraining = new Training({
            user: user._id,
            trainer: trainerId
        });

        await newtraining.save();

        res.status(201).json({
            success: true,
            message: "Added Successfully",
            newtraining
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.put("/:id", verifyUser, async (req, res) => {
    try {
        const { id } = req.params;
        const { status, feedback, rate } = req.body;

        // Validation for allowed status
        if (status && !["pending", "completed"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status value" });
        }

        const updatedTraining = await Training.findByIdAndUpdate(
            id,
            { $set: { status, feedback, rate } },
            { new: true, runValidators: true }
        );

        if (!updatedTraining) {
            return res.status(404).json({ success: false, message: "Training not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Training updated successfully",
            data: updatedTraining
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get("/getall", verifyStaffAdmin, async (req, res) => {
    try {
        const { trainer, status, user, days } = req.query;
        let filter = {};

        if (trainer) filter.trainer = trainer;
        if (status) filter.status = status;
        if (user) filter.user = user;

        if (days) {
            const daysInt = parseInt(days, 10);
            if (!isNaN(daysInt)) {
                const cutoff = new Date();
                cutoff.setDate(cutoff.getDate() - daysInt); // subtract days
                filter.createdAt = { $gte: cutoff }; // only last N days
            }
        }

        let training = await Training.find(filter)
            .populate("user", "_id name profile_pic")
            .populate("trainer", "_id name profile_pic")
            .sort({ createdAt: -1 });

        // Convert profile_pic buffer → base64
        const formatted = training.map(t => {
            const obj = t.toObject();

            if (obj.user?.profile_pic?.data) {
                obj.user.profile_pic = `data:${obj.user.profile_pic.contentType};base64,${obj.user.profile_pic.data.toString("base64")}`;
            } else {
                obj.user.profile_pic = null;
            }

            if (obj.trainer?.profile_pic?.data) {
                obj.trainer.profile_pic = `data:${obj.trainer.profile_pic.contentType};base64,${obj.trainer.profile_pic.data.toString("base64")}`;
            } else {
                obj.trainer.profile_pic = null;
            }

            return obj;
        });

        res.status(200).json({ success: true, message: "Fetched Successfully", training: formatted });
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});


router.get("/", verifyUser, async (req, res) => {
    try {
        const user = req.user
        if (user.role === "user") {
            const training = await Training.findOne({ user: user._id })
                .populate("user", "_id name")
                .populate("trainer", "_id name mobile profile_pic").lean();;

            // Convert profile_pic to base64 string
            if (training.trainer && training.trainer.profile_pic && training.trainer.profile_pic.data) {
                training.trainer.profile_pic = `data:${training.trainer.profile_pic.contentType};base64,${training.trainer.profile_pic.data.toString('base64')}`;
            }
            const scheduleCount = await TrainingSchedule.countDocuments({ trainingId: training._id });

            return res.status(200).json({
                success: true,
                message: "user training retrieved successfully",
                training,
                processCount: scheduleCount
            });
        }

        else if (user.role === "staff") {
            const training = await Training.find({ trainer: user._id }).populate("user", "_id name ").populate("trainer", "_id name")
            return res.status(200).json({ success: true, message: "trainer training Successfully", training });
        }
        res.status(404).json({ success: false, message: "training not found" });
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

router.post("/schedule/:trid", verifyUser, async (req, res) => {
    try {
        const user = req.user
        const { date, timeSlot, title, remarks } = req.body
        const trainingId = req.params.trid
        const training = await Training.findById(trainingId)
        if (!training) {
            res.status(404).json({ success: false, message: "training not found" });
        }
        if (!(user._id.equals(training.user) || user._id.equals(training.trainer))) {
            return res.status(403).json({ success: false, message: "User missmatch" });
        }
        let existingSchedule = await TrainingSchedule.findOne({
            trainer: training.trainer,
            date,
            timeSlot,
        });
        if (existingSchedule) {
            return res.status(409).json({ success: false, message: "Time slot is not available" });
        }
        // existingSchedule = await TrainingSchedule.findOne({
        //     trainingId,
        //     date
        // })
        // if (existingSchedule) {
        //     return res.status(409).json({ success: false, message: "Only one slot can book for one day" });
        // }
        const schedule = new TrainingSchedule({
            user: training.user,
            trainer: training.trainer,
            trainingId: training._id,
            date: date,
            timeSlot: timeSlot,
            title: title || "Tutorial",
            remarks: remarks || undefined
        })
        await schedule.save()
        res.status(201).json({ success: true, message: "training scheduled", schedule });
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})
router.get("/schedule", verifyUser, async (req, res) => {
    try {
        const { trainer, user, date, timeSlot, trainingId } = req.query;
        let filter = {};
        if (trainer) filter.trainer = trainer
        if (user) filter.user = user
        if (date) filter.date = date
        if (timeSlot) filter.timeSlot = timeSlot
        if (trainingId) filter.traingId = trainingId
        const timeOrder = ["10:00", "11:00", "12:00", "1:30", "2:30", "3:30", "4:30", "5:30"];
        const schedules = await TrainingSchedule.find(filter).sort({ date: 1 }).lean();
        schedules.sort((a, b) => {
            return timeOrder.indexOf(a.timeSlot) - timeOrder.indexOf(b.timeSlot);
        });
        res.status(200).json({ success: true, message: "fetched successfully", schedules });
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

router.get("/schedule/:id", verifyUser, async (req, res) => {
    try {
        const id = req.params.id
        const schedule = await TrainingSchedule.findById(id).populate("user", "_id name email mobile centre_id profile_pic").lean()
        if (!schedule) {
            return res.status(404).json({ success: false, message: "Not found schedule" })
        }
        if (schedule.user.profile_pic && schedule.user.profile_pic.data) {
            schedule.user.profile_pic = `data:${schedule.user.profile_pic.contentType};base64,${schedule.user.profile_pic.data.toString('base64')}`;
        }
        return res.status(200).json({ success: true, message: "schedule fetched", schedule })
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

router.put("/schedule/:id", verifyUser, async (req, res) => {
    try {
        const user = req.user
        const id = req.params.id
        let updateData = { ...req.body };
        if (user.role === "user") {
            return res.status(403).json({ success: false, message: "User missmatch" });
        }
        const existingSchedule = await TrainingSchedule.findOne({
            trainer: user._id,
            date: updateData.date || undefined,
            timeslot: updateData.timeSlot || undefined,
        });
        if (existingSchedule) {
            return res.status(409).json({ success: false, message: "Time slot is not available" });
        }
        const schedule = await TrainingSchedule.findByIdAndUpdate(id, updateData, { new: true })
        if (!schedule) {
            res.status(404).json({ success: false, message: "schedule not found" });
        }
        res.status(201).json({ success: true, message: "training scheduled", schedule });
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

router.put("/user/schedule-status", verifyUser, async (req, res) => {
    try {
        const user = req.user
        user.trainingScheduled = true
        await user.save()
        res.status(201).json({ success: true, message: "Successfully changed" })
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

router.get("/view-user", verifyStaffAdmin, async (req, res) => {
    try {
        const user = req.user
        if (user.role === "admin") {
            const training = await Training.find().populate("user", "_id name").populate("trainer", "_id name")
            return res.status(200).json({ success: true, message: "Successfully fetched", training })
        } else if (user.role === "staff") {
            const training = await Training.find({ trainer: user._id })
                .populate("user", "_id name centre_id location mobile profile_pic email");

            const formatted = training.map(u => {
                const obj = u.toObject();
                obj.user = {
                    ...obj.user,
                    profile_pic: obj.user?.profile_pic?.data
                        ? `data:${obj.user.profile_pic.contentType};base64,${obj.user.profile_pic.data.toString("base64")}`
                        : null,
                };
                return obj;
            });

            return res.status(200).json({
                success: true,
                message: "Successfully fetched",
                training: formatted
            });
        }

        else {
            return res.status(309).json({ success: false, message: "You cant access this" })
        }

    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

router.post("/schedule-dummy", verifyUser, async (req, res) => {
    try {
        const user = req.user
        const { date, timeSlot } = req.body

        if (user.role !== "staff") {
            return res.status(309).json({ success: false, message: "Only staff" });
        }
        let existingSchedule = await TrainingSchedule.findOne({
            trainer: user._id,
            date,
            timeSlot,
        });
        if (existingSchedule) {
            return res.status(409).json({ success: false, message: "Time slot is not available" });
        }
        const schedule = new TrainingSchedule({
            trainer: user._id,
            date: date,
            timeSlot: timeSlot,
            status: "dummy"
        })
        await schedule.save()
        res.status(201).json({ success: true, message: "dummy scheduled", schedule });
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

router.delete("/schedule-dummy", verifyUser, async (req, res) => {
    try {
        const user = req.user;
        const { date, timeSlot } = req.body;
        if (user.role !== "staff") {
            return res.status(309).json({ success: false, message: "Only staff can delete schedules" });
        }

        // Delete all schedules matching the condition
        const result = await TrainingSchedule.deleteMany({
            trainer: user._id,
            date,
            timeSlot,
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, message: "No schedules found to delete" });
        }

        res.status(200).json({
            success: true,
            message: `${result.deletedCount} schedule(s) deleted successfully`,
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});


router.put("/trainer/markLeave", verifyUser, async (req, res) => {
    try {
        const { checked, date } = req.body;
        const user = req.user;

        if (user.role !== "staff") {
            return res.status(403).json({ success: false, message: "You can't change this" });
        }

        const times = ["10:00", "11:00", "12:00", "1:30", "2:30", "3:30", "4:30", "5:30"];

        if (checked) {
            const dummys = [];
            for (const timeSlot of times) {
                const exist = await TrainingSchedule.findOne({
                    trainer: user._id,
                    date,
                    timeSlot,
                });
                if (!exist) {
                    dummys.push({
                        trainer: user._id,
                        date,
                        timeSlot,
                        status: "dummy"
                    });
                }
            }
            if (dummys.length > 0) {
                const result = await TrainingSchedule.insertMany(dummys);
                return res.status(201).json({ success: true, message: 'Dummy inserted', data: result });
            } else {
                return res.status(200).json({ success: true, message: 'All slots already exist' });
            }

        } else {
            const result = await TrainingSchedule.deleteMany({ trainer: user._id, date, status: "dummy" });
            return res.status(200).json({ success: true, message: 'Dummy deleted successfully', data: result });
        }

    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get("/schedules/get/:trid", verifyUser, async (req, res) => {
    try {
        const schedules = await TrainingSchedule.find({ trainingId: req.params.trid }).sort("date")
        if (!schedules) {
            return res.status(404).json({ success: false, message: "Training not found" })
        }
        return res.status(200).json({ success: true, message: "Fetched successfully", schedules })
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

router.get("/schedules/dash-count", verifyUser, async (req, res) => {
    try {
        const user = req.user
        if (user.role === "staff") {
            let counts = {}
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date();
            endOfDay.setHours(23, 59, 59, 999);
            counts.sessionCompleted = await TrainingSchedule.countDocuments({ trainer: user._id, status: "completed" })
            counts.customersTrained = await Training.countDocuments({ trainer: user._id, status: "completed" })
            counts.totalPendings = await Training.countDocuments({ trainer: user._id, status: "pending" })
            counts.todaySession = await TrainingSchedule.countDocuments({
                trainer: user._id,
                date: { $gte: startOfDay, $lte: endOfDay },
                status: { $in: ['scheduled', 'completed'] }

            })
            const latest = await Training.findOne({ trainer: user._id }).sort({ createdAt: -1 }).populate("user", "_id name centre_id");
            const trainings = await Training.find({
                trainer: user._id,
                status: "completed",
            });
            let total = 0,
                count = 0;
            for (const session of trainings) {
                if (typeof session.rate === "number") {
                    total += session.rate;
                    count++;
                }
            }
            const avgRate = count > 0 ? Number((total / count).toFixed(1)) : 5;
            
            return res.status(200).json({ success: true, message: "Fetched successfully", counts, latest, avgRate })
        }
        else {
            return res.status(309).json({ success: false, message: "You can't access this" })
        }
    }
    catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
})

export default router;
