import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [50, 'Name cannot exceed 50 characters'],
        match: [/^[a-zA-Z\s]+$/, 'Name must only contain alphabets and spaces']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        unique: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    childOf: {
        type: String,
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        trim: true,
        minlength: [8, 'Password must be at least 8 characters long'],
        maxlength: [100, 'Password cannot exceed 100 characters']
    },
    role: {
        type: String,
        required: [true, 'Role is required'],
        trim: true,
        enum: {
            values: ['user', 'partner', 'admin'],
            message: 'Role must be either "user" or "admin"'
        }
    },
    conversionRate: {
        type: Number,
        default: 0,
        min: [0, 'Conversion rate cannot be negative']
    },
    price: {
        type: Number,
        default: 0,
        min: [0, 'Price cannot be negative']
    },
    totalClicks: {
        type: Number,
        default: 0,
        min: [0, 'Total clicks cannot be negative']
    },
    totalDownloads: {
        type: Number,
        default: 0,
        min: [0, 'Total downloads cannot be negative']
    },
    slug: {
        type: String,
        unique: true,
        required: true
    },
    assignedLink: {
        type: String,
        required: true,
        trim: true,
        match: [/^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/, 'Please provide a valid URL']
    },
    totalEarnings: {
        type: Number,
        default: 0,
        min: [0, 'Total earnings cannot be negative']
    },
    offer: {
        type: String,
        required: true
    },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;