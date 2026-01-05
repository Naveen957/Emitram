import mongoose from "mongoose";

const paymentsSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    customerName:{type:String,required:true},
    phone:{type:String,required:true},
    service:[{
        servicename:{type:String,required:true},
        amount:{type:Number,required:true}
    }], 
    receiptId:{type:Number,unique:true},
    date:{type:Date,default:Date.now}
})

export const PaymentsSchema = mongoose.model('Payments',paymentsSchema);