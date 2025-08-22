import mongoose from 'mongoose';

const clickSchema = new mongoose.Schema({
    iP: {
        type: String,
        required: true,
        unique: true
    },
    visitCount:{
        type:Number,
        default:0
    }
}, { timestamps: true });

const Click = mongoose.model('Click', clickSchema);
export default Click;
