import express from "express";
import multer from "multer";
import { ToolsSchema, SubtoolsSchema, ToolLinkSchema } from "../models/sidebar.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import {verifyUser} from "../middlewares/userAuth.js";

const router = express.Router();
const upload = multer(); // memory storage for buffers

// ================= TOOLS CRUD =================

// Create Tool
router.post("/tools",verifyAdmin, upload.single("icon"), async (req, res) => {
  try {
    const { categoryname, description,priority } = req.body;

    const newTool = new ToolsSchema({
      categoryname,
      priority,
      description,
      icon: req.file
        ? { data: req.file.buffer, contentType: req.file.mimetype }
        : undefined,
    });

    await newTool.save();
    res.status(201).json({ success: true, data: newTool });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get All Tools
router.get("/tools",verifyUser, async (req, res) => {
  try {
    const tools = await ToolsSchema.find().lean();
    res.json({ success: true, data: tools });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Tool by ID
router.get("/tools/:id", async (req, res) => {
  try {
    const tool = await ToolsSchema.findById(req.params.id).lean();
    if (!tool) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, data: tool });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Tool
router.put("/tools/:id",verifyAdmin, upload.single("icon"), async (req, res) => {
  try {
    const updateData = {
      categoryname: req.body.categorynam,
      description: req.body.description,
      priority:req.body.priority
    };
    if (req.file) {
      updateData.icon = { data: req.file.buffer, contentType: req.file.mimetype };
    }
    const updated = await ToolsSchema.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete Tool
router.delete("/tools/:id",verifyAdmin, async (req, res) => {
  try {
    await ToolsSchema.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}); 


// ================= SUBTOOLS CRUD =================

// Create Subtool
router.post("/subtools",verifyAdmin, async (req, res) => {
  try {
  
    const { name, tool, priority } = req.body;

    const newSubtool = new SubtoolsSchema({ name, tool, priority });
    await newSubtool.save();

    res.status(201).json({ success: true, data: newSubtool });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get All Subtools (with tool populated)
router.get("/subtools", async (req, res) => {
  try {
    const {toolId} = req.query
    let filter = {}
    if (toolId){
      filter.tool=toolId
    }
    const subtools = await SubtoolsSchema.find(filter).populate("tool").lean();
    res.json({ success: true, data: subtools });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Subtool
router.put("/subtools/:id",verifyAdmin, async (req, res) => {
  try {
    const updated = await SubtoolsSchema.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete Subtool
router.delete("/subtools/:id",verifyAdmin, async (req, res) => {
  try {
    await SubtoolsSchema.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// ================= TOOL LINKS CRUD =================

// Create ToolLink
router.post("/toollinks",verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, link, subtool, priority } = req.body;

    const newLink = new ToolLinkSchema({
      name,
      link,
      subtool,
      priority,
      image: req.file
        ? {
            data: req.file.buffer,
            contentType: req.file.mimetype,
          }
        : undefined,
    });

    await newLink.save();
    res.status(201).json({ success: true, data: newLink });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// Get All ToolLinks (populate subtool + tool)
router.get("/toollinks", async (req, res) => {
  try {
    const links = await ToolLinkSchema.find()
      .populate({ path: "subtool", populate: { path: "tool" } })
      .lean();
    res.json({ success: true, data: links });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});



// Update ToolLink
router.put("/toollinks/:id",verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const updateData = {
      name: req.body.name,
      link: req.body.link,
      subtool: req.body.subtool,
      priority: req.body.priority
    };
    if (req.file) updateData.image = req.file.buffer;

    const updated = await ToolLinkSchema.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete ToolLink
router.delete("/toollinks/:id",verifyAdmin, async (req, res) => {
  try {
    await ToolLinkSchema.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/tools/:id/icon", async (req, res) => {
  try {
    const tool = await ToolsSchema.findById(req.params.id);
    if (!tool || !tool.icon?.data) return res.status(404).send("No icon found");

    res.set("Content-Type", tool.icon.contentType);
    res.send(tool.icon.data);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// In your sidebar.js (router)
router.get("/toollinks/:id/image", async (req, res) => {
  try {
    const link = await ToolLinkSchema.findById(req.params.id);
    if (!link || !link.image?.data) return res.status(404).send("No image found");

    res.set("Content-Type", link.image.contentType);
    res.send(link.image.data);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/tools/:id/full",verifyUser, async (req, res) => {
  try {
    const tool = await ToolsSchema.findById(req.params.id).lean();
    if (!tool) {
      return res
        .status(404)
        .json({ success: false, message: "Tool not found" });
    }

    const subtools = await SubtoolsSchema.find({ tool: tool._id }).lean();

    const subtoolsWithLinks = await Promise.all(
      subtools.map(async (sub) => {
        const links = await ToolLinkSchema.find({ subtool: sub._id }).lean();
        return {
          ...sub,
          tools: links.map((l) => {
            let imageBase64 = null;
            if (l.image && l.image.data) {
              imageBase64 = `data:${l.image.contentType};base64,${l.image.data.toString("base64")}`;
            }
            return {
              id: l._id,
              title: l.name,
              url: l.link,
              image: imageBase64,
            };
          }),
        };
      })
    );

    res.json({
      success: true,
      data: { ...tool, subcategories: subtoolsWithLinks },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
