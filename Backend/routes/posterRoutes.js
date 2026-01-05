import express from "express";
import multer from "multer";
import { PosterSchema } from "../models/poster.js";
import sharp from "sharp";
import User from "../models/user.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import verifyAdmin from "../middlewares/adminAuth.js";
import { verifyUser } from "../middlewares/userAuth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// go up one folder (..), then into uploads
const logoPath = path.join(__dirname, "../uploads", "e-Mithram Logo.svg");

const logoBase64 = fs.readFileSync(logoPath).toString("base64");

// stamp path
const stampPath = path.join(__dirname, "../uploads", "e-Mithram Logo.svg");

// read and convert to buffer
const stampBuffer = fs.readFileSync(stampPath);

const posterRouter = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

/**
 * 🔧 Helper: wrap text into lines (for SVG <tspan>)
 */
function wrapText(text, maxChars = 25) {
  if (!text) return [];
  const regex = new RegExp(`(.{1,${maxChars}})(\\s|$)`, "g");
  return text.match(regex) || [];
}

/**
 * 🔧 Helper function to generate final poster with text + footer
 */
async function generateFullPoster(
  buffer,
  text = "",
  fontSize = 48,
  x = 50,
  y = 60,
  userInfo = {}
) {
  const baseImage = sharp(buffer);
  const metadata = await baseImage.metadata();
  const stampResized = await sharp(stampBuffer, { density: 300 }) // high quality
    .resize(400, 50) // keep space for text + logo
    .toBuffer();

  // --- Text overlay (centre_id in poster body)
  const textSvg = `
  <svg width="${metadata.width}" height="${metadata.height}">
    <text
      x="690"   
      y="500"
      font-size="33"
      fill="black"
      opacity="0.3"
      font-family="Arial"
      font-weight="bold"
    >
      ${text}
    </text>
  </svg>
`;


  // --- Wrap address into tspans
  const wrappedAddress = wrapText(userInfo.address || "Unknown Address", 30);
  let addressTspans = "";
  wrappedAddress.forEach((line, i) => {
    addressTspans += `<tspan x="${metadata.width - 430}" dy="${i === 0 ? 0 : 26
      }">${line.trim()}</tspan>`;
  });

  // --- Footer (logo + © + user info)
  const footerHeight = 200;
  const footerSvg = `
  <svg width="${metadata.width}" height="${footerHeight}" xmlns="http://www.w3.org/2000/svg">

    <!-- Background -->
    <rect width="100%" height="100%" fill="white" />

    <!-- Top Row -->
    <image href="data:image/svg+xml;base64,${logoBase64}"
           x="70" y="-200" height="500" width="500" />

           <svg viewBox="0 0 10 100" xmlns="http://www.w3.org/2000/svg" style="width:20px; height:100px;" x="670" y="15">
  <line x1="5" y1="0" x2="5" y2="70" stroke="#2F2C68" stroke-width="3" stroke-linecap="round" />
</svg>


   <text x="${metadata.width - 350}" y="60"
      font-size="36" font-weight="bold"
      font-family="Arial" fill="#003366"
      textLength="400" lengthAdjust="spacingAndGlyphs" >
  ${userInfo.place || "Unknown Place"}
</text>


    <!-- Divider line -->
    <line x1="0" y1="110" x2="${metadata.width}" y2="110" stroke="#ccc" stroke-width="2" />

    <!-- Bottom Row Background -->
    <rect x="0" y="110" width="100%" height="90" fill="#0a4dad" />

    <!-- Phone Section -->
    <circle cx="80" cy="155" r="25" fill="white" />
    <svg xmlns="http://www.w3.org/2000/svg" x="68" y="140" width="26" height="26" 
         viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.5" 
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>
    </svg>
    <text x="120" y="150" font-size="18" font-family="Arial" fill="white">For More Info</text>
    <text x="120" y="177" font-size="30" font-family="Arial" font-weight="bold" fill="white" letter-spacing="2">
      ${userInfo.phone || "+91 00000 00000"}
    </text>

    <!-- Location Section -->
    <circle cx="${metadata.width - 470}" cy="155" r="25" fill="white" />
    <svg xmlns="http://www.w3.org/2000/svg" x="${597}" y="140" width="26" height="26" 
         viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.5" 
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
    <text x="${metadata.width - 240}" y="155" font-size="22" font-family="Arial" fill="white" font-weight="bold">
      ${addressTspans}
    </text>
  </svg>
`;

  return await sharp({
    create: {
      width: metadata.width,
      height: metadata.height + footerHeight,
      channels: 4,
      background: "white",
    },
  })
    .composite([
      { input: buffer, top: 0, left: 0 },
      { input: Buffer.from(textSvg), top: 0, left: 0 },
      { input: Buffer.from(footerSvg), top: metadata.height, left: 0 },
      {
        input: stampResized,
        top: 420,
        left: 600,
        blend: "overlay",
        opacity: 0.3,
      },
    ])
    .png()
    .toBuffer();
}

