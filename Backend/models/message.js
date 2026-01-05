import mongoose  from "mongoose";

const messageSchema = new mongoose.Schema({
    title:{type:String},
    notifitcationtype:{type:String},
    message:{type:String},
    image:{
        data:Buffer,
        contentType:String
    },
});

export { messageSchema };
export const Message = mongoose.model('Message', messageSchema);