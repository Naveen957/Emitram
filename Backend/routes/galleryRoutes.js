import express from 'express'
import {GallerySchema} from '../models/gallery.js'
import multer from 'multer';

const galleryRouter = express.Router()
const storage = multer.memoryStorage(); 
const upload = multer({ storage });

galleryRouter.post("/gallery", upload.fields([{ name: "src" }, { name: "thumbnail" }]), async (req, res) => {
  try {
    const { type, title, videoUrl } = req.body;

    if (!type || !title) {
      return res.status(400).json({ error: "Type and title are required" });
    }

    let newItem;

    if (type === "image") {
      if (!req.files?.src) return res.status(400).json({ error: "Image file required" });

      newItem = new GallerySchema({
        type,
        title,
        src: {
          data: req.files.src[0].buffer,
          contentType: req.files.src[0].mimetype
        }
      });
    }

    if (type === "video") {
      if (!videoUrl) return res.status(400).json({ error: "Video URL required" });
      
      newItem = new GallerySchema({
        type,
        title,
        src: { url: videoUrl },
      });

      // Optional custom thumbnail
      if (req.files?.thumbnail) {
        newItem.thumbnail = {
          data: req.files.thumbnail[0].buffer,
          contentType: req.files.thumbnail[0].mimetype
        };
      }
    }

    await newItem.save();
    res.status(201).json({ message: "Gallery item added successfully", item: newItem });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});


 //GET - Fetch all gallery items

galleryRouter.get("/gallery", async (req, res) => {
  try {
    const items = await GallerySchema.find().sort({ createdAt: -1 });

    // Convert buffer to base64
    const response = items.map(item => {
      let src = null;
      let thumbnail = null;

      if (item.type === "image" && item.src?.data) {
        src = `data:${item.src.contentType};base64,${item.src.data.toString("base64")}`;
      }

      if (item.type === "video") {
        src = item.src.url;
        if (item.thumbnail?.data) {
          thumbnail = `data:${item.thumbnail.contentType};base64,${item.thumbnail.data.toString("base64")}`;
        }
      }

      return {
        _id: item._id,
        type: item.type,
        title: item.title,
        src,
        thumbnail
      };
    });

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

galleryRouter.get("/gallery/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const item = await GallerySchema.findById(id);
    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    let src = null;
    let thumbnail = null;

    if (item.type === "image" && item.src?.data) {
      src = `data:${item.src.contentType};base64,${item.src.data.toString("base64")}`;
    }

    if (item.type === "video") {
      src = item.src.url;
      if (item.thumbnail?.data) {
        thumbnail = `data:${item.thumbnail.contentType};base64,${item.thumbnail.data.toString("base64")}`;
      }
    }

    res.json({
      _id: item._id,
      type: item.type,
      title: item.title,
      src,
      thumbnail
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});


galleryRouter.delete("/gallery/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedItem = await GallerySchema.findByIdAndDelete(id);

    if (!deletedItem) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }

    res.status(200).json({ success: true, message: "Item deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


export default galleryRouter