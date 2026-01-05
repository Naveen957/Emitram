import mongoose from "mongoose";

const uploadsSchema = new mongoose.Schema({
    name:{type:String},
    file:{data:Buffer,contentType:String},
    priority:{type:Number,min:1,max:5,default:1}
})

export const UploadsSchema = mongoose.model('uploads',uploadsSchema)