import mongoose from 'mongoose'

const ratechartschema = new mongoose.Schema({
    filename:{type:String,required:true},
    pdf:{type:Buffer,reqired:true},
    contentType:{type:String,default:"application/pdf"},
    updatedAt:{type:Date,default:Date.now},
});

export const Ratechart = mongoose.model('Ratechart',ratechartschema);