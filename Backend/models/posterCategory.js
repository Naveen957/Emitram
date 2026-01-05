import mongoose from "mongoose";

const posterCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // category name must be unique
  priority:{type:Number},
  createdAt: { type: Date, default: Date.now },
});

export const PosterCategory = mongoose.model("PosterCategory", posterCategorySchema);
