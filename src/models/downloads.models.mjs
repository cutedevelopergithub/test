import mongoose from "mongoose";

const downloadSchema = new mongoose.Schema({
    downloadReferrar: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    clickCount: {
        type: Number,
        default: 0
    },
    downloadCount: {
        type: Number,
        default: 0
    }
}, { timestamps: true })
const Download = mongoose.model("Download", downloadSchema)
export default Download