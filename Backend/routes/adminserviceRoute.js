import express from 'express'
import { adminService } from '../models/adminService.js'
import multer from  'multer'
import verifyAdmin from '../middlewares/adminAuth.js';
import { verifyUser } from '../middlewares/userAuth.js';

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer ({storage});




//create service
router.post('/servicelinkadd',verifyAdmin, upload.single('icon'),async (req, res) => {
  try {
    const { name, link, category, priority, package: pkg } = req.body || {};

    if (!name || !link || !category || !priority || !pkg) {
      return res.status(400).json({
        success: false,
        message: 'name, link, category, priority, and package are required'
      });
    }

    const newService = new adminService({
      name,
      link,
      category,
      priority,
      package: pkg,
      icon: req.file ? { data: req.file.buffer, contentType: req.file.mimetype } : undefined
  
    });

    await newService.save();

    res.status(200).json({
      success: true,
      message: 'service link added successfully',
      data: newService
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'internal server error'
    });
  }
});

//get all service or service by id
router.get(['/servicelinkget', '/servicelinkget/:id'],verifyUser, async (req, res) => {
  try {

    const { id } = req.params

    if (id) {
      const service = await adminService.findById(id).populate("category");
      if (!service) {
        res.status(404).json({
          success: false,
          message: 'service not found'
        })
      }
      return res.status(200).json({
        success: true,
        data: service
      })

    }

    const services = await adminService.find().populate("category")
    res.status(201).json({
      success: true,
      data: { services }
    })

  }
  catch (error) {
    res.status(500).json({
      success: false,
      mssage: 'internal server error'
    })
  }

});

//update service by id
router.put('/servicelinkupdate/:id',verifyAdmin,upload.single('icon'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, link, category, priority, package: pkg } = req.body;

    if (!name || !link || !category || !priority || !pkg) {
      return res.status(400).json({
        success: false,
        message: 'name, link, category, priority and package are required'
      });
    }

    const updateData = { name, link, category, priority, package: pkg };
    if (req.file) updateData.icon = { data: req.file.buffer, contentType: req.file.mimetype };

    const updatedservice = await adminService.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedservice) {
      return res.status(404).json({
        success: false,
        message: 'service not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'service updated successfully',
      data: updatedservice
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'server error'
    });
  }
});


//delete service
router.delete('/servicelinkdelete/:id',verifyAdmin,async(req,res)=>{
  try{
     const {id} = req.params;

     const deletedservice = await adminService.findByIdAndDelete(id)

     if(!deletedservice){
      return res.status(404).json({
        success:false,
        message:'service not found'
      })
     }
     res.status(200).json({
      success:true,
      message:'service deleted successfully',
      data:deletedservice
     })
  }
  catch(error){
    res.status(500).json({
      success:false,
      message:'server error'
    })
  }
})

export default router;