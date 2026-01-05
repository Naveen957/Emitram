import mongoose from "mongoose"

const Serviceschema = new mongoose.Schema({
   name:{type:String},
   category:{
           type: mongoose.Schema.Types.ObjectId,
           ref: 'category',    
           required: true
       },
   link:{type:String},
   priority:{type:Number},
   package:{type:String},
   icon:{
    data:Buffer,
    contentType:String,
   },
   createdAt: { type: Date, default: Date.now },

})
export const adminService  = mongoose.model("servicelink",Serviceschema)