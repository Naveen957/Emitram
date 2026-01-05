import mongoose from 'mongoose'

const gallerySchema = new mongoose.Schema({
    type: {
    type: String,
    enum: ["image", "video"],
    required: true,
  },
    title: {
    type: String,
    required: true,
  },  src: {
    data: Buffer,
    contentType: String,
    url: String, 
  },
   thumbnail: {
    data: Buffer,
    contentType: String,
    url: String,
  },
})

export const GallerySchema = mongoose.model('Gallery',gallerySchema) 