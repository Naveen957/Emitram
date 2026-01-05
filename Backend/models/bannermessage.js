import mongoose from "mongoose";

const bannerMessageSchema = new mongoose.Schema({

    message:{type:String}
});


export default bannerMessageSchema;