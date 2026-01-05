import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema({
  certificateImage: {
    data: Buffer,
    contentType: String,
  },
  stampImage: {
    data: Buffer,
    contentType: String,
  },
  centre_id: { type: String, required: true },
  owner: { type: String, required: true },
  address: { type: String },
  issued_date: { type: Date, default: Date.now },
  validity_years: { type: Number, default: 1 }, // auto expiry duration
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Certificate", certificateSchema);
