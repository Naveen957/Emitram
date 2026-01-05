import express from "express";
import multer from "multer";
import { UploadsSchema } from "../models/upload.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import { verifyUser } from "../middlewares/userAuth.js";

const uploadrouter = express.Router();
const storage = multer.memoryStorage();
const posts = multer({ storage });

uploadrouter.post("/upload",verifyAdmin, posts.single("pdf"), async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No PDF uploaded" });
    }

    const { name,priority } = req.body;

    const newPdf = new UploadsSchema({
      name,
      priority:priority || 1 ,
      file: { data: req.file.buffer, contentType: req.file.mimetype },
    });

    await newPdf.save();

    res
      .status(200)
      .json({ success: true, message: "PDF upload success", data: newPdf });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "PDF upload error",
      error: error.message,
    });
  }
});

uploadrouter.get("/upload",verifyUser, async (req, res) => {
  try {
    const pdfs = await UploadsSchema.find();
    res.status(200).json({ success: true, pdfs });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching PDF list",
      error: error.message
    });
  }
}); 


uploadrouter.get("/upload/:id",verifyUser, async (req, res) => {
  try {
    const pdf = await UploadsSchema.findById(req.params.id);

    if (!pdf) {
      return res.status(404).json({ success: false, message: "PDF not found" });
    }

    const pdfBase64 = pdf.file.data.toString("base64");

    res.status(200).json({
      success: true,
      message: "PDF fetched successfully",
      data: {
        _id: pdf._id,
        name: pdf.name,
        file: {
          contentType: pdf.file.contentType,
          data: pdfBase64,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching PDF",
      error: error.message,
    });
  }
});
uploadrouter.get("/upload/:id/view", async (req, res) => {
  try {
    const pdf = await UploadsSchema.findById(req.params.id);
    if (!pdf) return res.status(404).send("File not found");

    res.contentType(pdf.file.contentType);
    res.send(pdf.file.data); // send raw Buffer
  } catch (err) {
    res.status(500).send("Error fetching file");
  }
});

uploadrouter.put('/upload/:id',verifyAdmin, posts.single('pdf'), async (req, res) => {
  try {
    const { name ,priority} = req.body;

    const pdf = await UploadsSchema.findById(req.params.id);
    if (!pdf) {
      return res.status(404).json({ success: false, message: 'PDF not found' });
    }

    if (name) pdf.name = name;
        if (priority) pdf.priority = priority;

    if (req.file) {
      pdf.file = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };
    }

    await pdf.save();

    res.status(200).json({ success: true, message: 'PDF updated successfully', data: pdf });
  } catch (error) {
    res.status(500).json({ success: false, message: "PDF update error", error: error.message });
  }
});

uploadrouter.delete('/upload/:id',verifyAdmin,async(req,res)=>{
  try {
    const {id} = req.params

    const deleteItem = await UploadsSchema.findByIdAndDelete(id)

    if(!deleteItem){
      return res.status(400).json({success:false,message:"Item not found"})
    }
    res.status(200).json({success:true,message:"Item deleted successfully",data:deleteItem})
  } catch (error) {
    res.status(500).json({success:false,message:'item delete error'})
  }
})

uploadrouter.get("/upload/:id/download", async (req, res) => {
  try {
    const pdf = await UploadsSchema.findById(req.params.id);

    if (!pdf) {
      return res.status(404).json({ success: false, message: "PDF not found" });
    }

    res.set({
      "Content-Type": pdf.file.contentType,
      "Content-Disposition": `attachment; filename="${pdf.name || "file"}.pdf"`,
    });

    res.send(pdf.file.data); // send raw buffer for download
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error downloading PDF",
      error: error.message,
    });
  }
});


export default uploadrouter;
