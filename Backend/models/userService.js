import mongoose  from "mongoose";

const userserviceSchema = new mongoose.Schema({
   user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',       
        required: true
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'servicelink',    
        required: true
    },
    customername: { type: String ,required: true },
    phone: { type: Number ,required: true },
    createdAt: { type: Date, default: Date.now }

});
 export const userservice = mongoose.model('userservice',userserviceSchema)


