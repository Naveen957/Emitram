import express from 'express';
import { AboutbannerSchema } from '../models/aboutbanner.js';
import multer from 'multer';
import { verifyUser } from '../middlewares/userAuth.js';
import verifyAdmin from '../middlewares/adminAuth.js';

const storage = multer.memoryStorage();
const upload = multer({ storage });

const aboutbannerRouter = express.Router();

aboutbannerRouter.post('/aboutbanner', upload.single('image'), async (req, res) => {
  try {
    const { heading, subheading, sentence } = req.body;

    const newBanner = new AboutbannerSchema({
      heading,
      subheading,
      sentence,
      image: req.file
        ? {
            data: req.file.buffer,
            contentType: req.file.mimetype
          }
        : null
    });

    await newBanner.save();
    res.status(201).json({ success: true, message: "Banner saved" });
  } catch (error) {
    console.error("Error saving about banner:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
});


aboutbannerRouter.get("/aboutbanner", async (req, res) => {
  try {
    const banners = await AboutbannerSchema.find();

    const bannersWithBase64 = banners.map(banner => {
      let imageBase64 = "";
      if (banner.image?.data) {
        imageBase64 = `data:${banner.image.contentType};base64,${banner.image.data.toString("base64")}`;
      }
      return {
        _id: banner._id,
        heading: banner.heading,
        sentence: banner.sentence,
        subheading: banner.subheading,
        image: imageBase64
      };
    });

    res.json(bannersWithBase64);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

aboutbannerRouter.put("/aboutbanner/:id", upload.single("image"), async (req, res) => {
  try {
    const { heading, subheading, sentence } = req.body;
    const updateData = { heading, subheading, sentence };

    // If new image is uploaded
    if (req.file) {
      updateData.image = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };
    }

    const updatedBanner = await AboutbannerSchema.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updatedBanner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    // Convert updated image to Base64 for response
    let imageBase64 = "";
    if (updatedBanner.image?.data) {
      imageBase64 = `data:${updatedBanner.image.contentType};base64,${updatedBanner.image.data.toString("base64")}`;
    }

    res.json({
      _id: updatedBanner._id,
      heading: updatedBanner.heading,
      subheading: updatedBanner.subheading,
      sentence: updatedBanner.sentence,
      image: imageBase64
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




export default aboutbannerRouter;
