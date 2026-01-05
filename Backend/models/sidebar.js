import mongoose from "mongoose";

const toolsSchema = new mongoose.Schema({
  categoryname: { type: String, required: true },
  description:{type:String,required:true},
  priority: { type: Number },
  icon: {
    data: Buffer,
    contentType: String
  },
});


export const ToolsSchema = mongoose.model("Tools", toolsSchema);

const subtoolsSchema = new mongoose.Schema({
  name:{type:String},
  tool:{type:mongoose.Schema.Types.ObjectId,ref:"Tools"},
  priority:{type:Number},
  // priority:{type:String}
})

export const SubtoolsSchema = mongoose.model('Subtools',subtoolsSchema)

const toolLinkSchema = new mongoose.Schema({
  name:{type:String},
  link:{type:String},
  subtool:{type:mongoose.Schema.Types.ObjectId,ref:"Subtools"},
  priority:{type:String},
  image:{
    data: Buffer,
    contentType: String
  },
}) 


export const ToolLinkSchema = mongoose.model('ToolLink',toolLinkSchema)