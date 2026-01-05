import express from "express";
import Role from "../models/role.js";
import verifyAdmin from "../middlewares/adminAuth.js";
import { verifyUser } from "../middlewares/userAuth.js";

const roleRouter = express.Router();

roleRouter.post("/crudroles",verifyAdmin, async (req, res) => {
  try {
    const { role, name, phone, gmail } = req.body || {};
    const newRole = new Role({ role, name, phone, gmail });
    await newRole.save();
    res.status(201).json({ message: "Role created successfully" ,newRole});
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// // READ ALL
roleRouter.get("/crudroles",verifyUser, async (req, res) => {
  try {
    const roles = await Role.find();
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// // READ ONE
roleRouter.get("/crudroles/:id",verifyUser, async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ error: "Role not found" });
    res.json(role);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE
roleRouter.put("/rolesupdate/:id",verifyAdmin, async (req, res) => {
  try {
    const updateData = {};
    if (req.body.role) updateData.role = req.body.role;
    if (req.body.name) updateData.name = req.body.name;
    if (req.body.phone) updateData.phone = req.body.phone;
    if (req.body.gmail) updateData.gmail = req.body.gmail;

    const updatedRole = await Role.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedRole) {
      return res.status(404).json({ error: "Role not found" });
    }

    res.json({
      message: "Role updated successfully",
      role: updatedRole
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// // DELETE
roleRouter.delete("/crudroles/:id",verifyAdmin, async (req, res) => {
  try {
    const deletedRole = await Role.findByIdAndDelete(req.params.id);
    if (!deletedRole) return res.status(404).json({ error: "Role not found" });
    res.json({ message: "Role deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default roleRouter;
