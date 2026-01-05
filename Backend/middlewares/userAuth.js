import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const verifyUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_secret_key");

    // Find user
    const user = await User.findById(decoded.id).select("-password"); // Remove password from result
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    if (!user.activeSessions.find(s => s.token === token)) {
      return res.status(401).json({ msg: "Session expired or removed" });
    }

    req.user = user; // Attach user to request
    next();
    
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};