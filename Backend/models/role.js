import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
  role: { type: String },
  name: { type: String },
  phone: {
    type: Number,
    required: true,
    match: /^[0-9]{10}$/ 
  },
  gmail: {
    type: String,
    required: true,
    match: /^[\w.+\-]+@gmail\.com$/, 
    trim: true
  }

});

const Role = mongoose.model("Role", roleSchema);
export default Role;
