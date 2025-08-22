import mongoose from 'mongoose';

const WithdrawalSchema = new mongoose.Schema({
    UserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    Name: {
        type: String,
        required: true
    },
    Number: {
        type: Number,
        required: true
    },
    amount: {
        type: Number,
        default: 0,
        required: true
    },
    rate: {
        type: Number,
        required: true
    },
    downloadCount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        default: "Pending",
        enum: ["Pending", "Requested", "Confirmed"]
    },
    accountNumber: {
        type: Number,
        default: "0"
    },
    IFSC: {
        type: String
    },
    accountHolder: {
        type: String,
    },
    upi: {
        type: String
    },
    profileImgUrl: {
        type: String
    }
}, { timestamps: true });

export default mongoose.model('Withdrawal', WithdrawalSchema);