// ---------------- Routes ----------------

// Upload poster
posterRouter.post("/posters", verifyAdmin, upload.single("posterImage"), async (req, res) => {
  try {
    const { title, priority, category } = req.body;

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Poster image is required" });
    }

    const newPoster = new PosterSchema({
      title,
      priority,
      category,
      file: { data: req.file.buffer, contentType: req.file.mimetype },
    });

    await newPoster.save();

    res.status(200).json({
      success: true,
      message: "Poster uploaded successfully",
      data: newPoster,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error uploading poster",
      error: error.message,
    });
  }
});

// Get list of posters
// Get list of posters
posterRouter.get("/posters", verifyUser, async (req, res) => {
  try {
    const posters = await PosterSchema.find()
      .populate("category", "_id name") // 👈 only bring back category name
      .lean();

    const postersWithBase64 = posters.map((poster) => {
      if (poster.file && poster.file.data) {
        return {
          ...poster,
          category: poster.category?.name || null, // 👈 replace ObjectId with name
          img: `data:${poster.file.contentType};base64,${poster.file.data.toString("base64")}`,
        };
      }
      return {
        ...poster,
        category: poster.category?.name || null,
      };
    });

    res.status(200).json({ success: true, data: postersWithBase64 });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching posters",
      error: error.message,
    });
  }
});



// View poster directly in browser
posterRouter.get("/poster/full/:id", async (req, res) => {
  try {
    const { userId, fontSize = 20, x = 855, y = 255 } = req.query;

    const poster = await PosterSchema.findById(req.params.id);
    if (!poster) {
      return res.status(404).send("Poster not found");
    }

    const user = await User.findById(userId);
    const text = user?.location?.place || "NO_place";

    const userInfo = {
      address: `${user?.location?.place || "Unknown Place"}, ${user?.location?.district || "Unknown District"}, ${user?.location?.state || "Unknown State"}`,
      phone: user?.mobile || "N/A",
      place: user?.location?.place || "location Not found",
    };

    const finalImage = await generateFullPoster(
      poster.file.data,
      text,
      fontSize,
      x,
      y,
      userInfo
    );

    res.set("Content-Type", "image/png");
    res.send(finalImage);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error generating poster with text + footer");
  }
});

// Update poster
posterRouter.put("/posters/:id", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const updateData = { title: req.body.title };

    if (req.file) {
      updateData.file = {
        data: req.file.buffer,
        contentType: req.file.mimetype,
      };
    }

    const updatedPoster = await PosterSchema.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updatedPoster) {
      return res
        .status(404)
        .json({ success: false, message: "Poster not found" });
    }

    res.status(200).json({
      success: true,
      message: "Poster updated successfully",
      data: updatedPoster,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating poster",
      error: error.message,
    });
  }
});

// Delete poster
posterRouter.delete("/posters/:id", verifyAdmin, async (req, res) => {
  try {
    const deletedPoster = await PosterSchema.findByIdAndDelete(req.params.id);

    if (!deletedPoster) {
      return res
        .status(404)
        .json({ success: false, message: "Poster not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "Poster deleted successfully" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting poster",
      error: error.message,
    });
  }
});


export default posterRouter;
