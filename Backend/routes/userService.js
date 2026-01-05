import express from 'express'
import { userservice } from '../models/userService.js'
import mongoose from 'mongoose';
import { adminService } from '../models/adminService.js'
import User from '../models/user.js'
import { verifyUser } from '../middlewares/userAuth.js';
const router = express.Router();

router.post('/userserviceadd',verifyUser, async (req, res) => {
    try {
        const { user, service, customername, phone } = req.body

        if (!mongoose.Types.ObjectId.isValid(user) || !mongoose.Types.ObjectId.isValid(service)) {
            return res.status(404).json({
                success: false,
                message: 'invalid user or service'
            })
        }

        const newservice = new userservice({ user, service, customername, phone })
        await newservice.save();

        res.status(200).json({
            success: true,
            message: 'service Added Successfully',
            data: { newservice }
        })
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: 'server error'
        })
    }
})

router.get('/userserviceget',verifyUser, async (req, res) => {

    try {
        const newuserservice = await userservice
            .find()
            .populate("user", "name mobile centre_id")
            .populate("service", "name")

        res.status(200).json({
            success: true,
            data: newuserservice
        })
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'server error'
        })

    }
});
router.get('/userserviceget/:userId',verifyUser, async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required'
      });
    }

    // Find latest service for the user
    const latestService = await userservice
      .findOne({ user: userId })
      .sort({ createdAt: -1 }) // latest first
      .populate("user", "name mobile centre_id")
      .populate("service", "name");

    if (!latestService) {
      return res.status(404).json({
        success: false,
        message: 'No service found for this user'
      });
    }

    return res.status(200).json({
      success: true,
      data: latestService
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});


router.delete('/userservicedelete/:id',verifyUser, async (req, res) => {
    try {
        const { id } = req.params
        if (!id) {
            res.status(400).json({
                success: false,
                message: 'id required'
            })
        }
        const deleteuserservice = await userservice.findByIdAndDelete(id)
        if (!deleteuserservice) {
            res.status(404).json({
                success: false,
                message: 'service not found'
            })
        }
        return res.status(200).json({
            success: true,
            message: 'service deleted successfully'
        })

    }
    catch (error) {
        console.error(error)
        res.status(500).json({
            success: false,
            message: 'server error'

        })
    }
})
export default router;