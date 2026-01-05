import express from 'express'
import multer from 'multer'
import { Category } from '../models/category.js';
import verifyAdmin from '../middlewares/adminAuth.js';
import { verifyUser } from '../middlewares/userAuth.js';

const router = express.Router();
const storage =multer.memoryStorage();
const upload = multer({ storage: storage });

router.post('/categoryadd',verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const newCategory = new Category({
      name: req.body.name,
      image: {
        data: req.file.buffer,
        contentType: req.file.mimetype
      },
      package: req.body.package,
      priority: req.body.priority
    });

    await newCategory.save();

    return res.status(200).json({
      success: true,
      message: 'Category added successfully'
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'server error' });
  }
});

// serve category image
router.get("/image/:id", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category || !category.image || !category.image.data) {
      return res.status(404).send("Image not found");
    }

    res.set("Content-Type", category.image.contentType);
    res.send(category.image.data);
  } catch (err) {
    res.status(500).send("Server error");
  }
});


router.get('/categories',verifyUser, async (req, res) => {
  try {
    const categories = await Category.find();
    
    res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'server error' });
  }
});

router.get('/categories/:id',verifyUser, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.status(200).json({ success: true, category });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'server error' });
  }
});

router.put('/categoryupdate/:id',verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;

    // Build update object
    const updateData = {
      name: req.body.name,
      package:req.body.package,
      priority:req.body.priority
    };

    if (req.file) {
      updateData.image = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory
    });

  } catch (error) {
    console.error("Server Error");
    res.status(500).json({
      success: false,
      message: "server error"
    });
  }
});

router.delete('/categorydelete/:id',verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deletedcategory = await Category.findByIdAndDelete(id);

    if (!deletedcategory) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
      data: deletedcategory
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});


export default router;