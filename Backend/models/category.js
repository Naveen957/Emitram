import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
   name:{type:String},
   package:{type:String},
   priority:{type:Number},
   image:{data:Buffer,
    ContentType:String
   }
})

export const Category = mongoose.model('category',categorySchema) 
