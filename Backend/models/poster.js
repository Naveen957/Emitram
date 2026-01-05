import mongoose from "mongoose";

const posterSchema = new mongoose.Schema({
  title: { type: String },
  file: { data: Buffer, contentType: String },
  priority:{type:Number},
  category:{type:mongoose.Schema.Types.ObjectId,ref:'PosterCategory',required:true},
  createdAt: { type: Date, default: Date.now },
   
});

export const PosterSchema = mongoose.model("Poster", posterSchema);
