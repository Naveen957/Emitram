import mongoose from 'mongoose';

const financeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    bdo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    amount: Number,
    created_at: { type: Date, default: Date.now },
    remarks:String
})

export default mongoose.model('FinanceReport', financeSchema);